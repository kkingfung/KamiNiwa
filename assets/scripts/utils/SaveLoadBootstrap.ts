import { _decorator, Component, Node, director, Color, Vec3, Size } from 'cc';
import { GameManager } from '../core/GameManager';
import { DataManager } from '../core/DataManager';
import { RuntimeUIBuilder } from './RuntimeUIBuilder';

const { ccclass, property } = _decorator;

/**
 * セーブ/ロードブートストラップ
 *
 * セーブスロット管理UI を自動構築します。
 *
 * 使い方:
 * 1. 新しいシーン「SaveLoad」を作成（またはメインメニューに追加）
 * 2. 空のNodeを作成（名前: "SaveLoadBootstrap"）
 * 3. SaveLoadBootstrapコンポーネントをアタッチ
 * 4. Playボタンを押す
 * → セーブ/ロードUIが自動構築されます！
 */
@ccclass('SaveLoadBootstrap')
export class SaveLoadBootstrap extends Component {

    // === 基本設定 ===

    @property({ type: Boolean, tooltip: 'GameManagerを自動初期化' })
    public initializeGameManager: boolean = true;

    @property({ type: Boolean, tooltip: '初期化ログを表示' })
    public verboseLogging: boolean = true;

    // === UI設定 ===

    @property({ type: Boolean, tooltip: '自動セーブスロットを表示' })
    public showAutoSaveSlot: boolean = true;

    @property({ type: Boolean, tooltip: '削除確認ダイアログを表示' })
    public showDeleteConfirmation: boolean = true;

    @property({ type: String, tooltip: '戻るシーン名' })
    public backSceneName: string = 'MainMenu';

    // === プライベート変数 ===

    private canvas: Node | null = null;
    private slotPanels: Map<number, Node> = new Map();
    private confirmDialog: Node | null = null;
    private pendingDeleteSlotId: number | null = null;
    private activeNotification: Node | null = null;

    async onLoad() {
        this.log('='.repeat(60));
        this.log('💾 SaveLoadBootstrap Starting...');
        this.log('='.repeat(60));

        await this.initialize();
    }

    /**
     * 初期化処理
     */
    private async initialize(): Promise<void> {
        // GameManager初期化
        if (this.initializeGameManager) {
            await this.initializeGameManagerStep();
        }

        // UI構築
        this.buildSaveLoadUI();

        this.log('='.repeat(60));
        this.log('✅ Save/Load UI Ready!');
        this.log('='.repeat(60));
    }

    /**
     * GameManagerを初期化
     */
    private async initializeGameManagerStep(): Promise<void> {
        this.log('📦 Initializing GameManager...');

        if (GameManager.instance) {
            this.log('  ℹ️  GameManager already exists');
            return;
        }

        const gmNode = new Node('GameManager');
        const gm = gmNode.addComponent(GameManager);
        director.addPersistRootNode(gmNode);

        await this.wait(100);

        this.log('  ✅ GameManager initialized');
    }

    /**
     * セーブ/ロードUIを構築
     */
    private buildSaveLoadUI(): void {
        this.log('🎨 Building save/load UI...');

        this.setupCanvas();

        if (!this.canvas) {
            console.error('[SaveLoadBootstrap] Failed to create canvas');
            return;
        }

        const builder = new RuntimeUIBuilder(this.canvas);

        // 背景
        this.createBackground(builder);

        // ヘッダー
        this.createHeader(builder);

        // セーブスロット
        this.createSaveSlots(builder);

        // 戻るボタン
        this.createBackButton(builder);

        this.log('  ✅ Save/Load UI built');
    }

    /**
     * Canvasをセットアップ
     */
    private setupCanvas(): void {
        this.canvas = director.getScene()!.getChildByName('Canvas');

        if (!this.canvas) {
            this.canvas = RuntimeUIBuilder.createCanvas('Canvas');
            director.getScene()!.addChild(this.canvas);
        }
    }

