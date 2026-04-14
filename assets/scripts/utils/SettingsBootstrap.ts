import { _decorator, Component, Node, director, Color, Vec3, Size } from 'cc';
import { GameManager } from '../core/GameManager';
import { RuntimeUIBuilder } from './RuntimeUIBuilder';

const { ccclass, property } = _decorator;

/**
 * 設定ブートストラップ
 *
 * 設定シーン専用のブートストラップ。
 * ゲーム設定UIを自動構築します。
 *
 * 使い方:
 * 1. 新しいシーン「Settings」を作成
 * 2. 空のNodeを作成（名前: "SettingsBootstrap"）
 * 3. SettingsBootstrapコンポーネントをアタッチ
 * 4. Playボタンを押す
 * → 設定UIが自動構築されます！
 */
@ccclass('SettingsBootstrap')
export class SettingsBootstrap extends Component {

    // === 基本設定 ===

    @property({ type: Boolean, tooltip: 'GameManagerを自動初期化' })
    public initializeGameManager: boolean = true;

    @property({ type: Boolean, tooltip: '初期化ログを表示' })
    public verboseLogging: boolean = true;

    // === UI設定 ===

    @property({ type: Boolean, tooltip: '音量設定を表示' })
    public showAudioSettings: boolean = true;

    @property({ type: Boolean, tooltip: 'グラフィック設定を表示' })
    public showGraphicsSettings: boolean = true;

    @property({ type: Boolean, tooltip: 'ゲームプレイ設定を表示' })
    public showGameplaySettings: boolean = true;

    @property({ type: Boolean, tooltip: 'キーバインド設定を表示' })
    public showKeybindSettings: boolean = false;

    @property({ type: Boolean, tooltip: '言語設定を表示' })
    public showLanguageSettings: boolean = true;

    @property({ type: Boolean, tooltip: 'データ管理を表示' })
    public showDataManagement: boolean = true;

    // === 戻り先設定 ===

    @property({ type: String, tooltip: '戻り先シーン名（デフォルト: MainMenu）' })
    public returnScene: string = 'MainMenu';

    // === プライベート変数 ===

    private canvas: Node | null = null;

    async onLoad() {
        this.log('='.repeat(60));
        this.log('⚙️ SettingsBootstrap Starting...');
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
        this.buildSettingsUI();

        this.log('='.repeat(60));
        this.log('✅ Settings Ready!');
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
     * 設定UIを構築
     */
    private buildSettingsUI(): void {
        this.log('🎨 Building settings UI...');

        this.setupCanvas();

        if (!this.canvas) {
            console.error('[SettingsBootstrap] Failed to create canvas');
            return;
        }

        const builder = new RuntimeUIBuilder(this.canvas);

        // 背景
        this.createBackground(builder);

        // ヘッダー
        this.createHeader(builder);

        // 設定パネル
        this.createSettingsPanel(builder);

        // アクションボタン
        this.createActionButtons(builder);

        // 戻るボタン
        this.createBackButton(builder);

        this.log('  ✅ Settings UI built');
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
            new Color(25, 30, 35, 255)
        );
        bgPanel.setPosition(0, 0, 0);
    }

    /**
     * ヘッダーを作成
     */
    private createHeader(builder: RuntimeUIBuilder): void {
        const titleLabel = builder.createLabel(
            '⚙️ 設定',
            new Vec3(0, 500, 0),
            42,
            new Color(200, 220, 255, 255)
        );

        const subtitleLabel = builder.createLabel(
            'ゲーム設定を変更できます',
            new Vec3(0, 460, 0),
            18,
            new Color(180, 200, 220, 255)
        );
    }

