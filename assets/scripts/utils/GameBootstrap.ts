import { _decorator, Component, Node, director } from 'cc';
import { GameManager } from '../core/GameManager';
import { SceneQuickSetup } from './SceneQuickSetup';
import { DevToolsAutoSetup } from './DevToolsAutoSetup';
import { DataIntegration } from './DataIntegration';

const { ccclass, property } = _decorator;

/**
 * ゲームブートストラップ
 *
 * ゲーム全体の初期化を1つのコンポーネントで完全に自動化します。
 * これを1つ追加するだけで、完全なテスト環境が起動します。
 *
 * 使い方:
 * 1. 新しいシーンを作成
 * 2. 空のNodeを作成（名前: "Bootstrap"）
 * 3. GameBootstrapコンポーネントをアタッチ
 * 4. Inspectorで設定を選択
 * 5. Playボタンを押す
 * → ゲーム全体が自動的に起動します！
 *
 * 特徴:
 * - GameManager自動初期化
 * - サンプルデータ自動ロード
 * - UI自動構築（オプション）
 * - デバッグツール自動構築（オプション）
 * - すべて1つのコンポーネントで完結
 */
@ccclass('GameBootstrap')
export class GameBootstrap extends Component {

    // === 基本設定 ===

    @property({ type: Boolean, tooltip: 'GameManagerを自動初期化' })
    public initializeGameManager: boolean = true;

    @property({ type: Boolean, tooltip: 'サンプルデータを自動ロード' })
    public loadSampleData: boolean = true;

    @property({ type: Boolean, tooltip: '初期化完了をログに表示' })
    public verboseLogging: boolean = true;

    // === UI構築設定 ===

    @property({
        type: Boolean,
        tooltip: 'SceneQuickSetupを使用してUIを自動構築',
        displayName: '🎮 UI Auto Setup'
    })
    public enableUISetup: boolean = true;

    @property({
        type: String,
        tooltip: 'UIセットアップタイプ: MainGame, Menu, Debug, Full',
        visible: function(this: GameBootstrap) { return this.enableUISetup; }
    })
    public uiSetupType: string = 'MainGame';

    @property({
        type: Boolean,
        tooltip: 'HUDを作成',
        visible: function(this: GameBootstrap) { return this.enableUISetup; }
    })
    public createHUD: boolean = true;

    @property({
        type: Boolean,
        tooltip: 'テストボタンを作成',
        visible: function(this: GameBootstrap) { return this.enableUISetup; }
    })
    public createTestButtons: boolean = true;

    // === デバッグツール設定 ===

    @property({
        type: Boolean,
        tooltip: 'デバッグツールを自動構築',
        displayName: '🛠️ Debug Tools'
    })
    public enableDebugTools: boolean = true;

    @property({
        type: Boolean,
        tooltip: 'DebugConsoleを作成',
        visible: function(this: GameBootstrap) { return this.enableDebugTools; }
    })
    public createDebugConsole: boolean = true;

    @property({
        type: Boolean,
        tooltip: 'CheatMenuを作成',
        visible: function(this: GameBootstrap) { return this.enableDebugTools; }
    })
    public createCheatMenu: boolean = true;

    @property({
        type: Boolean,
        tooltip: 'SystemMonitorを作成',
        visible: function(this: GameBootstrap) { return this.enableDebugTools; }
    })
    public createSystemMonitor: boolean = true;

    // === サンプルデータ設定 ===

    @property({
        type: Boolean,
        tooltip: '神データをロード',
        visible: function(this: GameBootstrap) { return this.loadSampleData; },
        displayName: '📊 Sample Data'
    })
    public loadGods: boolean = true;

    @property({
        type: Boolean,
        tooltip: '奉納品データをロード',
        visible: function(this: GameBootstrap) { return this.loadSampleData; }
    })
    public loadOfferings: boolean = true;

    @property({
        type: Boolean,
        tooltip: 'クエストデータをロード',
        visible: function(this: GameBootstrap) { return this.loadSampleData; }
    })
    public loadQuests: boolean = true;

    @property({
        type: Boolean,
        tooltip: '収集物データをロード',
        visible: function(this: GameBootstrap) { return this.loadSampleData; }
    })
    public loadCollectibles: boolean = true;

    // === プライベート変数 ===

    private _initializationComplete: boolean = false;

    async onLoad() {
        this.log('='.repeat(60));
        this.log('🚀 GameBootstrap Starting...');
        this.log('='.repeat(60));

        await this.runBootstrapSequence();
    }

    /**
     * ブートストラップシーケンスを実行
     */
    private async runBootstrapSequence(): Promise<void> {
        try {
            // ステップ1: GameManager初期化
            if (this.initializeGameManager) {
                await this.initializeGameManagerStep();
            }

            // ステップ2: サンプルデータロード
            if (this.loadSampleData) {
                await this.loadSampleDataStep();
            }

            // ステップ3: UI構築
            if (this.enableUISetup) {
                this.setupUIStep();
            }

            // ステップ4: デバッグツール構築
            if (this.enableDebugTools) {
                this.setupDebugToolsStep();
            }

            // 完了
            this._initializationComplete = true;
            this.log('='.repeat(60));
            this.log('✅ GameBootstrap Complete! Game is ready to play! 🎮');
            this.log('='.repeat(60));

        } catch (error) {
            console.error('[GameBootstrap] ❌ Bootstrap failed:', error);
        }
    }

