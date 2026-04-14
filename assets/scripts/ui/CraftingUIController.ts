import { _decorator, Component, Node, Label, Sprite, ScrollView, Prefab, instantiate, Button, ProgressBar } from 'cc';
import { GameManager } from '../core/GameManager';
import { EventManager } from '../core/EventManager';
import { DataManager } from '../core/DataManager';
import { OfferingData } from '../models/OfferingData';
const { ccclass, property } = _decorator;

/**
 * クラフトUIコントローラー
 * 供物のクラフトを管理
 */
@ccclass('CraftingUIController')
export class CraftingUIController extends Component {
    // レシピリスト
    @property(ScrollView)
    public recipeScrollView: ScrollView = null;

    @property(Node)
    public recipeListContent: Node = null;

    @property(Prefab)
    public recipeEntryPrefab: Prefab = null;

    // レシピ詳細パネル
    @property(Node)
    public recipeDetailPanel: Node = null;

    @property(Sprite)
    public detailIconSprite: Sprite = null;

    @property(Label)
    public detailNameLabel: Label = null;

    @property(Label)
    public detailDescriptionLabel: Label = null;

    @property(Label)
    public detailEffectLabel: Label = null;

    // 材料リスト
    @property(Node)
    public ingredientsListContent: Node = null;

    @property(Prefab)
    public ingredientEntryPrefab: Prefab = null;

    // クラフトボタン
    @property(Button)
    public craftButton: Button = null;

    @property(Label)
    public craftButtonLabel: Label = null;

    // クラフトキュー表示
    @property(Node)
    public craftingQueuePanel: Node = null;

    @property(Node)
    public queueListContent: Node = null;

    @property(Prefab)
    public queueEntryPrefab: Prefab = null;

    @property(Label)
    public queueCountLabel: Label = null;

    // 数量選択
    @property(Label)
    public quantityLabel: Label = null;

    @property(Button)
    public increaseQuantityButton: Button = null;

    @property(Button)
    public decreaseQuantityButton: Button = null;

    // プレイヤーリソース表示
    @property(Label)
    public playerResourcesLabel: Label = null;

    // 選択中のレシピ
    private _selectedRecipe: OfferingData | null = null;

    // 選択数量
    private _selectedQuantity: number = 1;

    // 更新タイマー
    private _updateInterval: number = 0.5;
    private _timeSinceLastUpdate: number = 0;

    /**
     * 初期化
     */
    onLoad(): void {
        console.log('[CraftingUIController] 初期化しました');

        // イベントをリッスン
        this.registerEventListeners();

        // ボタンイベントを設定
        this.setupButtons();

        // 詳細パネルを非表示
        if (this.recipeDetailPanel) {
            this.recipeDetailPanel.active = false;
        }

        // レシピリストを表示
        this.refreshRecipeList();
        this.updatePlayerResources();
        this.updateCraftingQueue();
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        EventManager.instance.on('offering_crafted', this.onOfferingCrafted, this);
        EventManager.instance.on('resources_changed', this.onResourcesChanged, this);
    }

