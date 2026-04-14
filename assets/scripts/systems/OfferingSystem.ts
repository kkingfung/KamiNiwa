import { _decorator } from 'cc';
import { OfferingData, OfferingCategory } from '../models/OfferingData';
import { EventManager } from '../core/EventManager';
import { DataManager } from '../core/DataManager';
const { ccclass } = _decorator;

/**
 * クラフト中のタスク
 */
interface CraftingTask {
    id: string;
    offeringId: string;
    startTime: number;
    endTime: number;
}

/**
 * 供物システム
 * 供物のクラフト、管理、神への提供を担当
 */
@ccclass('OfferingSystem')
export class OfferingSystem {
    // 供物データベース
    private _offeringDatabase: Map<string, OfferingData> = new Map();

    // クラフトキュー
    private _craftingQueue: CraftingTask[] = [];

    // 次のタスクID
    private _nextTaskId: number = 1;

    /**
     * 初期化
     */
    public initialize(): void {
        console.log('[OfferingSystem] 初期化しました');

        // サンプル供物データを作成
        this.createSampleOfferings();

        // プレイヤーデータから復元
        this.loadFromPlayerData();

        // イベントをリッスン
        this.registerEventListeners();
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        // 必要に応じてイベントをリッスン
    }

    /**
     * サンプル供物データを作成
     */
    private createSampleOfferings(): void {
        const offerings: OfferingData[] = [];

        // 団子
        offerings.push(OfferingData.fromJSON({
            id: 'dango',
            name: 'Dango',
            nameJP: '団子',
            description: 'Traditional Japanese sweet dumplings',
            category: OfferingCategory.JAPANESE_SWEETS,
            iconPath: 'textures/items/dango',
            craftingRecipe: {
                resources: [
                    { resourceId: 'rice', amount: 3 },
                    { resourceId: 'sugar', amount: 2 },
                ],
                craftTime: 60,  // 1分
                unlockedAtLevel: 1,
            },
            effects: {
                friendshipBonus: 10,
                attractionBoost: 0.1,
            },
            lovedByGods: ['shirogane'],
        }));

        // 餅
        offerings.push(OfferingData.fromJSON({
            id: 'mochi',
            name: 'Mochi',
            nameJP: '餅',
            description: 'Sticky rice cake',
            category: OfferingCategory.JAPANESE_SWEETS,
            iconPath: 'textures/items/mochi',
            craftingRecipe: {
                resources: [
                    { resourceId: 'rice', amount: 5 },
                ],
                craftTime: 120,  // 2分
                unlockedAtLevel: 2,
            },
            effects: {
                friendshipBonus: 15,
                attractionBoost: 0.15,
            },
            lovedByGods: ['shirogane'],
        }));

        // 清水
        offerings.push(OfferingData.fromJSON({
            id: 'water',
            name: 'Sacred Water',
            nameJP: '清水',
            description: 'Pure spring water',
            category: OfferingCategory.DRINKS,
            iconPath: 'textures/items/water',
            craftingRecipe: {
                resources: [
                    { resourceId: 'water', amount: 5 },
                ],
                craftTime: 30,  // 30秒
                unlockedAtLevel: 1,
            },
            effects: {
                friendshipBonus: 5,
                attractionBoost: 0.05,
                purificationBonus: 5,
            },
            lovedByGods: ['mizuki'],
        }));

        // 花
        offerings.push(OfferingData.fromJSON({
            id: 'flowers',
            name: 'Flower Offering',
            nameJP: '花',
            description: 'Beautiful seasonal flowers',
            category: OfferingCategory.NATURE,
            iconPath: 'textures/items/flowers',
            craftingRecipe: {
                resources: [
                    { resourceId: 'flowers', amount: 3 },
                ],
                craftTime: 15,  // 15秒
                unlockedAtLevel: 1,
            },
            effects: {
                friendshipBonus: 8,
                attractionBoost: 0.08,
            },
            lovedByGods: ['chibi_spirit'],
        }));

        // データベースに追加
        offerings.forEach(offering => {
            this._offeringDatabase.set(offering.id, offering);
        });

        console.log(`[OfferingSystem] ${offerings.length}種類の供物を登録しました`);
    }