    /**
     * 背景を作成
     */
    private createBackground(builder: RuntimeUIBuilder): void {
        const bgPanel = builder.createPanel(
            'Background',
            new Size(1920, 1080),
            new Color(25, 35, 45, 255)
        );
        bgPanel.setPosition(0, 0, 0);
    }

    /**
     * ヘッダーを作成
     */
    private createHeader(builder: RuntimeUIBuilder): void {
        // タイトル
        builder.createLabel(
            '💾 セーブデータ管理',
            new Vec3(0, 500, 0),
            42,
            new Color(200, 220, 255, 255)
        );

        // サブタイトル
        builder.createLabel(
            'セーブデータの保存・読み込み・削除ができます',
            new Vec3(0, 460, 0),
            18,
            new Color(180, 200, 220, 255)
        );
    }

    /**
     * セーブスロットを作成
     */
    private createSaveSlots(builder: RuntimeUIBuilder): void {
        const saveManager = GameManager.instance?.saveManager;
        if (!saveManager) {
            builder.createLabel(
                'セーブシステムが利用できません',
                new Vec3(0, 0, 0),
                24,
                new Color(255, 100, 100, 255)
            );
            return;
        }

        // スロット情報を取得
        const slots = saveManager.getAllSaveSlots();

        let yOffset = 350;
        const slotHeight = 180;

        slots.forEach(slotInfo => {
            // 自動セーブスロットをスキップ（オプション）
            if (slotInfo.slotId === 0 && !this.showAutoSaveSlot) {
                return;
            }

            this.createSlotPanel(builder, slotInfo, yOffset);
            yOffset -= slotHeight;
        });
    }

    /**
     * スロットパネルを作成
     */
    private createSlotPanel(builder: RuntimeUIBuilder, slotInfo: any, yPos: number): void {
        const slotPanel = builder.createPanel(
            `SaveSlot_${slotInfo.slotId}`,
            new Size(900, 160),
            new Color(40, 50, 65, 220)
        );
        slotPanel.setPosition(0, yPos, 0);

        this.slotPanels.set(slotInfo.slotId, slotPanel);

        const panelBuilder = new RuntimeUIBuilder(slotPanel);

        // スロット番号
        const slotLabel = slotInfo.slotId === 0 ? '自動セーブ' : `スロット ${slotInfo.slotId}`;
        panelBuilder.createLabel(
            slotLabel,
            new Vec3(-380, 55, 0),
            24,
            new Color(255, 220, 150, 255)
        );

        if (slotInfo.exists) {
            // セーブデータ情報
            this.createSlotInfo(panelBuilder, slotInfo);

            // ロードボタン
            const loadButton = panelBuilder.createButton(
                '▶ ロード',
                new Vec3(250, 30, 0),
                new Size(140, 50)
            );
            this.attachButtonHandler(loadButton, () => this.onLoadSlot(slotInfo.slotId));

            // 上書きボタン
            const saveButton = panelBuilder.createButton(
                '💾 上書き',
                new Vec3(250, -30, 0),
                new Size(140, 50)
            );
            this.attachButtonHandler(saveButton, () => this.onSaveSlot(slotInfo.slotId));

            // 削除ボタン（自動セーブ以外）
            if (slotInfo.slotId !== 0) {
                const deleteButton = panelBuilder.createButton(
                    '🗑 削除',
                    new Vec3(400, 0, 0),
                    new Size(100, 50)
                );
                const deleteColor = new Color(180, 60, 60, 255);
                this.setButtonColor(deleteButton, deleteColor);
                this.attachButtonHandler(deleteButton, () => this.onDeleteSlot(slotInfo.slotId));
            }
        } else {
            // 空きスロット
            panelBuilder.createLabel(
                '--- 空きスロット ---',
                new Vec3(-380, 10, 0),
                18,
                new Color(120, 130, 140, 255)
            );

            // 新規セーブボタン
            const newSaveButton = panelBuilder.createButton(
                '💾 新規セーブ',
                new Vec3(300, 0, 0),
                new Size(160, 60)
            );
            this.attachButtonHandler(newSaveButton, () => this.onSaveSlot(slotInfo.slotId));
        }
    }

