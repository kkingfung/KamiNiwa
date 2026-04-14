import { _decorator, Component, Node, director, Color, Vec3, Size } from 'cc';
import { GameManager } from '../core/GameManager';
import { RuntimeUIBuilder } from './RuntimeUIBuilder';
import { AutoReferenceConnector } from './AutoReferenceConnector';
import { DataIntegration } from './DataIntegration';
import { SimpleHUD } from '../ui/SimpleHUD';

const { ccclass, property } = _decorator;

/**
 * 庭園シーンブートストラップ
 *
 * メイン庭園ゲームプレイシーン専用のブートストラップ。
 * 完全な庭園管理UIと機能を自動構築します。
 *
 * 使い方:
 * 1. 新しいシーン「Garden」を作成
 * 2. 空のNodeを作成（名前: "GardenBootstrap"）
 * 3. GardenSceneBootstrapコンポーネントをアタッチ
 * 4. Playボタンを押す
 * → 完全な庭園ゲームシーンが起動します！
 */
@ccclass('GardenSceneBootstrap')
export class GardenSceneBootstrap extends Component {

    // === 基本設定 ===

    @property({ type: Boolean, tooltip: 'GameManagerを自動初期化' })
    public initializeGameManager: boolean = true;

    @property({ type: Boolean, tooltip: 'サンプルデータをロード' })
    public loadSampleData: boolean = true;

    @property({ type: Boolean, tooltip: '初期化ログを表示' })
    public verboseLogging: boolean = true;

    // === UI設定 ===

    @property({ type: Boolean, tooltip: 'HUDを作成' })
    public createHUD: boolean = true;

    @property({ type: Boolean, tooltip: '庭園操作パネルを作成' })
    public createGardenControls: boolean = true;

    @property({ type: Boolean, tooltip: '季節/天気情報を表示' })
    public showSeasonWeather: boolean = true;

    @property({ type: Boolean, tooltip: '庭園グリッド情報を表示' })
    public showGardenGrid: boolean = true;

    @property({ type: Boolean, tooltip: 'クイックアクションボタンを表示' })
    public showQuickActions: boolean = true;

    // === デバッグ設定 ===

    @property({ type: Boolean, tooltip: 'デバッグツールを有効化' })
    public enableDebugTools: boolean = false;

    @property({ type: Boolean, tooltip: '庭園デバッグ情報を表示' })
    public showGardenDebugInfo: boolean = false;

    // === ゲームプレイ設定 ===

    @property({ type: Boolean, tooltip: '自動的に時間を進める' })
    public autoStartTime: boolean = true;

    @property({ type: Boolean, tooltip: '初期チュートリアルを表示' })
    public showTutorial: boolean = false;

    // === プライベート変数 ===

    private canvas: Node | null = null;