    /**
     * ステップ1: GameManagerを初期化
     */
    private async initializeGameManagerStep(): Promise<void> {
        this.log('📦 Step 1: Initializing GameManager...');

        if (GameManager.instance) {
            this.log('  ℹ️  GameManager already exists');
            return;
        }

        // GameManagerノードを作成
        const gmNode = new Node('GameManager');
        const gm = gmNode.addComponent(GameManager);
        director.addPersistRootNode(gmNode);

        // 初期化完了を待つ（少し待機）
        await this.wait(100);

        this.log('  ✅ GameManager initialized');
    }

    /**
     * ステップ2: サンプルデータをロード
     */
    private async loadSampleDataStep(): Promise<void> {
        this.log('📊 Step 2: Loading sample data...');

        if (!GameManager.instance) {
            console.warn('[GameBootstrap] GameManager not available, skipping data load');
            return;
        }

        // DataIntegrationコンポーネントを作成
        const dataNode = new Node('DataIntegration');
        dataNode.setParent(this.node);

        const dataIntegration = dataNode.addComponent(DataIntegration);
        dataIntegration.autoLoadOnStart = false; // 手動で制御
        dataIntegration.loadGods = this.loadGods;
        dataIntegration.loadOfferings = this.loadOfferings;
        dataIntegration.loadQuests = this.loadQuests;
        dataIntegration.loadCollectibles = this.loadCollectibles;

        // データロード実行
        await dataIntegration.loadAllSampleData();

        this.log('  ✅ Sample data loaded');
    }

    /**
     * ステップ3: UIを構築
     */
    private setupUIStep(): void {
        this.log('🎨 Step 3: Setting up UI...');

        // SceneQuickSetupノードを作成
        const uiNode = new Node('SceneQuickSetup');
        uiNode.setParent(this.node);

        const sceneSetup = uiNode.addComponent(SceneQuickSetup);
        sceneSetup.setupType = this.uiSetupType;
        sceneSetup.createHUD = this.createHUD;
        sceneSetup.createTestButtons = this.createTestButtons;
        sceneSetup.autoInitGameManager = false; // すでに初期化済み

        this.log(`  ✅ UI setup complete (Type: ${this.uiSetupType})`);
    }

    /**
     * ステップ4: デバッグツールを構築
     */
    private setupDebugToolsStep(): void {
        this.log('🛠️  Step 4: Setting up debug tools...');

        // DevToolsAutoSetupノードを作成
        const debugNode = new Node('DevToolsAutoSetup');
        debugNode.setParent(this.node);

        const devTools = debugNode.addComponent(DevToolsAutoSetup);
        devTools.createDebugConsole = this.createDebugConsole;
        devTools.createCheatMenu = this.createCheatMenu;
        devTools.createSystemMonitor = this.createSystemMonitor;
        devTools.startHidden = false; // 最初から表示

        this.log('  ✅ Debug tools setup complete');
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
            console.log(`[GameBootstrap] ${message}`);
        }
    }

    /**
     * 初期化完了状態を取得
     */
    public get isReady(): boolean {
        return this._initializationComplete;
    }
}

/**
 * 使い方ガイド:
 *
 * 【最速セットアップ（30秒）】
 * 1. 新しいシーンを作成
 * 2. 空のNodeを作成（名前: "Bootstrap"）
 * 3. GameBootstrapコンポーネントをアタッチ
 * 4. Playボタンを押す
 * → 完全なゲームが起動します！
 *
 * 【設定プリセット】
 *
 * 🎮 フルゲーム環境:
 * - Initialize Game Manager: ✓
 * - Load Sample Data: ✓
 * - Enable UI Setup: ✓ (Type: "Full")
 * - Enable Debug Tools: ✓ (All)
 *
 * 🧪 テスト環境:
 * - Initialize Game Manager: ✓
 * - Load Sample Data: ✓
 * - Enable UI Setup: ✓ (Type: "MainGame")
 * - Enable Debug Tools: ✓ (Console + Monitor)
 *
 * 🚫 最小環境（システムのみ）:
 * - Initialize Game Manager: ✓
 * - Load Sample Data: ✓
 * - Enable UI Setup: ✗
 * - Enable Debug Tools: ✗
 *
 * 【組み合わせパターン】
 *
 * このコンポーネント1つですべてをカバーできますが、
 * 個別のコンポーネント（SceneQuickSetup、DevToolsAutoSetup、DataIntegration）
 * を使って柔軟にカスタマイズすることも可能です。
 *
 * 【ログ確認】
 * Consoleに以下のようなログが表示されます:
 *
 * [GameBootstrap] ============================================================
 * [GameBootstrap] 🚀 GameBootstrap Starting...
 * [GameBootstrap] ============================================================
 * [GameBootstrap] 📦 Step 1: Initializing GameManager...
 * [GameBootstrap]   ✅ GameManager initialized
 * [GameBootstrap] 📊 Step 2: Loading sample data...
 * [DataIntegration] ✅ Loaded 5 gods
 * [DataIntegration] ✅ Loaded 12 offerings
 * [DataIntegration] ✅ Loaded 11 quests
 * [DataIntegration] ✅ Loaded 7 fish
 * [DataIntegration] ✅ Loaded 9 bugs
 * [GameBootstrap]   ✅ Sample data loaded
 * [GameBootstrap] 🎨 Step 3: Setting up UI...
 * [GameBootstrap]   ✅ UI setup complete (Type: MainGame)
 * [GameBootstrap] 🛠️  Step 4: Setting up debug tools...
 * [GameBootstrap]   ✅ Debug tools setup complete
 * [GameBootstrap] ============================================================
 * [GameBootstrap] ✅ GameBootstrap Complete! Game is ready to play! 🎮
 * [GameBootstrap] ============================================================
 */
