import { _decorator, Component, Node, Label, Sprite, ScrollView, Prefab, instantiate, Button } from 'cc';
import { GameManager } from '../core/GameManager';
import { EventManager } from '../core/EventManager';
import { DataManager } from '../core/DataManager';
import { ShopItemData } from '../models/ShopItemData';
const { ccclass, property } = _decorator;

/**
 * ショップモード
 */
export enum ShopMode {
    BUY = 'buy',    // 購入モード
    SELL = 'sell',  // 売却モード
}

/**
 * ショップUIコントローラー
 * 行商人ショップと売却機能を管理
 */
@ccclass('ShopUIController')
export class ShopUIController extends Component {
    // モード切り替えボタン
    @property(Button)
    public buyModeButton: Button = null;

    @property(Button)
    public sellModeButton: Button = null;

    // 行商人情報
    @property(Label)
    public merchantStatusLabel: Label = null;

    @property(Label)
    public timeRemainingLabel: Label = null;

    // アイテムリスト
    @property(ScrollView)
    public itemScrollView: ScrollView = null;

    @property(Node)
    public itemListContent: Node = null;

    @property(Prefab)
    public shopItemSlotPrefab: Prefab = null;

    // アイテム詳細パネル
    @property(Node)
    public itemDetailPanel: Node = null;

    @property(Sprite)
    public detailIconSprite: Sprite = null;

    @property(Label)
    public detailNameLabel: Label = null;

    @property(Label)
    public detailDescriptionLabel: Label = null;

    @property(Label)
    public detailPriceLabel: Label = null;

    @property(Label)
    public detailStockLabel: Label = null;

    @property(Button)
    public buyButton: Button = null;

    @property(Button)
    public sellButton: Button = null;

    // 数量選択
    @property(Label)
    public quantityLabel: Label = null;

    @property(Button)
    public increaseQuantityButton: Button = null;

    @property(Button)
    public decreaseQuantityButton: Button = null;

    // プレイヤー通貨表示
    @property(Label)
    public playerCoinsLabel: Label = null;

    // 現在のモード
    private _currentMode: ShopMode = ShopMode.BUY;

    // 選択中のアイテム
    private _selectedItem: ShopItemData | null = null;

    // 選択数量
    private _selectedQuantity: number = 1;

    // 更新タイマー
    private _updateInterval: number = 1.0;
    private _timeSinceLastUpdate: number = 0;

    /**
     * 初期化
     */
    onLoad(): void {
        console.log('[ShopUIController] 初期化しました');

        // イベントをリッスン
        this.registerEventListeners();

        // ボタンイベントを設定
        this.setupButtons();

        // 詳細パネルを非表示
        if (this.itemDetailPanel) {
            this.itemDetailPanel.active = false;
        }

        // 初期表示
        this.switchMode(ShopMode.BUY);
        this.updateMerchantStatus();
        this.updatePlayerCurrency();
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        EventManager.instance.on('merchant_arrived', this.onMerchantArrived, this);
        EventManager.instance.on('merchant_departed', this.onMerchantDeparted, this);
        EventManager.instance.on('item_purchased', this.onItemPurchased, this);
        EventManager.instance.on('item_sold', this.onItemSold, this);
        EventManager.instance.on('purification_points_changed', this.updatePlayerCurrency, this);
    }

    /**
     * ボタンイベントを設定
     */
    private setupButtons(): void {
        if (this.buyModeButton) {
            this.buyModeButton.node.on(Button.EventType.CLICK, () => {
                this.switchMode(ShopMode.BUY);
            }, this);
        }

        if (this.sellModeButton) {
            this.sellModeButton.node.on(Button.EventType.CLICK, () => {
                this.switchMode(ShopMode.SELL);
            }, this);
        }

        if (this.buyButton) {
            this.buyButton.node.on(Button.EventType.CLICK, () => {
                this.onBuyButtonClicked();
            }, this);
        }

        if (this.sellButton) {
            this.sellButton.node.on(Button.EventType.CLICK, () => {
                this.onSellButtonClicked();
            }, this);
        }

        if (this.increaseQuantityButton) {
            this.increaseQuantityButton.node.on(Button.EventType.CLICK, () => {
                this.changeQuantity(1);
            }, this);
        }

        if (this.decreaseQuantityButton) {
            this.decreaseQuantityButton.node.on(Button.EventType.CLICK, () => {
                this.changeQuantity(-1);
            }, this);
        }
    }

    /**
     * 更新
     */
    update(dt: number): void {
        this._timeSinceLastUpdate += dt;

        if (this._timeSinceLastUpdate >= this._updateInterval) {
            this.updateTimeRemaining();
            this._timeSinceLastUpdate = 0;
        }
    }