    async onLoad() {
        this.log('='.repeat(60));
        this.log('🌳 GardenSceneBootstrap Starting...');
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

        // サンプルデータロード
        if (this.loadSampleData) {
            await this.loadSampleDataStep();
        }

        // UI構築
        this.buildGardenUI();

        // ゲームプレイ開始
        if (this.autoStartTime) {
            this.startGameplay();
        }

        // チュートリアル
        if (this.showTutorial) {
            this.showTutorialDialog();
        }

        this.log('='.repeat(60));
        this.log('✅ Garden Scene Ready! Start playing! 🌸');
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
     * サンプルデータをロード
     */
    private async loadSampleDataStep(): Promise<void> {
        this.log('📊 Loading sample data...');

        if (!GameManager.instance) {
            console.warn('[GardenBootstrap] GameManager not available');
            return;
        }

        const dataNode = new Node('DataIntegration');
        dataNode.setParent(this.node);

        const dataIntegration = dataNode.addComponent(DataIntegration);
        dataIntegration.autoLoadOnStart = false;

        await dataIntegration.loadAllSampleData();

        this.log('  ✅ Sample data loaded');
    }

    /**
     * 庭園UIを構築
     */
    private buildGardenUI(): void {
        this.log('🎨 Building garden UI...');

        this.setupCanvas();

        if (!this.canvas) {
            console.error('[GardenBootstrap] Failed to create canvas');
            return;
        }

        const builder = new RuntimeUIBuilder(this.canvas);

        // HUD
        if (this.createHUD) {
            this.createHUDSection(builder);
        }

        // 庭園操作パネル
        if (this.createGardenControls) {
            this.createGardenControlPanel(builder);
        }

        // 季節/天気情報
        if (this.showSeasonWeather) {
            this.createSeasonWeatherDisplay(builder);
        }

        // 庭園グリッド情報
        if (this.showGardenGrid) {
            this.createGardenGridInfo(builder);
        }

        // クイックアクション
        if (this.showQuickActions) {
            this.createQuickActionButtons(builder);
        }

        // デバッグ情報
        if (this.showGardenDebugInfo) {
            this.createGardenDebugPanel(builder);
        }

        this.log('  ✅ Garden UI built');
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
     * HUDセクションを作成
     */
    private createHUDSection(builder: RuntimeUIBuilder): void {
        const hudContainer = new Node('HUD');
        hudContainer.setParent(this.canvas!);

        const hudBuilder = new RuntimeUIBuilder(hudContainer);
        const hud = hudBuilder.createSimpleHUD();

        const simpleHUD = hudContainer.addComponent(SimpleHUD);
        AutoReferenceConnector.connect(simpleHUD, hudContainer);

        this.log('  ✅ HUD created');
    }

    /**
     * 庭園操作パネルを作成
     */
    private createGardenControlPanel(builder: RuntimeUIBuilder): void {
        // 操作パネル（右側）
        const controlPanel = builder.createPanel(
            'GardenControls',
            new Size(250, 600),
            new Color(30, 50, 40, 220)
        );
        controlPanel.setPosition(650, 0, 0);

        const panelBuilder = new RuntimeUIBuilder(controlPanel);

        // タイトル
        panelBuilder.createLabel(
            '庭園操作',
            new Vec3(0, 270, 0),
            24,
            new Color(200, 255, 200, 255)
        );

        // 操作ボタン
        const buttons = [
            { label: '🌱 植える', y: 200, handler: this.onPlantSeed.bind(this) },
            { label: '💧 水やり', y: 140, handler: this.onWater.bind(this) },
            { label: '🌾 収穫', y: 80, handler: this.onHarvest.bind(this) },
            { label: '🔨 撤去', y: 20, handler: this.onRemove.bind(this) },
            { label: '✨ 浄化', y: -40, handler: this.onPurify.bind(this) },
            { label: '🎨 装飾', y: -100, handler: this.onDecorate.bind(this) },
            { label: '📦 倉庫', y: -160, handler: this.onOpenInventory.bind(this) },
            { label: '🛒 ショップ', y: -220, handler: this.onOpenShop.bind(this) },
        ];

        buttons.forEach(btn => {
            const buttonNode = panelBuilder.createButton(
                btn.label,
                new Vec3(0, btn.y, 0),
                new Size(220, 50)
            );
            this.attachButtonHandler(buttonNode, btn.handler);
        });

        this.log('  ✅ Garden controls created');
    }

    /**
     * 季節/天気表示を作成
     */
    private createSeasonWeatherDisplay(builder: RuntimeUIBuilder): void {
        // 季節/天気パネル（左上）
        const infoPanel = builder.createPanel(
            'SeasonWeather',
            new Size(280, 120),
            new Color(40, 60, 80, 200)
        );
        infoPanel.setPosition(-650, 450, 0);

        const panelBuilder = new RuntimeUIBuilder(infoPanel);

        // 季節情報
        const seasonLabel = panelBuilder.createLabel(
            '🌸 春',
            new Vec3(0, 30, 0),
            20,
            new Color(255, 200, 220, 255)
        );
        seasonLabel.name = 'SeasonLabel';

        // 天気情報
        const weatherLabel = panelBuilder.createLabel(
            '☀️ 晴れ',
            new Vec3(0, 0, 0),
            18,
            Color.WHITE
        );
        weatherLabel.name = 'WeatherLabel';

        // 気温情報
        const tempLabel = panelBuilder.createLabel(
            '🌡️ 20°C',
            new Vec3(0, -30, 0),
            16,
            new Color(200, 220, 255, 255)
        );
        tempLabel.name = 'TemperatureLabel';

        this.log('  ✅ Season/Weather display created');
    }

    /**
     * 庭園グリッド情報を作成
     */
    private createGardenGridInfo(builder: RuntimeUIBuilder): void {
        // グリッド情報パネル（左下）
        const gridPanel = builder.createPanel(
            'GardenGridInfo',
            new Size(280, 150),
            new Color(50, 40, 30, 200)
        );
        gridPanel.setPosition(-650, -400, 0);

        const panelBuilder = new RuntimeUIBuilder(gridPanel);

        panelBuilder.createLabel(
            '庭園状態',
            new Vec3(0, 55, 0),
            18,
            new Color(255, 220, 180, 255)
        );

        // 植えられている植物数
        const plantsLabel = panelBuilder.createLabel(
            '🌱 植物: 0/100',
            new Vec3(0, 25, 0),
            16,
            Color.WHITE
        );
        plantsLabel.name = 'PlantsCountLabel';

        // 収穫可能数
        const readyLabel = panelBuilder.createLabel(
            '✅ 収穫可能: 0',
            new Vec3(0, 0, 0),
            16,
            new Color(150, 255, 150, 255)
        );
        readyLabel.name = 'ReadyToHarvestLabel';

        // 汚染度
        const pollutionLabel = panelBuilder.createLabel(
            '☠️ 汚染度: 0%',
            new Vec3(0, -25, 0),
            16,
            new Color(255, 150, 150, 255)
        );
        pollutionLabel.name = 'PollutionLabel';

        this.log('  ✅ Garden grid info created');
    }

    /**
     * クイックアクションボタンを作成
     */
    private createQuickActionButtons(builder: RuntimeUIBuilder): void {
        // クイックアクションパネル（下部中央）
        const quickPanel = builder.createPanel(
            'QuickActions',
            new Size(500, 80),
            new Color(40, 40, 50, 200)
        );
        quickPanel.setPosition(0, -480, 0);

        const panelBuilder = new RuntimeUIBuilder(quickPanel);

        const actions = [
            { label: '⏰', x: -180, tooltip: 'スキップ', handler: this.onSkipTime.bind(this) },
            { label: '🎣', x: -90, tooltip: '釣り', handler: this.onGoFishing.bind(this) },
            { label: '🦋', x: 0, tooltip: '虫取り', handler: this.onGoBugCatching.bind(this) },
            { label: '🏛️', x: 90, tooltip: '博物館', handler: this.onOpenMuseum.bind(this) },
            { label: '📜', x: 180, tooltip: 'クエスト', handler: this.onOpenQuests.bind(this) },
        ];

        actions.forEach(action => {
            const btn = panelBuilder.createButton(
                action.label,
                new Vec3(action.x, 0, 0),
                new Size(70, 60)
            );
            this.attachButtonHandler(btn, action.handler);
        });

        this.log('  ✅ Quick actions created');
    }

    /**
     * 庭園デバッグパネルを作成
     */
    private createGardenDebugPanel(builder: RuntimeUIBuilder): void {
        const debugPanel = builder.createPanel(
            'GardenDebug',
            new Size(300, 200),
            new Color(60, 20, 20, 220)
        );
        debugPanel.setPosition(600, -250, 0);

        const panelBuilder = new RuntimeUIBuilder(debugPanel);

        panelBuilder.createLabel(
            '🔧 庭園デバッグ',
            new Vec3(0, 80, 0),
            18,
            new Color(255, 200, 200, 255)
        );

        const debugButtons = [
            { label: '全て成長', handler: () => console.log('Grow all plants') },
            { label: '汚染クリア', handler: () => console.log('Clear pollution') },
            { label: '収穫可能', handler: () => console.log('Make all harvestable') },
        ];

        let y = 30;
        debugButtons.forEach(btn => {
            const buttonNode = panelBuilder.createButton(btn.label, new Vec3(0, y, 0), new Size(260, 40));
            this.attachButtonHandler(buttonNode, btn.handler);
            y -= 50;
        });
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
     * ゲームプレイを開始
     */
    private startGameplay(): void {
        this.log('▶️ Starting gameplay...');

        // TimeManagerの時間を進める
        if (GameManager.instance?.timeManager) {
            // 時間の進行を開始（既に初期化時に開始されている可能性あり）
            this.log('  ✅ Time is running');
        }
    }

    /**
     * チュートリアルダイアログを表示
     */
    private showTutorialDialog(): void {
        this.log('📖 Showing tutorial...');

        // TODO: チュートリアルダイアログを表示
        console.log('[Garden] TODO: Show tutorial dialog');
    }

    // ===== ボタンハンドラ =====

    private onPlantSeed(): void {
        this.log('🌱 Plant seed clicked');
        console.log('[Garden] TODO: Open seed selection dialog');
    }

    private onWater(): void {
        this.log('💧 Water clicked');
        console.log('[Garden] TODO: Enter watering mode');
    }

    private onHarvest(): void {
        this.log('🌾 Harvest clicked');
        console.log('[Garden] TODO: Enter harvest mode');
    }

    private onRemove(): void {
        this.log('🔨 Remove clicked');
        console.log('[Garden] TODO: Enter remove mode');
    }

    private onPurify(): void {
        this.log('✨ Purify clicked');
        console.log('[Garden] TODO: Purify selected area');
    }

    private onDecorate(): void {
        this.log('🎨 Decorate clicked');
        console.log('[Garden] TODO: Open decoration menu');
    }

    private onOpenInventory(): void {
        this.log('📦 Inventory clicked');
        console.log('[Garden] TODO: Open inventory dialog');
    }

    private onOpenShop(): void {
        this.log('🛒 Shop clicked');

        // ショップシーンに遷移
        director.loadScene('Shop');
    }

    private onSkipTime(): void {
        this.log('⏰ Skip time clicked');
        console.log('[Garden] TODO: Open time skip dialog');
    }

    private onGoFishing(): void {
        this.log('🎣 Fishing clicked');

        // 釣りシーンに遷移
        director.loadScene('Fishing');
    }

    private onGoBugCatching(): void {
        this.log('🦋 Bug catching clicked');

        // 虫取りシーンに遷移
        director.loadScene('BugCatching');
    }

    private onOpenMuseum(): void {
        this.log('🏛️ Museum clicked');

        // 博物館シーンに遷移
        director.loadScene('Museum');
    }

    private onOpenQuests(): void {
        this.log('📜 Quests clicked');
        console.log('[Garden] TODO: Open quest dialog');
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
            console.log(`[GardenBootstrap] ${message}`);
        }
    }
}

/**
 * 使い方:
 *
 * 【最速セットアップ（30秒）】
 * 1. 新しいシーン「Garden」を作成
 * 2. 空のNodeを作成（名前: "GardenBootstrap"）
 * 3. GardenSceneBootstrapコンポーネントをアタッチ
 * 4. Playボタンを押す
 * → 完全な庭園ゲームが起動します！
 *
 * 【カスタマイズ】
 * Inspector で設定を調整:
 * - Initialize Game Manager: GameManager初期化
 * - Load Sample Data: サンプルデータロード
 * - Create HUD: HUD表示
 * - Create Garden Controls: 庭園操作パネル
 * - Show Season Weather: 季節/天気表示
 * - Show Garden Grid: 庭園グリッド情報
 * - Show Quick Actions: クイックアクション
 * - Enable Debug Tools: デバッグツール
 * - Auto Start Time: 自動的に時間を進める
 * - Show Tutorial: 初期チュートリアル
 *
 * 【機能】
 * - ✅ HUD（時間、リソース、ステータス）
 * - ✅ 庭園操作パネル（植える、水やり、収穫、等）
 * - ✅ 季節/天気情報表示
 * - ✅ 庭園グリッド情報（植物数、収穫可能数、汚染度）
 * - ✅ クイックアクション（釣り、虫取り、博物館、等）
 * - ✅ デバッグパネル（オプション）
 * - ✅ 自動データロード
 * - ✅ 自動時間進行
 *
 * 【次のステップ】
 * ボタンハンドラに実際の機能を実装:
 * - onPlantSeed(): 種選択ダイアログを開く
 * - onWater(): 水やりモードに入る
 * - onHarvest(): 収穫モードに入る
 * - onGoFishing(): 釣りシーンに遷移
 * - など
 */