    /**
     * スロット情報を表示
     */
    private createSlotInfo(builder: RuntimeUIBuilder, slotInfo: any): void {
        // プレイヤー名とレベル
        builder.createLabel(
            `${slotInfo.playerName} - レベル ${slotInfo.playerLevel}`,
            new Vec3(-380, 20, 0),
            20,
            new Color(220, 220, 220, 255)
        );

        // セーブ日時
        const saveDate = new Date(slotInfo.saveDate);
        const dateStr = `${saveDate.getFullYear()}/${(saveDate.getMonth() + 1).toString().padStart(2, '0')}/${saveDate.getDate().toString().padStart(2, '0')} ` +
                       `${saveDate.getHours().toString().padStart(2, '0')}:${saveDate.getMinutes().toString().padStart(2, '0')}`;
        builder.createLabel(
            `保存日時: ${dateStr}`,
            new Vec3(-380, -10, 0),
            14,
            new Color(180, 180, 180, 255)
        );

        // プレイ時間
        const hours = Math.floor(slotInfo.playTime / 3600);
        const minutes = Math.floor((slotInfo.playTime % 3600) / 60);
        builder.createLabel(
            `プレイ時間: ${hours}時間 ${minutes}分`,
            new Vec3(-380, -35, 0),
            14,
            new Color(180, 180, 180, 255)
        );
    }

    /**
     * 戻るボタンを作成
     */
    private createBackButton(builder: RuntimeUIBuilder): void {
        const backButton = builder.createButton(
            `← ${this.backSceneName}に戻る`,
            new Vec3(-800, 480, 0),
            new Size(200, 50)
        );
        this.attachButtonHandler(backButton, this.onBack.bind(this));
    }

    /**
     * ボタンにイベントハンドラをアタッチ
     */
    private attachButtonHandler(buttonNode: Node, handler: () => void): void {
        const { Button } = require('cc');
        const button = buttonNode.getComponent(Button);

        if (button) {
            button.node.on(Button.EventType.CLICK, handler, this);
        }
    }

    /**
     * ボタンの色を設定
     */
    private setButtonColor(buttonNode: Node, color: Color): void {
        const { UITransform, Sprite } = require('cc');
        const sprite = buttonNode.getComponent(Sprite);
        if (sprite) {
            sprite.color = color;
        }
    }

    // ===== ボタンハンドラ =====

    /**
     * スロットにセーブ
     */
    private onSaveSlot(slotId: number): void {
        this.log(`💾 Save to slot ${slotId}`);

        const saveManager = GameManager.instance?.saveManager;
        if (!saveManager) {
            console.error('[SaveLoad] SaveManager not available');
            this.showNotification('セーブシステムが利用できません', false);
            return;
        }

        // セーブ実行
        try {
            GameManager.instance.saveGame(slotId);
            this.log(`  ✅ Save successful!`);
            this.showNotification(`スロット ${slotId} に保存しました！`, true);

            // UI更新
            this.refreshUI();
        } catch (error) {
            this.log(`  ❌ Save failed: ${error}`);
            console.error('[SaveLoad] Save failed:', error);
            this.showNotification('セーブに失敗しました', false);
        }
    }

    /**
     * スロットからロード
     */
    private onLoadSlot(slotId: number): void {
        this.log(`▶ Load from slot ${slotId}`);

        const saveManager = GameManager.instance?.saveManager;
        if (!saveManager) {
            console.error('[SaveLoad] SaveManager not available');
            this.showNotification('セーブシステムが利用できません', false);
            return;
        }

        // ロード実行
        try {
            GameManager.instance.loadGame(slotId);
            this.log(`  ✅ Load successful!`);
            this.showNotification(`スロット ${slotId} を読み込みました！`, true);

            // 少し待ってからシーン遷移（通知を見せるため）
            setTimeout(() => {
                director.loadScene('Garden');
            }, 1000);
        } catch (error) {
            console.error('[SaveLoad] Load failed:', error);
            this.showNotification('ロードに失敗しました', false);
        }
    }

