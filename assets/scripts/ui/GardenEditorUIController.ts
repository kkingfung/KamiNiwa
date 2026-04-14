import { _decorator, Component, Node, Label, Sprite, ScrollView, Prefab, instantiate, Button } from 'cc';
import { GameManager } from '../core/GameManager';
import { EventManager } from '../core/EventManager';
import { DataManager } from '../core/DataManager';
import { PlacementMode } from '../systems/DecorationSystem';
const { ccclass, property } = _decorator;

/**
 * ガーデンエディタのモード
 */
export enum EditorMode {
    PLACEMENT = 'placement',  // 配置モード
    EDIT = 'edit',            // 編集モード（移動・削除）
    VIEW = 'view',            // 閲覧モード
}

/**
 * ガーデンエディタUIコントローラー
 * 装飾品の配置、編集、削除を管理
 */
@ccclass('GardenEditorUIController')
export class GardenEditorUIController extends Component {
    // モード切り替えボタン
    @property(Button)
    public placementModeButton: Button = null;

    @property(Button)
    public editModeButton: Button = null;

    @property(Button)
    public viewModeButton: Button = null;

    // アイテムカタログ（配置可能なアイテム）
    @property(ScrollView)
    public catalogScrollView: ScrollView = null;

    @property(Node)
    public catalogListContent: Node = null;

    @property(Prefab)
    public catalogItemPrefab: Prefab = null;

    // 配置情報パネル
    @property(Node)
    public placementInfoPanel: Node = null;

    @property(Label)
    public currentItemLabel: Label = null;

    @property(Label)
    public currentRotationLabel: Label = null;

    @property(Button)
    public rotateButton: Button = null;

    @property(Button)
    public cancelPlacementButton: Button = null;

    // 編集パネル
    @property(Node)
    public editPanel: Node = null;

    @property(Label)
    public selectedDecorationLabel: Label = null;

    @property(Button)
    public moveButton: Button = null;

    @property(Button)
    public rotateDecorationButton: Button = null;

    @property(Button)
    public removeButton: Button = null;

    // 統計情報
    @property(Label)
    public decorationCountLabel: Label = null;

    @property(Label)
    public remainingSlotsLabel: Label = null;

    // ガイドテキスト
    @property(Label)
    public guideLabel: Label = null;

    // 現在のモード
    private _currentMode: EditorMode = EditorMode.VIEW;

    // 選択中の装飾ID
    private _selectedDecorationId: string | null = null;

    /**
     * 初期化
     */
    onLoad(): void {
        console.log('[GardenEditorUIController] 初期化しました');

        // イベントをリッスン
        this.registerEventListeners();

        // ボタンイベントを設定
        this.setupButtons();

        // パネルの初期表示
        this.updatePanelVisibility();

        // アイテムカタログを表示
        this.refreshCatalog();

        // 統計を更新
        this.updateStatistics();

        // 初期モードを設定
        this.switchMode(EditorMode.VIEW);
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        EventManager.instance.on('placement_mode_started', this.onPlacementModeStarted, this);
        EventManager.instance.on('placement_mode_cancelled', this.onPlacementModeCancelled, this);
        EventManager.instance.on('placement_mode_ended', this.onPlacementModeEnded, this);
        EventManager.instance.on('placement_rotation_changed', this.onRotationChanged, this);
        EventManager.instance.on('decoration_placed', this.onDecorationPlaced, this);
        EventManager.instance.on('decoration_removed', this.onDecorationRemoved, this);
        EventManager.instance.on('decoration_moved', this.onDecorationMoved, this);
        EventManager.instance.on('decoration_rotated', this.onDecorationRotated, this);
    }

    /**
     * ボタンイベントを設定
     */
    private setupButtons(): void {
        if (this.placementModeButton) {
            this.placementModeButton.node.on(Button.EventType.CLICK, () => {
                this.switchMode(EditorMode.PLACEMENT);
            }, this);
        }

        if (this.editModeButton) {
            this.editModeButton.node.on(Button.EventType.CLICK, () => {
                this.switchMode(EditorMode.EDIT);
            }, this);
        }

        if (this.viewModeButton) {
            this.viewModeButton.node.on(Button.EventType.CLICK, () => {
                this.switchMode(EditorMode.VIEW);
            }, this);
        }

        if (this.rotateButton) {
            this.rotateButton.node.on(Button.EventType.CLICK, () => {
                this.onRotateButtonClicked();
            }, this);
        }

        if (this.cancelPlacementButton) {
            this.cancelPlacementButton.node.on(Button.EventType.CLICK, () => {
                this.onCancelPlacementClicked();
            }, this);
        }

        if (this.moveButton) {
            this.moveButton.node.on(Button.EventType.CLICK, () => {
                this.onMoveButtonClicked();
            }, this);
        }

        if (this.rotateDecorationButton) {
            this.rotateDecorationButton.node.on(Button.EventType.CLICK, () => {
                this.onRotateDecorationClicked();
            }, this);
        }

        if (this.removeButton) {
            this.removeButton.node.on(Button.EventType.CLICK, () => {
                this.onRemoveButtonClicked();
            }, this);
        }
    }

