import { _decorator } from 'cc';
import { DataManager } from '../core/DataManager';
import { TimeManager } from '../core/TimeManager';
import { EventManager } from '../core/EventManager';
import { ShopItemData, ShopItemCategory } from '../models/ShopItemData';
const { ccclass } = _decorator;

/**
 * 行商人の訪問状態
 */
interface MerchantVisit {
    isVisiting: boolean;
    arrivalTime: number;
    departureTime: number;
    inventory: Map<string, ShopItemData>;  // 今日の在庫
}

/**
 * ショップシステム
 * 行商人の訪問、アイテム売買を管理
 */
@ccclass('ShopSystem')
export class ShopSystem {
    // 行商人の訪問情報
    private _merchantVisit: MerchantVisit = {
        isVisiting: false,
        arrivalTime: 0,
        departureTime: 0,
        inventory: new Map(),
    };

    // ショップアイテムデータベース
    private _shopItemDatabase: Map<string, ShopItemData> = new Map();

    // 行商人の訪問スケジュール
    private _visitDays: Set<number> = new Set([2, 5]);  // 週2回（火曜、金曜相当）

    // 常設ショップの在庫
    private _permanentShop: Map<string, ShopItemData> = new Map();

    /**
     * 初期化
     */
    public initialize(): void {
        console.log('[ShopSystem] 初期化しました');

        // ショップアイテムを作成
        this.createShopItems();

        // イベントをリッスン
        this.registerEventListeners();

        // セーブデータから復元
        this.loadFromPlayerData();

        // 今日の訪問をチェック（復元されていなければ）
        if (!this._merchantVisit.isVisiting) {
            this.checkMerchantVisit();
        }
    }

    /**
     * 更新
     */
    public update(dt: number): void {
        // 行商人の出発時刻をチェック
        if (this._merchantVisit.isVisiting) {
            const currentTime = Date.now();

            if (currentTime >= this._merchantVisit.departureTime) {
                this.merchantDeparts();
            }
        }
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        // 新しい日
        EventManager.instance.on('time_new_day', this.onNewDay, this);
    }

    /**
     * 新しい日
     */
    private onNewDay(data: any): void {
        // 行商人の訪問をチェック
        this.checkMerchantVisit();
    }

    /**
     * 行商人の訪問をチェック
     */
    private checkMerchantVisit(): void {
        const timeManager = TimeManager.instance;
        const dayOfWeek = (timeManager.getDay() % 7);  // 0-6

        // 訪問日かチェック
        if (this._visitDays.has(dayOfWeek)) {
            this.merchantArrives();
        }
    }

    /**
     * 行商人が到着
     */
    private merchantArrives(): void {
        if (this._merchantVisit.isVisiting) {
            return;  // すでに訪問中
        }

        const currentTime = Date.now();

        this._merchantVisit = {
            isVisiting: true,
            arrivalTime: currentTime,
            departureTime: currentTime + (12 * 60 * 60 * 1000),  // 12時間滞在
            inventory: this.generateMerchantInventory(),
        };

        console.log('[ShopSystem] 行商人が到着しました');

        EventManager.instance.emit('merchant_arrived', {
            inventory: Array.from(this._merchantVisit.inventory.values()),
        });
    }

    /**
     * 行商人が出発
     */
    private merchantDeparts(): void {
        if (!this._merchantVisit.isVisiting) {
            return;
        }

        console.log('[ShopSystem] 行商人が出発しました');

        this._merchantVisit = {
            isVisiting: false,
            arrivalTime: 0,
            departureTime: 0,
            inventory: new Map(),
        };

        EventManager.instance.emit('merchant_departed');
    }

    /**
     * 行商人の在庫を生成
     */
    private generateMerchantInventory(): Map<string, ShopItemData> {
        const inventory = new Map<string, ShopItemData>();
        const timeManager = TimeManager.instance;
        const playerData = DataManager.instance.playerData;
        const season = timeManager.getSeason();

        // 利用可能なアイテムをフィルタ
        const availableItems = Array.from(this._shopItemDatabase.values()).filter(item => {
            const conditions = item.availabilityConditions;

            // 季節チェック
            if (conditions.seasons && !conditions.seasons.includes(season)) {
                return false;
            }

            // レベルチェック
            if (conditions.minLevel && playerData.level < conditions.minLevel) {
                return false;
            }

            // クエストチェック
            if (conditions.requiredQuest &&
                !playerData.completedStories.includes(conditions.requiredQuest)) {
                return false;
            }

            return true;
        });

        // ランダムに10-15個のアイテムを選択
        const numItems = 10 + Math.floor(Math.random() * 6);

        for (let i = 0; i < numItems && availableItems.length > 0; i++) {
            // レア度に基づいて選択
            const item = this.selectItemByRarity(availableItems);

            if (item) {
                // アイテムをコピー（在庫を個別管理）
                const itemCopy = ShopItemData.fromJSON(item.toJSON());
                inventory.set(itemCopy.id, itemCopy);

                // リストから削除（重複を避ける）
                const index = availableItems.indexOf(item);
                if (index > -1) {
                    availableItems.splice(index, 1);
                }
            }
        }

        console.log(`[ShopSystem] 行商人の在庫を生成しました: ${inventory.size}個`);

        return inventory;
    }