    /**
     * スロットを削除
     */
    private onDeleteSlot(slotId: number): void {
        this.log(`🗑 Delete slot ${slotId}`);

        if (this.showDeleteConfirmation) {
            // 確認ダイアログを表示
            this.pendingDeleteSlotId = slotId;
            this.showConfirmDialog(
                '削除確認',
                `スロット ${slotId} のセーブデータを削除しますか？\nこの操作は取り消せません。`
            );
            return;
        }

        // 確認なしで直接削除
        this.executeDelete(slotId);
    }

    /**
     * 削除を実行
     */
    private executeDelete(slotId: number): void {
        const saveManager = GameManager.instance?.saveManager;
        if (!saveManager) {
            console.error('[SaveLoad] SaveManager not available');
            this.showNotification('セーブシステムが利用できません', false);
            return;
        }

        // 削除実行
        const success = saveManager.deleteSaveSlot(slotId);

        if (success) {
            this.log(`  ✅ Slot deleted!`);
            this.showNotification(`スロット ${slotId} を削除しました`, true);

            // UI更新
            this.refreshUI();
        } else {
            this.log(`  ❌ Delete failed`);
            this.showNotification('削除に失敗しました', false);
        }
    }

    /**
     * 戻る
     */
    private onBack(): void {
        this.log(`← Back to ${this.backSceneName}`);

        director.loadScene(this.backSceneName);
    }

    /**
     * UIを更新
     */
    private refreshUI(): void {
        // 既存のUIをクリア
        if (this.canvas) {
            this.canvas.removeAllChildren();
        }

        this.slotPanels.clear();

        // UIを再構築
        this.buildSaveLoadUI();
    }

    /**
     * 確認ダイアログを表示
     */
    private showConfirmDialog(title: string, message: string): void {
        if (!this.canvas) return;

        // 既存のダイアログを削除
        if (this.confirmDialog) {
            this.confirmDialog.destroy();
        }

        const builder = new RuntimeUIBuilder(this.canvas);

        // モーダル背景（半透明オーバーレイ）
        const overlay = builder.createPanel(
            'ConfirmDialogOverlay',
            new Size(1920, 1080),
            new Color(0, 0, 0, 180)
        );
        overlay.setPosition(0, 0, 0);
        this.confirmDialog = overlay;

        // ダイアログパネル
        const dialogPanel = builder.createPanel(
            'ConfirmDialog',
            new Size(600, 300),
            new Color(45, 55, 70, 255)
        );
        dialogPanel.setParent(overlay);
        dialogPanel.setPosition(0, 0, 0);

        const dialogBuilder = new RuntimeUIBuilder(dialogPanel);

        // タイトル
        dialogBuilder.createLabel(
            title,
            new Vec3(0, 100, 0),
            32,
            new Color(255, 220, 150, 255)
        );

        // メッセージ
        const messageLines = message.split('\n');
        messageLines.forEach((line, index) => {
            dialogBuilder.createLabel(
                line,
                new Vec3(0, 40 - (index * 30), 0),
                20,
                new Color(220, 220, 220, 255)
            );
        });

        // はいボタン
        const yesButton = dialogBuilder.createButton(
            'はい',
            new Vec3(-100, -80, 0),
            new Size(150, 60)
        );
        const yesColor = new Color(180, 60, 60, 255);
        this.setButtonColor(yesButton, yesColor);
        this.attachButtonHandler(yesButton, this.onConfirmYes.bind(this));

        // いいえボタン
        const noButton = dialogBuilder.createButton(
            'いいえ',
            new Vec3(100, -80, 0),
            new Size(150, 60)
        );
        const noColor = new Color(80, 120, 180, 255);
        this.setButtonColor(noButton, noColor);
        this.attachButtonHandler(noButton, this.onConfirmNo.bind(this));

        this.log('  📋 Confirmation dialog shown');
    }