    /**
     * 設定パネルを作成
     */
    private createSettingsPanel(builder: RuntimeUIBuilder): void {
        const settingsPanel = builder.createPanel(
            'SettingsPanel',
            new Size(900, 700),
            new Color(35, 40, 45, 220)
        );
        settingsPanel.setPosition(0, -20, 0);

        const panelBuilder = new RuntimeUIBuilder(settingsPanel);

        let currentY = 310;

        // 音量設定
        if (this.showAudioSettings) {
            currentY = this.createAudioSettings(panelBuilder, currentY);
        }

        // グラフィック設定
        if (this.showGraphicsSettings) {
            currentY = this.createGraphicsSettings(panelBuilder, currentY);
        }

        // ゲームプレイ設定
        if (this.showGameplaySettings) {
            currentY = this.createGameplaySettings(panelBuilder, currentY);
        }

        // キーバインド設定
        if (this.showKeybindSettings) {
            currentY = this.createKeybindSettings(panelBuilder, currentY);
        }

        // 言語設定
        if (this.showLanguageSettings) {
            currentY = this.createLanguageSettings(panelBuilder, currentY);
        }

        // データ管理
        if (this.showDataManagement) {
            currentY = this.createDataManagement(panelBuilder, currentY);
        }
    }

    /**
     * 音量設定を作成
     */
    private createAudioSettings(builder: RuntimeUIBuilder, startY: number): number {
        builder.createLabel(
            '🔊 音量設定',
            new Vec3(-350, startY, 0),
            20,
            new Color(255, 220, 150, 255)
        );

        let y = startY - 40;

        // BGM音量
        builder.createLabel(
            'BGM音量:',
            new Vec3(-350, y, 0),
            16,
            Color.WHITE
        );
        const bgmSlider = builder.createLabel(
            '[━━━━━━━━━━] 80%',
            new Vec3(0, y, 0),
            16,
            new Color(150, 200, 255, 255)
        );
        bgmSlider.name = 'BGMVolumeSlider';

        y -= 35;

        // SE音量
        builder.createLabel(
            'SE音量:',
            new Vec3(-350, y, 0),
            16,
            Color.WHITE
        );
        const seSlider = builder.createLabel(
            '[━━━━━━━━━━] 100%',
            new Vec3(0, y, 0),
            16,
            new Color(150, 200, 255, 255)
        );
        seSlider.name = 'SEVolumeSlider';

        return y - 50;
    }

    /**
     * グラフィック設定を作成
     */
    private createGraphicsSettings(builder: RuntimeUIBuilder, startY: number): number {
        builder.createLabel(
            '🎨 グラフィック設定',
            new Vec3(-350, startY, 0),
            20,
            new Color(255, 220, 150, 255)
        );

        let y = startY - 40;

        // 画質
        builder.createLabel(
            '画質:',
            new Vec3(-350, y, 0),
            16,
            Color.WHITE
        );
        const qualityBtn = builder.createButton(
            '中',
            new Vec3(50, y, 0),
            new Size(200, 35)
        );
        this.attachButtonHandler(qualityBtn, () => this.onQualityChange());

        y -= 35;

        // フルスクリーン
        builder.createLabel(
            'フルスクリーン:',
            new Vec3(-350, y, 0),
            16,
            Color.WHITE
        );
        const fullscreenBtn = builder.createButton(
            'OFF',
            new Vec3(50, y, 0),
            new Size(200, 35)
        );
        this.attachButtonHandler(fullscreenBtn, () => this.onFullscreenToggle());

        return y - 50;
    }

    /**
     * ゲームプレイ設定を作成
     */
    private createGameplaySettings(builder: RuntimeUIBuilder, startY: number): number {
        builder.createLabel(
            '🎮 ゲームプレイ設定',
            new Vec3(-350, startY, 0),
            20,
            new Color(255, 220, 150, 255)
        );

        let y = startY - 40;

        // オートセーブ
        builder.createLabel(
            'オートセーブ:',
            new Vec3(-350, y, 0),
            16,
            Color.WHITE
        );
        const autosaveBtn = builder.createButton(
            'ON',
            new Vec3(50, y, 0),
            new Size(200, 35)
        );
        this.attachButtonHandler(autosaveBtn, () => this.onAutosaveToggle());

        y -= 35;

        // 難易度
        builder.createLabel(
            '難易度:',
            new Vec3(-350, y, 0),
            16,
            Color.WHITE
        );
        const difficultyBtn = builder.createButton(
            '普通',
            new Vec3(50, y, 0),
            new Size(200, 35)
        );
        this.attachButtonHandler(difficultyBtn, () => this.onDifficultyChange());

        return y - 50;
    }