    /**
     * ボタンイベントを設定
     */
    private setupButtons(): void {
        if (this.craftButton) {
            this.craftButton.node.on(Button.EventType.CLICK, () => {
                this.onCraftButtonClicked();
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
            this.updateCraftingQueue();
            this._timeSinceLastUpdate = 0;
        }
    }

    /**
     * レシピリストを更新
     */
    public refreshRecipeList(): void {
        if (!this.recipeListContent) {
            return;
        }

        // 既存のレシピを削除
        this.recipeListContent.removeAllChildren();

        // 全レシピを取得
        const allOfferings = DataManager.instance.getAllOfferings();

        // レシピエントリを作成
        allOfferings.forEach(offering => {
            this.createRecipeEntry(offering);
        });

        console.log(`[CraftingUIController] ${allOfferings.length}個のレシピを表示しました`);
    }

    /**
     * レシピエントリを作成
     */
    private createRecipeEntry(offering: OfferingData): void {
        if (!this.recipeEntryPrefab || !this.recipeListContent) {
            return;
        }

        const entryNode = instantiate(this.recipeEntryPrefab);

        // レシピ名
        const nameLabel = entryNode.getChildByName('NameLabel')?.getComponent(Label);
        if (nameLabel) {
            nameLabel.string = offering.nameJP;
        }

        // クラフト時間
        const timeLabel = entryNode.getChildByName('TimeLabel')?.getComponent(Label);
        if (timeLabel) {
            timeLabel.string = `${offering.craftTime}秒`;
        }

        // 必要材料が足りているかチェック
        const canCraft = this.canCraftOffering(offering);
        const statusLabel = entryNode.getChildByName('StatusLabel')?.getComponent(Label);
        if (statusLabel) {
            statusLabel.string = canCraft ? '✓' : '×';
            statusLabel.color = canCraft ? { r: 0, g: 255, b: 0, a: 255 } as any : { r: 255, g: 0, b: 0, a: 255 } as any;
        }

        // クリックイベント
        entryNode.on(Node.EventType.TOUCH_END, () => {
            this.onRecipeClicked(offering);
        }, this);

        this.recipeListContent.addChild(entryNode);
    }

    /**
     * レシピがクリックされた時
     */
    private onRecipeClicked(offering: OfferingData): void {
        this._selectedRecipe = offering;
        this._selectedQuantity = 1;
        this.showRecipeDetail(offering);
    }

    /**
     * レシピ詳細を表示
     */
    private showRecipeDetail(offering: OfferingData): void {
        if (!this.recipeDetailPanel) {
            return;
        }

        this.recipeDetailPanel.active = true;

        if (this.detailNameLabel) {
            this.detailNameLabel.string = offering.nameJP;
        }

        if (this.detailDescriptionLabel) {
            this.detailDescriptionLabel.string = offering.descriptionJP;
        }

        if (this.detailEffectLabel) {
            // 効果を表示
            let effectText = '効果:\n';
            if (offering.purityIncrease > 0) {
                effectText += `浄化力 +${offering.purityIncrease}\n`;
            }
            if (offering.friendshipBoost > 0) {
                effectText += `友好度 +${offering.friendshipBoost}\n`;
            }
            this.detailEffectLabel.string = effectText;
        }

        // 必要材料を表示
        this.showIngredients(offering);

        // クラフトボタンの状態を更新
        this.updateCraftButtonState();

        // 数量をリセット
        this.updateQuantityDisplay();

        console.log(`[CraftingUIController] レシピ詳細を表示: ${offering.nameJP}`);
    }

    /**
     * 材料を表示
     */
    private showIngredients(offering: OfferingData): void {
        if (!this.ingredientsListContent || !this.ingredientEntryPrefab) {
            return;
        }

        // 既存の材料を削除
        this.ingredientsListContent.removeAllChildren();

        const playerData = DataManager.instance.playerData;

        // 材料エントリを作成
        Object.entries(offering.recipe).forEach(([resourceId, requiredAmount]) => {
            const entryNode = instantiate(this.ingredientEntryPrefab);

            const label = entryNode.getComponent(Label);
            if (label) {
                const currentAmount = playerData.resources.get(resourceId) || 0;
                const hasEnough = currentAmount >= requiredAmount;
                const checkmark = hasEnough ? '✓' : '×';

                // リソース名を取得（簡易実装）
                const resourceNames = {
                    rice: '米',
                    water: '水',
                    flower: '花',
                    sake: '酒',
                };
                const resourceName = resourceNames[resourceId] || resourceId;

                label.string = `${checkmark} ${resourceName}: ${currentAmount}/${requiredAmount}`;
                label.color = hasEnough ? { r: 0, g: 255, b: 0, a: 255 } as any : { r: 255, g: 0, b: 0, a: 255 } as any;
            }

            this.ingredientsListContent.addChild(entryNode);
        });
    }

    /**
     * クラフトボタンの状態を更新
     */
    private updateCraftButtonState(): void {
        if (!this.craftButton || !this._selectedRecipe) {
            return;
        }

        const canCraft = this.canCraftOffering(this._selectedRecipe);
        this.craftButton.interactable = canCraft;

        if (this.craftButtonLabel) {
            this.craftButtonLabel.string = canCraft ? 'クラフト' : '材料不足';
        }
    }

    /**
     * 供物をクラフト可能かチェック
     */
    private canCraftOffering(offering: OfferingData): boolean {
        const offeringSystem = GameManager.instance.offeringSystem;
        return offeringSystem.canCraftOffering(offering.id);
    }

    /**
     * 数量を変更
     */
    private changeQuantity(delta: number): void {
        const newQuantity = this._selectedQuantity + delta;
        this._selectedQuantity = Math.max(1, Math.min(newQuantity, 99));
        this.updateQuantityDisplay();
    }

    /**
     * 数量表示を更新
     */
    private updateQuantityDisplay(): void {
        if (this.quantityLabel) {
            this.quantityLabel.string = `${this._selectedQuantity}`;
        }
    }

    /**
     * クラフトボタンがクリックされた時
     */
    private onCraftButtonClicked(): void {
        if (!this._selectedRecipe) {
            console.warn('[CraftingUIController] レシピが選択されていません');
            return;
        }

        const offeringSystem = GameManager.instance.offeringSystem;

        // 複数個クラフト
        for (let i = 0; i < this._selectedQuantity; i++) {
            const success = offeringSystem.startCrafting(this._selectedRecipe.id);

            if (!success) {
                console.warn(`[CraftingUIController] ${i + 1}個目のクラフト開始に失敗しました`);
                break;
            }
        }

        // UIを更新
        this.updatePlayerResources();
        this.updateCraftingQueue();
        this.showRecipeDetail(this._selectedRecipe); // 材料表示を更新
    }

    /**
     * クラフトキューを更新
     */
    private updateCraftingQueue(): void {
        const offeringSystem = GameManager.instance.offeringSystem;
        const queue = offeringSystem.getCraftingQueue();

        if (this.queueCountLabel) {
            this.queueCountLabel.string = `クラフト中: ${queue.length}`;
        }

        if (!this.queueListContent || !this.queueEntryPrefab) {
            return;
        }

        // 既存のキューエントリを削除
        this.queueListContent.removeAllChildren();

        // キューエントリを作成
        queue.forEach((item, index) => {
            const entryNode = instantiate(this.queueEntryPrefab);

            const nameLabel = entryNode.getChildByName('NameLabel')?.getComponent(Label);
            if (nameLabel) {
                nameLabel.string = item.offering.nameJP;
            }

            // 残り時間
            const timeLabel = entryNode.getChildByName('TimeLabel')?.getComponent(Label);
            if (timeLabel) {
                const remaining = Math.max(0, item.completionTime - Date.now());
                const seconds = Math.ceil(remaining / 1000);
                timeLabel.string = `${seconds}秒`;
            }

            // 進捗バー
            const progressBar = entryNode.getChildByName('ProgressBar')?.getComponent(ProgressBar);
            if (progressBar) {
                const elapsed = Date.now() - item.startTime;
                const total = item.completionTime - item.startTime;
                progressBar.progress = Math.min(1, elapsed / total);
            }

            this.queueListContent.addChild(entryNode);
        });
    }

    /**
     * プレイヤーリソースを更新
     */
    private updatePlayerResources(): void {
        const playerData = DataManager.instance.playerData;

        if (this.playerResourcesLabel) {
            let resourceText = 'リソース:\n';
            playerData.resources.forEach((amount, resourceId) => {
                const resourceNames = {
                    rice: '米',
                    water: '水',
                    flower: '花',
                    sake: '酒',
                };
                const resourceName = resourceNames[resourceId] || resourceId;
                resourceText += `${resourceName}: ${amount}  `;
            });
            this.playerResourcesLabel.string = resourceText;
        }

        // レシピ詳細が開いている場合は更新
        if (this._selectedRecipe) {
            this.updateCraftButtonState();
        }
    }

    /**
     * 詳細パネルを閉じる
     */
    public closeDetailPanel(): void {
        if (this.recipeDetailPanel) {
            this.recipeDetailPanel.active = false;
        }

        this._selectedRecipe = null;
        this._selectedQuantity = 1;
    }

    /**
     * 供物クラフト時
     */
    private onOfferingCrafted(data: any): void {
        this.updateCraftingQueue();
        this.updatePlayerResources();
    }

    /**
     * リソース変更時
     */
    private onResourcesChanged(data: any): void {
        this.updatePlayerResources();
        this.refreshRecipeList(); // クラフト可能状態が変わった可能性がある
    }

    /**
     * クリーンアップ
     */
    onDestroy(): void {
        EventManager.instance.off('offering_crafted', this.onOfferingCrafted);
        EventManager.instance.off('resources_changed', this.onResourcesChanged);

        console.log('[CraftingUIController] 破棄しました');
    }
}