    /**
     * 確認ダイアログ - はい
     */
    private onConfirmYes(): void {
        this.log('  ✅ User confirmed');

        // ダイアログを閉じる
        this.closeConfirmDialog();

        // 削除実行
        if (this.pendingDeleteSlotId !== null) {
            this.executeDelete(this.pendingDeleteSlotId);
            this.pendingDeleteSlotId = null;
        }
    }

    /**
     * 確認ダイアログ - いいえ
     */
    private onConfirmNo(): void {
        this.log('  ❌ User cancelled');

        // ダイアログを閉じる
        this.closeConfirmDialog();

        // 保留中の削除をキャンセル
        this.pendingDeleteSlotId = null;
    }

    /**
     * 確認ダイアログを閉じる
     */
    private closeConfirmDialog(): void {
        if (this.confirmDialog) {
            this.confirmDialog.destroy();
            this.confirmDialog = null;
        }
    }

    /**
     * 通知を表示
     */
    private showNotification(message: string, isSuccess: boolean = true): void {
        if (!this.canvas) return;

        // 既存の通知を削除
        if (this.activeNotification) {
            this.activeNotification.destroy();
        }

        const builder = new RuntimeUIBuilder(this.canvas);

        // 通知パネル
        const bgColor = isSuccess
            ? new Color(40, 160, 80, 240)   // Green for success
            : new Color(200, 60, 60, 240);   // Red for failure

        const notification = builder.createPanel(
            'Notification',
            new Size(500, 80),
            bgColor
        );
        notification.setPosition(0, 450, 0);
        this.activeNotification = notification;

        const notifBuilder = new RuntimeUIBuilder(notification);

        // メッセージ
        const icon = isSuccess ? '✅' : '❌';
        notifBuilder.createLabel(
            `${icon} ${message}`,
            new Vec3(0, 0, 0),
            24,
            Color.WHITE
        );

        // 3秒後に自動削除
        setTimeout(() => {
            if (this.activeNotification === notification) {
                notification.destroy();
                this.activeNotification = null;
            }
        }, 3000);

        this.log(`  📢 Notification: ${message}`);
    }

    /**
     * 待機ヘルパー
     */
    private wait(ms: number): Promise<void> {
        return new Promise(resolve => {
            setTimeout(resolve, ms);
        });
    }

    /**
     * ログ出力ヘルパー
     */
    private log(message: string): void {
        if (this.verboseLogging) {
            console.log(`[SaveLoadBootstrap] ${message}`);
        }
    }
}

/**
 * 使い方:
 *
 * 【最速セットアップ（30秒）】
 * 1. 新しいシーン「SaveLoad」を作成
 * 2. 空のNodeを作成（名前: "SaveLoadBootstrap"）
 * 3. SaveLoadBootstrapコンポーネントをアタッチ
 * 4. Playボタンを押す
 * → セーブ/ロードUIが自動構築されます！
 *
 * 【カスタマイズ】
 * Inspector で設定を調整:
 * - Initialize Game Manager: GameManager初期化
 * - Verbose Logging: デバッグログ表示
 * - Show Auto Save Slot: 自動セーブスロット表示
 * - Show Delete Confirmation: 削除確認ダイアログ表示
 * - Back Scene Name: 戻るシーン名
 *
 * 【機能】
 * - ✅ 3つのセーブスロット表示
 * - ✅ スロット情報（プレイヤー名、レベル、日時、プレイ時間）
 * - ✅ セーブ機能（新規/上書き）
 * - ✅ ロード機能
 * - ✅ 削除機能（確認ダイアログ付き）
 * - ✅ 空きスロット対応
 * - ✅ 自動セーブスロット対応
 * - ✅ シーン遷移実装済み
 * - ✅ 通知システム（成功/失敗フィードバック）
 * - ✅ モーダル確認ダイアログ
 * - ✅ ユーザーフレンドリーなUI/UX ⭐
 */