    /**
     * アップデート
     */
    public update(dt: number): void {
        this.updateCraftingQueue();
    }

    /**
     * クラフトキューを更新
     */
    private updateCraftingQueue(): void {
        const currentTime = Date.now();
        const completed: CraftingTask[] = [];

        // 完了したタスクを検出
        for (const task of this._craftingQueue) {
            if (currentTime >= task.endTime) {
                completed.push(task);
            }
        }

        // 完了処理
        for (const task of completed) {
            this.completeCrafting(task);
        }
    }

    /**
     * 供物のクラフトを開始
     */
    public startCrafting(offeringId: string): boolean {
        const offering = this._offeringDatabase.get(offeringId);
        if (!offering) {
            console.warn(`[OfferingSystem] 供物が見つかりません: ${offeringId}`);
            return false;
        }

        const playerData = DataManager.instance.playerData;

        // レベル要件チェック
        if (playerData.level < offering.craftingRecipe.unlockedAtLevel) {
            console.warn(`[OfferingSystem] レベル不足: 必要レベル${offering.craftingRecipe.unlockedAtLevel}`);
            return false;
        }

        // リソースチェック
        for (const resource of offering.craftingRecipe.resources) {
            if (playerData.getResource(resource.resourceId) < resource.amount) {
                console.warn(`[OfferingSystem] リソース不足: ${resource.resourceId}`);
                return false;
            }
        }

        // リソース消費
        for (const resource of offering.craftingRecipe.resources) {
            playerData.consumeResource(resource.resourceId, resource.amount);
        }

        // タスクを作成
        const currentTime = Date.now();
        const task: CraftingTask = {
            id: `craft_${this._nextTaskId++}`,
            offeringId: offeringId,
            startTime: currentTime,
            endTime: currentTime + (offering.craftingRecipe.craftTime * 1000),
        };

        this._craftingQueue.push(task);

        EventManager.instance.emit('offering_craft_started', {
            taskId: task.id,
            offeringId: offeringId,
            offering: offering,
            duration: offering.craftingRecipe.craftTime,
        });

        console.log(`[OfferingSystem] ${offering.nameJP}のクラフトを開始しました（${offering.craftingRecipe.craftTime}秒）`);

        return true;
    }

    /**
     * クラフトを完了
     */
    private completeCrafting(task: CraftingTask): void {
        const offering = this._offeringDatabase.get(task.offeringId);
        if (!offering) return;

        // キューから削除
        const index = this._craftingQueue.indexOf(task);
        if (index > -1) {
            this._craftingQueue.splice(index, 1);
        }

        // インベントリに追加
        const playerData = DataManager.instance.playerData;
        playerData.addToInventory(task.offeringId, 1);

        // 統計を更新
        playerData.statistics.totalItemsCrafted++;

        EventManager.instance.emit('offering_craft_completed', {
            taskId: task.id,
            offeringId: task.offeringId,
            offering: offering,
        });

        console.log(`[OfferingSystem] ${offering.nameJP}が完成しました`);
    }

    /**
     * クラフトをキャンセル
     */
    public cancelCrafting(taskId: string): boolean {
        const taskIndex = this._craftingQueue.findIndex(task => task.id === taskId);
        if (taskIndex === -1) {
            return false;
        }

        const task = this._craftingQueue[taskIndex];
        const offering = this._offeringDatabase.get(task.offeringId);

        // キューから削除
        this._craftingQueue.splice(taskIndex, 1);

        // リソースを半分返却
        if (offering) {
            const playerData = DataManager.instance.playerData;
            for (const resource of offering.craftingRecipe.resources) {
                const refundAmount = Math.floor(resource.amount / 2);
                if (refundAmount > 0) {
                    playerData.addResource(resource.resourceId, refundAmount);
                }
            }
        }

        EventManager.instance.emit('offering_craft_cancelled', {
            taskId: taskId,
            offeringId: task.offeringId,
        });

        console.log(`[OfferingSystem] クラフトをキャンセルしました: ${taskId}`);

        return true;
    }