    /**
     * モードを切り替え
     */
    public switchMode(mode: ShopMode): void {
        this._currentMode = mode;

        console.log(`[ShopUIController] モード切り替え: ${mode}`);

        // アイテムリストを更新
        this.refreshItemList();

        // 詳細パネルを閉じる
        this.closeDetailPanel();
    }

    /**
     * アイテムリストを更新
     */
    public refreshItemList(): void {
        if (!this.itemListContent) {
            return;
        }

        // 既存のアイテムを削除
        this.itemListContent.removeAllChildren();

        const shopSystem = GameManager.instance.shopSystem;

        if (this._currentMode === ShopMode.BUY) {
            // 購入モード: 行商人の在庫を表示
            if (shopSystem.isMerchantVisiting()) {
                const inventory = shopSystem.getMerchantInventory();
                inventory.forEach(item => {
                    this.createItemSlot(item, true);
                });
            } else {
                // 常設ショップの在庫を表示
                const permanentShop = shopSystem.getPermanentShopInventory();
                permanentShop.forEach(item => {
                    this.createItemSlot(item, true);
                });
            }
        } else {
            // 売却モード: プレイヤーのインベントリを表示
            const playerData = DataManager.instance.playerData;
            playerData.inventory.forEach((count, itemId) => {
                if (count > 0) {
                    const collectible = DataManager.instance.getCollectibleById(itemId);
                    if (collectible) {
                        // 採集物を売却用アイテムとして表示
                        const sellItem = ShopItemData.fromJSON({
                            id: collectible.id,
                            name: collectible.name,
                            nameJP: collectible.nameJP,
                            description: collectible.description,
                            descriptionJP: collectible.descriptionJP,
                            category: 'collectible',
                            iconPath: collectible.iconPath,
                            buyPrice: 0,
                            sellPrice: collectible.sellPrice,
                            stock: count,
                        });
                        this.createItemSlot(sellItem, false);
                    }
                }
            });
        }

        console.log('[ShopUIController] アイテムリストを更新しました');
    }

    /**
     * アイテムスロットを作成
     */
    private createItemSlot(item: ShopItemData, isBuyMode: boolean): void {
        if (!this.shopItemSlotPrefab || !this.itemListContent) {
            return;
        }

        const slotNode = instantiate(this.shopItemSlotPrefab);

        // アイテム名
        const nameLabel = slotNode.getChildByName('NameLabel')?.getComponent(Label);
        if (nameLabel) {
            nameLabel.string = item.nameJP;
        }

        // 価格
        const priceLabel = slotNode.getChildByName('PriceLabel')?.getComponent(Label);
        if (priceLabel) {
            const price = isBuyMode ? item.buyPrice : item.sellPrice;
            priceLabel.string = `${price} コイン`;
        }

        // 在庫
        const stockLabel = slotNode.getChildByName('StockLabel')?.getComponent(Label);
        if (stockLabel && item.stock !== -1) {
            stockLabel.string = `在庫: ${item.stock}`;
        }

        // クリックイベント
        slotNode.on(Node.EventType.TOUCH_END, () => {
            this.onItemClicked(item);
        }, this);

        this.itemListContent.addChild(slotNode);
    }

    /**
     * アイテムがクリックされた時
     */
    private onItemClicked(item: ShopItemData): void {
        this._selectedItem = item;
        this._selectedQuantity = 1;
        this.showItemDetail(item);
    }

    /**
     * アイテム詳細を表示
     */
    private showItemDetail(item: ShopItemData): void {
        if (!this.itemDetailPanel) {
            return;
        }

        this.itemDetailPanel.active = true;

        if (this.detailNameLabel) {
            this.detailNameLabel.string = item.nameJP;
        }

        if (this.detailDescriptionLabel) {
            this.detailDescriptionLabel.string = item.descriptionJP;
        }

        const isBuyMode = (this._currentMode === ShopMode.BUY);
        const price = isBuyMode ? item.buyPrice : item.sellPrice;

        if (this.detailPriceLabel) {
            this.detailPriceLabel.string = `${price} コイン`;
        }

        if (this.detailStockLabel) {
            if (item.stock === -1) {
                this.detailStockLabel.string = '在庫: 無制限';
            } else {
                this.detailStockLabel.string = `在庫: ${item.stock}`;
            }
        }

        // ボタンの表示/非表示
        if (this.buyButton) {
            this.buyButton.node.active = isBuyMode;
        }

        if (this.sellButton) {
            this.sellButton.node.active = !isBuyMode;
        }

        // 数量をリセット
        this.updateQuantityDisplay();

        console.log(`[ShopUIController] アイテム詳細を表示: ${item.nameJP}`);
    }