    /**
     * モードを切り替え
     */
    public switchMode(mode: EditorMode): void {
        this._currentMode = mode;

        console.log(`[GardenEditorUIController] モード切り替え: ${mode}`);

        // パネルの表示/非表示を更新
        this.updatePanelVisibility();

        // ガイドテキストを更新
        this.updateGuideText();

        // 配置モードをキャンセル
        if (mode !== EditorMode.PLACEMENT) {
            const decorationSystem = GameManager.instance.decorationSystem;
            decorationSystem.cancelPlacementMode();
        }
    }

    /**
     * パネルの表示/非表示を更新
     */
    private updatePanelVisibility(): void {
        if (this.placementInfoPanel) {
            this.placementInfoPanel.active = (this._currentMode === EditorMode.PLACEMENT);
        }

        if (this.editPanel) {
            this.editPanel.active = (this._currentMode === EditorMode.EDIT && this._selectedDecorationId !== null);
        }

        if (this.catalogScrollView) {
            this.catalogScrollView.node.active = (this._currentMode === EditorMode.PLACEMENT);
        }
    }

    /**
     * ガイドテキストを更新
     */
    private updateGuideText(): void {
        if (!this.guideLabel) {
            return;
        }

        switch (this._currentMode) {
            case EditorMode.PLACEMENT:
                this.guideLabel.string = 'カタログからアイテムを選択して配置してください';
                break;
            case EditorMode.EDIT:
                this.guideLabel.string = '編集したい装飾品をタップしてください';
                break;
            case EditorMode.VIEW:
                this.guideLabel.string = '庭園を眺めています';
                break;
        }
    }

    /**
     * アイテムカタログを更新
     */
    public refreshCatalog(): void {
        if (!this.catalogListContent) {
            return;
        }

        // 既存のアイテムを削除
        this.catalogListContent.removeAllChildren();

        const playerData = DataManager.instance.playerData;

        // 装飾品カテゴリのアイテムを取得
        const decorationItems: { itemId: string, count: number }[] = [];

        playerData.inventory.forEach((count, itemId) => {
            // TODO: アイテムカテゴリをチェック
            if (count > 0) {
                decorationItems.push({ itemId, count });
            }
        });

        // カタログエントリを作成
        decorationItems.forEach(item => {
            this.createCatalogEntry(item.itemId, item.count);
        });

        console.log(`[GardenEditorUIController] ${decorationItems.length}個のアイテムを表示しました`);
    }

    /**
     * カタログエントリを作成
     */
    private createCatalogEntry(itemId: string, count: number): void {
        if (!this.catalogItemPrefab || !this.catalogListContent) {
            return;
        }

        const entryNode = instantiate(this.catalogItemPrefab);

        // アイテム名（簡易実装）
        const nameLabel = entryNode.getChildByName('NameLabel')?.getComponent(Label);
        if (nameLabel) {
            nameLabel.string = itemId;
        }

        // 所持数
        const countLabel = entryNode.getChildByName('CountLabel')?.getComponent(Label);
        if (countLabel) {
            countLabel.string = `x${count}`;
        }

        // クリックイベント
        entryNode.on(Node.EventType.TOUCH_END, () => {
            this.onCatalogItemClicked(itemId);
        }, this);

        this.catalogListContent.addChild(entryNode);
    }

    /**
     * カタログアイテムがクリックされた時
     */
    private onCatalogItemClicked(itemId: string): void {
        const decorationSystem = GameManager.instance.decorationSystem;
        const success = decorationSystem.startPlacementMode(itemId);

        if (success) {
            console.log(`[GardenEditorUIController] 配置モード開始: ${itemId}`);

            if (this.currentItemLabel) {
                this.currentItemLabel.string = `配置中: ${itemId}`;
            }
        } else {
            console.warn(`[GardenEditorUIController] 配置モード開始に失敗: ${itemId}`);
        }
    }