    /**
     * レア度に基づいてアイテムを選択
     */
    private selectItemByRarity(items: ShopItemData[]): ShopItemData | null {
        if (items.length === 0) return null;

        // レア度の逆数で重み付け（レアなほど出にくい）
        const totalWeight = items.reduce((sum, item) => {
            const rarity = item.availabilityConditions.rarity || 0;
            return sum + (1 - rarity);
        }, 0);

        let roll = Math.random() * totalWeight;

        for (const item of items) {
            const rarity = item.availabilityConditions.rarity || 0;
            roll -= (1 - rarity);

            if (roll <= 0) {
                return item;
            }
        }

        return items[0];
    }

    /**
     * アイテムを購入
     */
    public buyItem(itemId: string, amount: number = 1, fromMerchant: boolean = true): boolean {
        const shop = fromMerchant ? this._merchantVisit.inventory : this._permanentShop;
        const item = shop.get(itemId);

        if (!item) {
            console.warn(`[ShopSystem] アイテムが見つかりません: ${itemId}`);
            return false;
        }

        // 在庫チェック
        if (item.stock !== -1 && item.stock < amount) {
            console.warn(`[ShopSystem] 在庫が不足しています: ${item.nameJP}`);
            return false;
        }

        const playerData = DataManager.instance.playerData;
        const totalPrice = item.buyPrice * amount;

        // お金が足りるかチェック
        if (playerData.purificationPoints < totalPrice) {
            console.warn(`[ShopSystem] お金が足りません`);
            return false;
        }

        // 購入処理
        playerData.purificationPoints -= totalPrice;
        playerData.addToInventory(itemId, amount);

        // 在庫を減らす
        if (item.stock !== -1) {
            item.stock -= amount;

            // 在庫が0になったら削除
            if (item.stock <= 0) {
                shop.delete(itemId);
            }
        }

        console.log(`[ShopSystem] ${item.nameJP} x${amount} を購入しました（-${totalPrice}コイン）`);

        EventManager.instance.emit('item_purchased', {
            item,
            amount,
            price: totalPrice,
        });

        return true;
    }

    /**
     * アイテムを売却
     */
    public sellItem(itemId: string, amount: number = 1): boolean {
        const playerData = DataManager.instance.playerData;

        // インベントリにあるかチェック
        if (playerData.getInventoryCount(itemId) < amount) {
            console.warn(`[ShopSystem] アイテムが不足しています`);
            return false;
        }

        // アイテム情報を取得
        const collectible = DataManager.instance.getCollectibleById(itemId);
        const shopItem = this._shopItemDatabase.get(itemId);

        let sellPrice = 0;

        if (collectible) {
            sellPrice = collectible.sellPrice;
        } else if (shopItem) {
            sellPrice = shopItem.sellPrice;
        } else {
            console.warn(`[ShopSystem] アイテムが見つかりません: ${itemId}`);
            return false;
        }

        const totalPrice = sellPrice * amount;

        // 売却処理
        playerData.consumeFromInventory(itemId, amount);
        playerData.purificationPoints += totalPrice;

        console.log(`[ShopSystem] ${itemId} x${amount} を売却しました（+${totalPrice}コイン）`);

        EventManager.instance.emit('item_sold', {
            itemId,
            amount,
            price: totalPrice,
        });

        return true;
    }

    /**
     * 行商人が訪問中かチェック
     */
    public isMerchantVisiting(): boolean {
        return this._merchantVisit.isVisiting;
    }

    /**
     * 行商人の在庫を取得
     */
    public getMerchantInventory(): ShopItemData[] {
        return Array.from(this._merchantVisit.inventory.values());
    }

    /**
     * 常設ショップの在庫を取得
     */
    public getPermanentShopInventory(): ShopItemData[] {
        return Array.from(this._permanentShop.values());
    }