    /**
     * キーバインド設定を作成
     */
    private createKeybindSettings(builder: RuntimeUIBuilder, startY: number): number {
        builder.createLabel(
            '⌨️ キーバインド',
            new Vec3(-350, startY, 0),
            20,
            new Color(255, 220, 150, 255)
        );

        let y = startY - 40;

        builder.createLabel(
            'キー設定はここに表示されます',
            new Vec3(0, y, 0),
            14,
            new Color(180, 180, 180, 255)
        );

        return y - 50;
    }

    /**
     * 言語設定を作成
     */
    private createLanguageSettings(builder: RuntimeUIBuilder, startY: number): number {
        builder.createLabel(
            '🌐 言語設定',
            new Vec3(-350, startY, 0),
            20,
            new Color(255, 220, 150, 255)
        );

        let y = startY - 40;

        builder.createLabel(
            '言語:',
            new Vec3(-350, y, 0),
            16,
            Color.WHITE
        );
        const languageBtn = builder.createButton(
            '日本語',
            new Vec3(50, y, 0),
            new Size(200, 35)
        );
        this.attachButtonHandler(languageBtn, () => this.onLanguageChange());

        return y - 50;
    }

    /**
     * データ管理を作成
     */
    private createDataManagement(builder: RuntimeUIBuilder, startY: number): number {
        builder.createLabel(
            '💾 データ管理',
            new Vec3(-350, startY, 0),
            20,
            new Color(255, 220, 150, 255)
        );

        let y = startY - 40;

        // データ削除ボタン
        const deleteDataBtn = builder.createButton(
            '🗑️ セーブデータを削除',
            new Vec3(0, y, 0),
            new Size(300, 40)
        );
        this.attachButtonHandler(deleteDataBtn, () => this.onDeleteData());

        return y - 60;
    }

    /**
     * アクションボタンを作成
     */
    private createActionButtons(builder: RuntimeUIBuilder): void {
        const buttonPanel = builder.createPanel(
            'ActionButtons',
            new Size(600, 80),
            new Color(40, 45, 50, 200)
        );
        buttonPanel.setPosition(0, -430, 0);

        const panelBuilder = new RuntimeUIBuilder(buttonPanel);

        // 適用ボタン
        const applyButton = panelBuilder.createButton(
            '✓ 適用',
            new Vec3(-140, 0, 0),
            new Size(200, 60)
        );
        this.attachButtonHandler(applyButton, this.onApply.bind(this));

        // デフォルトに戻す
        const resetButton = panelBuilder.createButton(
            '↻ デフォルト',
            new Vec3(140, 0, 0),
            new Size(200, 60)
        );
        this.attachButtonHandler(resetButton, this.onResetToDefault.bind(this));
    }

    /**
     * 戻るボタンを作成
     */
    private createBackButton(builder: RuntimeUIBuilder): void {
        const backButton = builder.createButton(
            `← ${this.getReturnSceneLabel()}に戻る`,
            new Vec3(-800, 480, 0),
            new Size(220, 50)
        );
        this.attachButtonHandler(backButton, this.onBack.bind(this));
    }