    /**
     * 供物を神に提供
     */
    public presentOffering(offeringId: string, godId: string): boolean {
        const playerData = DataManager.instance.playerData;

        // インベントリチェック
        if (playerData.getInventoryCount(offeringId) < 1) {
            console.warn(`[OfferingSystem] 供物を所持していません: ${offeringId}`);
            return false;
        }

        const offering = this._offeringDatabase.get(offeringId);
        if (!offering) {
            console.warn(`[OfferingSystem] 供物が見つかりません: ${offeringId}`);
            return false;
        }

        // インベントリから消費
        playerData.consumeFromInventory(offeringId, 1);

        // 統計を更新
        playerData.statistics.totalOfferingsServed++;

        // 効果を適用
        if (offering.effects.purificationBonus) {
            playerData.purificationPoints += offering.effects.purificationBonus;
        }

        // イベント発火（GodCollectionSystemが処理）
        EventManager.instance.emit('offering_presented', {
            offeringId: offeringId,
            godId: godId,
            offering: offering,
        });

        console.log(`[OfferingSystem] ${offering.nameJP}を${godId}に提供しました`);

        return true;
    }

    /**
     * 供物データを取得
     */
    public getOfferingData(offeringId: string): OfferingData | null {
        return this._offeringDatabase.get(offeringId) || null;
    }

    /**
     * すべての供物データを取得
     */
    public getAllOfferings(): OfferingData[] {
        return Array.from(this._offeringDatabase.values());
    }

    /**
     * カテゴリ別の供物を取得
     */
    public getOfferingsByCategory(category: OfferingCategory): OfferingData[] {
        return this.getAllOfferings().filter(offering => offering.category === category);
    }

    /**
     * アンロック済みの供物を取得
     */
    public getUnlockedOfferings(): OfferingData[] {
        const playerData = DataManager.instance.playerData;
        return this.getAllOfferings().filter(
            offering => playerData.level >= offering.craftingRecipe.unlockedAtLevel
        );
    }

    /**
     * クラフトキューを取得
     */
    public getCraftingQueue(): CraftingTask[] {
        return [...this._craftingQueue];
    }

    /**
     * クラフト中かチェック
     */
    public isCrafting(offeringId: string): boolean {
        return this._craftingQueue.some(task => task.offeringId === offeringId);
    }

    /**
     * 残り時間を取得（秒）
     */
    public getRemainingTime(taskId: string): number {
        const task = this._craftingQueue.find(t => t.id === taskId);
        if (!task) return 0;

        const remaining = Math.max(0, task.endTime - Date.now());
        return Math.ceil(remaining / 1000);
    }

    /**
     * セーブデータを取得
     */
    public getSaveData(): any {
        return {
            craftingQueue: this._craftingQueue.map(task => ({
                ...task,
                remainingTime: this.getRemainingTime(task.id),
            })),
            nextTaskId: this._nextTaskId,
        };
    }

    /**
     * PlayerDataに保存
     */
    public saveToPlayerData(): void {
        const playerData = DataManager.instance.playerData;
        playerData.craftingQueue = this.getSaveData().craftingQueue;
    }

    /**
     * PlayerDataから読み込み
     */
    private loadFromPlayerData(): void {
        const playerData = DataManager.instance.playerData;

        if (playerData.craftingQueue && playerData.craftingQueue.length > 0) {
            const currentTime = Date.now();

            for (const savedTask of playerData.craftingQueue) {
                // 残り時間から終了時刻を計算
                const task: CraftingTask = {
                    id: savedTask.id || `craft_${this._nextTaskId++}`,
                    offeringId: savedTask.offeringId,
                    startTime: currentTime,
                    endTime: currentTime + (savedTask.remainingTime * 1000 || 0),
                };

                // すでに完了している場合は即座に完了処理
                if (task.endTime <= currentTime) {
                    this.completeCrafting(task);
                } else {
                    this._craftingQueue.push(task);
                }
            }

            console.log(`[OfferingSystem] ${this._craftingQueue.length}個のクラフトタスクを復元しました`);
        }
    }

    /**
     * クリーンアップ
     */
    public dispose(): void {
        this._offeringDatabase.clear();
        this._craftingQueue = [];

        console.log('[OfferingSystem] 破棄しました');
    }
}