    /**
     * 回転ボタンがクリックされた時
     */
    private onRotateButtonClicked(): void {
        const decorationSystem = GameManager.instance.decorationSystem;
        decorationSystem.rotateCurrentItem();
    }

    /**
     * 配置キャンセルボタンがクリックされた時
     */
    private onCancelPlacementClicked(): void {
        const decorationSystem = GameManager.instance.decorationSystem;
        decorationSystem.cancelPlacementMode();
    }

    /**
     * 移動ボタンがクリックされた時
     */
    private onMoveButtonClicked(): void {
        // TODO: 移動モードに入る
        console.log('[GardenEditorUIController] 移動モードに入ります');
    }

    /**
     * 装飾回転ボタンがクリックされた時
     */
    private onRotateDecorationClicked(): void {
        if (!this._selectedDecorationId) {
            return;
        }

        const decorationSystem = GameManager.instance.decorationSystem;
        decorationSystem.rotateDecoration(this._selectedDecorationId);
    }

    /**
     * 削除ボタンがクリックされた時
     */
    private onRemoveButtonClicked(): void {
        if (!this._selectedDecorationId) {
            return;
        }

        const decorationSystem = GameManager.instance.decorationSystem;
        decorationSystem.removeDecoration(this._selectedDecorationId);

        this._selectedDecorationId = null;
        this.updatePanelVisibility();
    }

    /**
     * 装飾を選択
     */
    public selectDecoration(decorationId: string): void {
        this._selectedDecorationId = decorationId;

        if (this.selectedDecorationLabel) {
            this.selectedDecorationLabel.string = `選択中: ${decorationId}`;
        }

        this.updatePanelVisibility();
    }

    /**
     * 統計を更新
     */
    private updateStatistics(): void {
        const decorationSystem = GameManager.instance.decorationSystem;

        if (this.decorationCountLabel) {
            const count = decorationSystem.getDecorationCount();
            this.decorationCountLabel.string = `配置数: ${count}`;
        }

        if (this.remainingSlotsLabel) {
            const remaining = decorationSystem.getRemainingSlots();
            this.remainingSlotsLabel.string = `残り: ${remaining}`;
        }
    }

    /**
     * 配置モード開始時
     */
    private onPlacementModeStarted(data: any): void {
        if (this.currentItemLabel) {
            this.currentItemLabel.string = `配置中: ${data.itemId}`;
        }

        if (this.currentRotationLabel) {
            this.currentRotationLabel.string = '回転: 0°';
        }
    }

    /**
     * 配置モードキャンセル時
     */
    private onPlacementModeCancelled(): void {
        if (this.currentItemLabel) {
            this.currentItemLabel.string = '';
        }
    }

    /**
     * 配置モード終了時
     */
    private onPlacementModeEnded(): void {
        if (this.currentItemLabel) {
            this.currentItemLabel.string = '';
        }

        this.refreshCatalog();
        this.updateStatistics();
    }

    /**
     * 回転変更時
     */
    private onRotationChanged(data: any): void {
        if (this.currentRotationLabel) {
            this.currentRotationLabel.string = `回転: ${data.rotation}°`;
        }
    }

    /**
     * 装飾配置時
     */
    private onDecorationPlaced(data: any): void {
        this.updateStatistics();
        this.refreshCatalog();
    }

    /**
     * 装飾削除時
     */
    private onDecorationRemoved(data: any): void {
        this.updateStatistics();
        this.refreshCatalog();
    }

    /**
     * 装飾移動時
     */
    private onDecorationMoved(data: any): void {
        // 必要に応じて処理
    }

    /**
     * 装飾回転時
     */
    private onDecorationRotated(data: any): void {
        // 必要に応じて処理
    }

    /**
     * クリーンアップ
     */
    onDestroy(): void {
        EventManager.instance.off('placement_mode_started', this.onPlacementModeStarted);
        EventManager.instance.off('placement_mode_cancelled', this.onPlacementModeCancelled);
        EventManager.instance.off('placement_mode_ended', this.onPlacementModeEnded);
        EventManager.instance.off('placement_rotation_changed', this.onRotationChanged);
        EventManager.instance.off('decoration_placed', this.onDecorationPlaced);
        EventManager.instance.off('decoration_removed', this.onDecorationRemoved);
        EventManager.instance.off('decoration_moved', this.onDecorationMoved);
        EventManager.instance.off('decoration_rotated', this.onDecorationRotated);

        console.log('[GardenEditorUIController] 破棄しました');
    }
}