    /**
     * ショップアイテムを作成
     */
    private createShopItems(): void {
        const items: ShopItemData[] = [];

        // 基本素材（常設ショップ）
        items.push(ShopItemData.fromJSON({
            id: 'wood',
            name: 'Wood',
            nameJP: '木材',
            description: 'Basic building material.',
            descriptionJP: '基本的な建築材料。',
            category: 'material',
            iconPath: 'textures/items/wood',
            buyPrice: 50,
            sellPrice: 12,
            stock: -1,
        }));

        items.push(ShopItemData.fromJSON({
            id: 'stone',
            name: 'Stone',
            nameJP: '石材',
            description: 'Hard and sturdy.',
            descriptionJP: '硬く丈夫な石。',
            category: 'material',
            iconPath: 'textures/items/stone',
            buyPrice: 75,
            sellPrice: 18,
            stock: -1,
        }));

        // 種（季節限定）
        items.push(ShopItemData.fromJSON({
            id: 'cherry_seed',
            name: 'Cherry Blossom Seed',
            nameJP: '桜の種',
            description: 'Blooms in spring.',
            descriptionJP: '春に咲く桜の種。',
            category: 'seed',
            iconPath: 'textures/items/cherry_seed',
            buyPrice: 200,
            sellPrice: 50,
            stock: 5,
            availabilityConditions: {
                seasons: ['spring'],
                rarity: 0.3,
            },
        }));

        // 家具（レア）
        items.push(ShopItemData.fromJSON({
            id: 'stone_lantern',
            name: 'Stone Lantern',
            nameJP: '石灯籠',
            description: 'Traditional Japanese garden lantern.',
            descriptionJP: '伝統的な和風庭園の灯籠。',
            category: 'furniture',
            iconPath: 'textures/furniture/stone_lantern',
            buyPrice: 500,
            sellPrice: 125,
            stock: 1,
            availabilityConditions: {
                minLevel: 5,
                rarity: 0.5,
            },
        }));

        items.push(ShopItemData.fromJSON({
            id: 'bamboo_fence',
            name: 'Bamboo Fence',
            nameJP: '竹垣',
            description: 'Natural bamboo fencing.',
            descriptionJP: '自然な竹の垣根。',
            category: 'decoration',
            iconPath: 'textures/furniture/bamboo_fence',
            buyPrice: 300,
            sellPrice: 75,
            stock: 3,
            availabilityConditions: {
                rarity: 0.4,
            },
        }));

        // レシピ（レア）
        items.push(ShopItemData.fromJSON({
            id: 'recipe_golden_dango',
            name: 'Golden Dango Recipe',
            nameJP: '黄金団子のレシピ',
            description: 'Learn to craft golden dango.',
            descriptionJP: '黄金団子の作り方を学べる。',
            category: 'recipe',
            iconPath: 'textures/items/recipe',
            buyPrice: 1000,
            sellPrice: 0,  // レシピは売却不可
            stock: 1,
            availabilityConditions: {
                minLevel: 10,
                rarity: 0.8,
            },
        }));

        // データベースに追加
        items.forEach(item => {
            this._shopItemDatabase.set(item.id, item);

            // 常設ショップに追加（基本素材のみ）
            if (item.category === ShopItemCategory.MATERIAL && item.stock === -1) {
                this._permanentShop.set(item.id, ShopItemData.fromJSON(item.toJSON()));
            }
        });

        console.log(`[ShopSystem] ${items.length}個のショップアイテムをロードしました`);
    }

    /**
     * セーブデータを取得
     */
    public getSaveData(): any {
        return {
            merchantVisit: {
                isVisiting: this._merchantVisit.isVisiting,
                arrivalTime: this._merchantVisit.arrivalTime,
                departureTime: this._merchantVisit.departureTime,
                lastVisitDay: this._merchantVisit.isVisiting ? TimeManager.instance.getDay() : 0,
            },
        };
    }

    /**
     * セーブデータから復元
     */
    public loadSaveData(data: any): void {
        if (!data || !data.merchantVisit) return;

        const merchantData = data.merchantVisit;

        if (merchantData.isVisiting) {
            // 訪問中の場合は状態を復元
            this._merchantVisit.isVisiting = true;
            this._merchantVisit.arrivalTime = merchantData.arrivalTime;
            this._merchantVisit.departureTime = merchantData.departureTime;
            this._merchantVisit.inventory = this.generateMerchantInventory();

            console.log('[ShopSystem] 行商人の訪問状態を復元しました');
        } else {
            this._merchantVisit.isVisiting = false;
            this._merchantVisit.arrivalTime = 0;
            this._merchantVisit.departureTime = 0;
            this._merchantVisit.inventory.clear();
        }
    }

    /**
     * PlayerDataに保存
     */
    public saveToPlayerData(): void {
        const playerData = DataManager.instance.playerData;
        const saveData = this.getSaveData();

        playerData.merchantVisit = saveData.merchantVisit;
    }

    /**
     * PlayerDataから復元
     */
    public loadFromPlayerData(): void {
        const playerData = DataManager.instance.playerData;

        if (playerData.merchantVisit) {
            this.loadSaveData({
                merchantVisit: playerData.merchantVisit,
            });
        }
    }

    /**
     * クリーンアップ
     */
    public dispose(): void {
        EventManager.instance.off('time_new_day', this.onNewDay);
        this._merchantVisit.inventory.clear();
        console.log('[ShopSystem] 破棄しました');
    }
}