    /**
     * 戻り先シーンのラベルを取得
     */
    private getReturnSceneLabel(): string {
        switch (this.returnScene) {
            case 'MainMenu':
                return 'メインメニュー';
            case 'Garden':
                return '庭園';
            default:
                return 'メニュー';
        }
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

    // ===== ボタンハンドラ =====

    /**
     * 画質変更
     */
    private onQualityChange(): void {
        this.log('🎨 Quality change clicked');
        console.log('[Settings] TODO: Cycle through quality settings (Low/Medium/High)');
    }

    /**
     * フルスクリーン切り替え
     */
    private onFullscreenToggle(): void {
        this.log('🖥️ Fullscreen toggle clicked');
        console.log('[Settings] TODO: Toggle fullscreen mode');
    }

    /**
     * オートセーブ切り替え
     */
    private onAutosaveToggle(): void {
        this.log('💾 Autosave toggle clicked');
        console.log('[Settings] TODO: Toggle autosave setting');
    }

    /**
     * 難易度変更
     */
    private onDifficultyChange(): void {
        this.log('⚔️ Difficulty change clicked');
        console.log('[Settings] TODO: Cycle through difficulty (Easy/Normal/Hard)');
    }

    /**
     * 言語変更
     */
    private onLanguageChange(): void {
        this.log('🌐 Language change clicked');
        console.log('[Settings] TODO: Cycle through languages (Japanese/English)');
    }

    /**
     * データ削除
     */
    private onDeleteData(): void {
        this.log('🗑️ Delete data clicked');
        console.log('[Settings] TODO: Show confirmation dialog for data deletion');
    }

    /**
     * 適用
     */
    private onApply(): void {
        this.log('✓ Apply clicked');
        console.log('[Settings] Applying settings...');
        // TODO: 設定を保存
    }

    /**
     * デフォルトに戻す
     */
    private onResetToDefault(): void {
        this.log('↻ Reset to default clicked');
        console.log('[Settings] TODO: Reset all settings to default values');
    }

    /**
     * 戻る
     */
    private onBack(): void {
        this.log(`← Back to ${this.returnScene} clicked`);

        // シーン遷移
        director.loadScene(this.returnScene);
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
            console.log(`[SettingsBootstrap] ${message}`);
        }
    }
}

/**
 * 使い方:
 *
 * 【最速セットアップ（30秒）】
 * 1. 新しいシーン「Settings」を作成
 * 2. 空のNodeを作成（名前: "SettingsBootstrap"）
 * 3. SettingsBootstrapコンポーネントをアタッチ
 * 4. Playボタンを押す
 * → 設定UIが自動構築されます！
 *
 * 【カスタマイズ】
 * Inspector で設定を調整:
 * - Initialize Game Manager: GameManager初期化
 * - Show Audio Settings: 音量設定表示
 * - Show Graphics Settings: グラフィック設定表示
 * - Show Gameplay Settings: ゲームプレイ設定表示
 * - Show Keybind Settings: キーバインド設定表示
 * - Show Language Settings: 言語設定表示
 * - Show Data Management: データ管理表示
 * - Return Scene: 戻り先シーン名
 *
 * 【機能】
 * - ✅ 音量設定（BGM/SE）
 * - ✅ グラフィック設定（画質/フルスクリーン）
 * - ✅ ゲームプレイ設定（オートセーブ/難易度）
 * - ✅ キーバインド設定（オプション）
 * - ✅ 言語設定
 * - ✅ データ管理（削除）
 * - ✅ 適用/デフォルトボタン
 * - ✅ 戻るボタン
 * - ✅ シーン遷移実装済み ⭐
 *
 * 【戻り先シーン】
 * returnScene プロパティで戻り先を指定:
 * - "MainMenu" - メインメニューから呼ばれた場合
 * - "Garden" - 庭園から呼ばれた場合
 * - その他のシーン名
 *
 * 【実装のTODO】
 * - [ ] 実際の音量調整機能
 * - [ ] 設定値の保存/読み込み
 * - [ ] フルスクリーン切り替え実装
 * - [ ] オートセーブ設定実装
 * - [ ] 難易度システム実装
 * - [ ] 多言語対応実装
 * - [ ] データ削除確認ダイアログ
 */