    /**
     * 詳細パネルを閉じる
     */
    public closeDetailPanel(): void {
        if (this.itemDetailPanel) {
            this.itemDetailPanel.active = false;
        }

        this._selectedItem = null;
        this._selectedQuantity = 1;
    }

    /**
     * 数量を変更
     */
    private changeQuantity(delta: number): void {
        if (!this._selectedItem) {
            return;
        }

        const newQuantity = this._selectedQuantity + delta;
        const maxQuantity = this._selectedItem.stock === -1 ? 99 : this._selectedItem.stock;

        this._selectedQuantity = Math.max(1, Math.min(newQuantity, maxQuantity));
        this.updateQuantityDisplay();
    }

    /**
     * 数量表示を更新
     */
    private updateQuantityDisplay(): void {
        if (this.quantityLabel) {
            this.quantityLabel.string = `${this._selectedQuantity}`;
        }

        // 合計価格を更新
        if (this.detailPriceLabel && this._selectedItem) {
            const isBuyMode = (this._currentMode === ShopMode.BUY);
            const price = isBuyMode ? this._selectedItem.buyPrice : this._selectedItem.sellPrice;
            const totalPrice = price * this._selectedQuantity;
            this.detailPriceLabel.string = `${totalPrice} コイン (${price} x ${this._selectedQuantity})`;
        }
    }

    /**
     * 購入ボタンがクリックされた時
     */
    private onBuyButtonClicked(): void {
        if (!this._selectedItem) {
            console.warn('[ShopUIController] アイテムが選択されていません');
            return;
        }

        const shopSystem = GameManager.instance.shopSystem;
        const success = shopSystem.buyItem(this._selectedItem.id, this._selectedQuantity, shopSystem.isMerchantVisiting());

        if (success) {
            console.log(`[ShopUIController] ${this._selectedItem.nameJP} x${this._selectedQuantity} を購入しました`);
            this.closeDetailPanel();
            this.refreshItemList();
        } else {
            console.warn('[ShopUIController] 購入に失敗しました');
            // TODO: エラーメッセージを表示
        }
    }

    /**
     * 売却ボタンがクリックされた時
     */
    private onSellButtonClicked(): void {
        if (!this._selectedItem) {
            console.warn('[ShopUIController] アイテムが選択されていません');
            return;
        }

        const shopSystem = GameManager.instance.shopSystem;
        const success = shopSystem.sellItem(this._selectedItem.id, this._selectedQuantity);

        if (success) {
            console.log(`[ShopUIController] ${this._selectedItem.nameJP} x${this._selectedQuantity} を売却しました`);
            this.closeDetailPanel();
            this.refreshItemList();
        } else {
            console.warn('[ShopUIController] 売却に失敗しました');
            // TODO: エラーメッセージを表示
        }
    }

    /**
     * 行商人ステータスを更新
     */
    private updateMerchantStatus(): void {
        const shopSystem = GameManager.instance.shopSystem;

        if (this.merchantStatusLabel) {
            if (shopSystem.isMerchantVisiting()) {
                this.merchantStatusLabel.string = '行商人が訪問中';
            } else {
                this.merchantStatusLabel.string = '常設ショップ';
            }
        }
    }

    /**
     * 残り時間を更新
     */
    private updateTimeRemaining(): void {
        // TODO: 行商人の滞在時間を表示
        // const shopSystem = GameManager.instance.shopSystem;
        // const timeRemaining = shopSystem.getTimeUntilDeparture();
    }

    /**
     * プレイヤー通貨を更新
     */
    private updatePlayerCurrency(): void {
        const playerData = DataManager.instance.playerData;

        if (this.playerCoinsLabel) {
            this.playerCoinsLabel.string = `所持金: ${playerData.purificationPoints} コイン`;
        }
    }

    /**
     * 行商人到着時
     */
    private onMerchantArrived(data: any): void {
        this.updateMerchantStatus();
        this.refreshItemList();
    }

    /**
     * 行商人出発時
     */
    private onMerchantDeparted(): void {
        this.updateMerchantStatus();
        this.refreshItemList();
    }

    /**
     * アイテム購入時
     */
    private onItemPurchased(data: any): void {
        this.updatePlayerCurrency();
    }

    /**
     * アイテム売却時
     */
    private onItemSold(data: any): void {
        this.updatePlayerCurrency();
    }

    /**
     * クリーンアップ
     */
    onDestroy(): void {
        EventManager.instance.off('merchant_arrived', this.onMerchantArrived);
        EventManager.instance.off('merchant_departed', this.onMerchantDeparted);
        EventManager.instance.off('item_purchased', this.onItemPurchased);
        EventManager.instance.off('item_sold', this.onItemSold);
        EventManager.instance.off('purification_points_changed', this.updatePlayerCurrency);

        console.log('[ShopUIController] 破棄しました');
    }
}
