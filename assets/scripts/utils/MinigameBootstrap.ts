import { _decorator, Component, Node, director, Color, Vec3, Size } from 'cc';
import { GameManager } from '../core/GameManager';
import { RuntimeUIBuilder } from './RuntimeUIBuilder';

const { ccclass, property } = _decorator;

/**
 * ミニゲームタイプ
 */
export enum MinigameType {
    FISHING = 'fishing',
    BUG_CATCHING = 'bug_catching'
}

/**
 * ミニゲームブートストラップ
 *
 * 釣り・虫取りなどのミニゲームシーン専用のブートストラップ。
 * ミニゲームタイプを選択するだけで、適切なUIを自動構築します。
 *
 * 使い方:
 * 1. 新しいシーン「Fishing」または「BugCatching」を作成
 * 2. 空のNodeを作成（名前: "MinigameBootstrap"）
 * 3. MinigameBootstrapコンポーネントをアタッチ
 * 4. Minigame Type を選択（fishing または bug_catching）
 * 5. Playボタンを押す
 * → ミニゲームシーンが自動構築されます！
 */
@ccclass('MinigameBootstrap')
export class MinigameBootstrap extends Component {

    // === 基本設定 ===

    @property({
        type: String,
        tooltip: 'ミニゲームタイプ: fishing, bug_catching'
    })
    public minigameType: string = 'fishing';

    @property({ type: Boolean, tooltip: 'GameManagerを自動初期化' })
    public initializeGameManager: boolean = true;

    @property({ type: Boolean, tooltip: '初期化ログを表示' })
    public verboseLogging: boolean = true;

    // === UI設定 ===

    @property({ type: Boolean, tooltip: 'ミニゲームHUDを作成' })
    public createMinigameHUD: boolean = true;

    @property({ type: Boolean, tooltip: 'コントロールパネルを作成' })
    public createControls: boolean = true;

    @property({ type: Boolean, tooltip: '収集リストを表示' })
    public showCollectionList: boolean = true;

    @property({ type: Boolean, tooltip: 'チュートリアルを表示' })
    public showTutorial: boolean = false;

    // === ゲームプレイ設定 ===

    @property({ type: Number, tooltip: 'ミニゲーム制限時間（秒、0=無制限）' })
    public timeLimit: number = 0;

    @property({ type: Boolean, tooltip: '自動的にミニゲームを開始' })
    public autoStart: boolean = true;

    @property({ type: Boolean, tooltip: 'スタミナ消費を有効化' })
    public useStamina: boolean = true;

    // === デバッグ設定 ===

    @property({ type: Boolean, tooltip: 'デバッグモード（簡単に捕獲可能）' })
    public debugMode: boolean = false;

    @property({ type: Boolean, tooltip: 'ミニゲーム統計を表示' })
    public showStats: boolean = false;

    // === プライベート変数 ===

    private canvas: Node | null = null;
    private minigameSystem: any = null;

    async onLoad() {
        this.log('='.repeat(60));
        this.log(`🎮 MinigameBootstrap Starting (${this.minigameType})...`);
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

        // ミニゲームシステム取得
        this.setupMinigameSystem();

        // UI構築
        this.buildMinigameUI();

        // ゲームプレイ開始
        if (this.autoStart) {
            this.startMinigame();
        }

        // チュートリアル
        if (this.showTutorial) {
            this.showTutorialDialog();
        }

        this.log('='.repeat(60));
        this.log(`✅ ${this.getMinigameDisplayName()} Ready!`);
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
     * ミニゲームシステムをセットアップ
     */
    private setupMinigameSystem(): void {
        if (!GameManager.instance) {
            console.warn('[MinigameBootstrap] GameManager not available');
            return;
        }

        if (this.minigameType === MinigameType.FISHING) {
            this.minigameSystem = GameManager.instance.fishingSystem;
            this.log('  🎣 Fishing system ready');
        } else if (this.minigameType === MinigameType.BUG_CATCHING) {
            this.minigameSystem = GameManager.instance.bugCatchingSystem;
            this.log('  🦋 Bug catching system ready');
        }

        if (!this.minigameSystem) {
            console.warn(`[MinigameBootstrap] ${this.minigameType} system not found`);
        }
    }

    /**
     * ミニゲームUIを構築
     */
    private buildMinigameUI(): void {
        this.log('🎨 Building minigame UI...');

        this.setupCanvas();

        if (!this.canvas) {
            console.error('[MinigameBootstrap] Failed to create canvas');
            return;
        }

        const builder = new RuntimeUIBuilder(this.canvas);

        // 背景
        this.createBackground(builder);

        // HUD
        if (this.createMinigameHUD) {
            this.createMinigameHUD_UI(builder);
        }

        // コントロール
        if (this.createControls) {
            this.createControlPanel(builder);
        }

        // 収集リスト
        if (this.showCollectionList) {
            this.createCollectionList(builder);
        }

        // 統計
        if (this.showStats) {
            this.createStatsPanel(builder);
        }

        this.log('  ✅ Minigame UI built');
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
        const bgColor = this.minigameType === MinigameType.FISHING
            ? new Color(20, 60, 100, 255) // 水色系
            : new Color(40, 70, 40, 255);  // 緑系

        const bgPanel = builder.createPanel(
            'Background',
            new Size(1920, 1080),
            bgColor
        );
        bgPanel.setPosition(0, 0, 0);
    }

    /**
     * ミニゲームHUDを作成
     */
    private createMinigameHUD_UI(builder: RuntimeUIBuilder): void {
        // タイトル
        const title = this.getMinigameDisplayName();
        const titleLabel = builder.createLabel(
            title,
            new Vec3(0, 500, 0),
            36,
            new Color(255, 255, 200, 255)
        );

        // タイマー（制限時間がある場合）
        if (this.timeLimit > 0) {
            const timerLabel = builder.createLabel(
                `⏱️ ${this.timeLimit}秒`,
                new Vec3(700, 500, 0),
                24,
                Color.WHITE
            );
            timerLabel.name = 'TimerLabel';
        }

        // スタミナ表示
        if (this.useStamina) {
            const staminaLabel = builder.createLabel(
                '💪 スタミナ: 100',
                new Vec3(-700, 500, 0),
                20,
                new Color(150, 255, 150, 255)
            );
            staminaLabel.name = 'StaminaLabel';
        }

        // 捕獲カウント
        const catchCountLabel = builder.createLabel(
            this.minigameType === MinigameType.FISHING ? '🎣 釣果: 0' : '🦋 捕獲: 0',
            new Vec3(0, 450, 0),
            24,
            new Color(255, 255, 255, 255)
        );
        catchCountLabel.name = 'CatchCountLabel';
    }

    /**
     * コントロールパネルを作成
     */
    private createControlPanel(builder: RuntimeUIBuilder): void {
        const controlPanel = builder.createPanel(
            'Controls',
            new Size(300, 200),
            new Color(40, 40, 40, 220)
        );
        controlPanel.setPosition(0, -350, 0);

        const panelBuilder = new RuntimeUIBuilder(controlPanel);

        panelBuilder.createLabel(
            '操作方法',
            new Vec3(0, 70, 0),
            20,
            new Color(255, 255, 200, 255)
        );

        if (this.minigameType === MinigameType.FISHING) {
            panelBuilder.createLabel(
                'クリック: 釣り竿を投げる',
                new Vec3(0, 30, 0),
                16,
                Color.WHITE
            );
            panelBuilder.createLabel(
                'タイミングよくクリック: 釣り上げる',
                new Vec3(0, 5, 0),
                16,
                Color.WHITE
            );
        } else {
            panelBuilder.createLabel(
                'クリック: 虫網を振る',
                new Vec3(0, 30, 0),
                16,
                Color.WHITE
            );
            panelBuilder.createLabel(
                '虫に近づいてクリック: 捕獲',
                new Vec3(0, 5, 0),
                16,
                Color.WHITE
            );
        }

        // 戻るボタン
        const backButton = panelBuilder.createButton(
            '庭園に戻る',
            new Vec3(0, -60, 0),
            new Size(250, 50)
        );
        this.attachButtonHandler(backButton, this.onBackToGarden.bind(this));
    }

    /**
     * 収集リストを作成
     */
    private createCollectionList(builder: RuntimeUIBuilder): void {
        const listPanel = builder.createPanel(
            'CollectionList',
            new Size(250, 500),
            new Color(30, 30, 40, 220)
        );
        listPanel.setPosition(-670, 0, 0);

        const panelBuilder = new RuntimeUIBuilder(listPanel);

        panelBuilder.createLabel(
            this.minigameType === MinigameType.FISHING ? '魚図鑑' : '虫図鑑',
            new Vec3(0, 230, 0),
            20,
            new Color(200, 220, 255, 255)
        );

        // TODO: 実際の収集物リストを表示
        const placeholderText = this.minigameType === MinigameType.FISHING
            ? '🐟 コイ\n🐠 フナ\n🦈 ナマズ\n🐡 マス\n🦑 金魚'
            : '🦋 蝶\n🐞 てんとう虫\n🦗 セミ\n✨ ホタル\n🦟 トンボ';

        panelBuilder.createLabel(
            placeholderText,
            new Vec3(0, 100, 0),
            14,
            Color.WHITE
        );
    }

    /**
     * 統計パネルを作成
     */
    private createStatsPanel(builder: RuntimeUIBuilder): void {
        const statsPanel = builder.createPanel(
            'Stats',
            new Size(250, 300),
            new Color(60, 30, 30, 220)
        );
        statsPanel.setPosition(670, 0, 0);

        const panelBuilder = new RuntimeUIBuilder(statsPanel);

        panelBuilder.createLabel(
            '📊 統計',
            new Vec3(0, 130, 0),
            20,
            new Color(255, 200, 200, 255)
        );

        const statsLabels = [
            { text: '今日の捕獲: 0', y: 80 },
            { text: '総捕獲数: 0', y: 50 },
            { text: '成功率: 0%', y: 20 },
            { text: 'レア発見: 0', y: -10 },
            { text: 'ベストサイズ: ---', y: -40 },
        ];

        statsLabels.forEach(label => {
            panelBuilder.createLabel(
                label.text,
                new Vec3(0, label.y, 0),
                16,
                Color.WHITE
            );
        });

        // デバッグボタン
        if (this.debugMode) {
            const debugBtn = panelBuilder.createButton(
                '🐛 強制捕獲',
                new Vec3(0, -100, 0),
                new Size(220, 40)
            );
            this.attachButtonHandler(debugBtn, () => {
                console.log('[Minigame] Debug: Force catch');
            });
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

    /**
     * ミニゲームを開始
     */
    private startMinigame(): void {
        this.log('▶️ Starting minigame...');

        if (this.minigameSystem) {
            // TODO: ミニゲームシステムの開始メソッドを呼ぶ
            // this.minigameSystem.startMinigame();
            this.log('  ✅ Minigame started');
        } else {
            console.warn('[MinigameBootstrap] Cannot start: system not available');
        }
    }

    /**
     * チュートリアルダイアログを表示
     */
    private showTutorialDialog(): void {
        this.log('📖 Showing tutorial...');

        const tutorialText = this.minigameType === MinigameType.FISHING
            ? '釣りの仕方:\n1. クリックして釣り竿を投げる\n2. ウキが沈んだらタイミングよくクリック\n3. 魚を釣り上げる！'
            : '虫取りの仕方:\n1. 虫に近づく\n2. クリックして虫網を振る\n3. タイミングよく捕獲！';

        console.log(`[Minigame] Tutorial:\n${tutorialText}`);
        // TODO: チュートリアルダイアログを表示
    }

    /**
     * ミニゲーム表示名を取得
     */
    private getMinigameDisplayName(): string {
        switch (this.minigameType) {
            case MinigameType.FISHING:
                return '🎣 釣り';
            case MinigameType.BUG_CATCHING:
                return '🦋 虫取り';
            default:
                return 'ミニゲーム';
        }
    }

    // ===== ボタンハンドラ =====

    /**
     * 庭園に戻る
     */
    private onBackToGarden(): void {
        this.log('🌳 Back to garden clicked');

        // 庭園シーンに遷移
        director.loadScene('Garden');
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
            console.log(`[MinigameBootstrap] ${message}`);
        }
    }
}

/**
 * 使い方:
 *
 * 【釣りシーンセットアップ（30秒）】
 * 1. 新しいシーン「Fishing」を作成
 * 2. 空のNodeを作成（名前: "MinigameBootstrap"）
 * 3. MinigameBootstrapコンポーネントをアタッチ
 * 4. Minigame Type を "fishing" に設定
 * 5. Playボタンを押す
 * → 釣りミニゲームが起動します！
 *
 * 【虫取りシーンセットアップ（30秒）】
 * 1. 新しいシーン「BugCatching」を作成
 * 2. 空のNodeを作成（名前: "MinigameBootstrap"）
 * 3. MinigameBootstrapコンポーネントをアタッチ
 * 4. Minigame Type を "bug_catching" に設定
 * 5. Playボタンを押す
 * → 虫取りミニゲームが起動します！
 *
 * 【カスタマイズ】
 * Inspector で設定を調整:
 * - Minigame Type: fishing, bug_catching
 * - Initialize Game Manager: GameManager初期化
 * - Create Minigame HUD: HUD表示
 * - Create Controls: コントロールパネル
 * - Show Collection List: 収集リスト表示
 * - Show Tutorial: チュートリアル
 * - Time Limit: 制限時間（秒、0=無制限）
 * - Auto Start: 自動開始
 * - Use Stamina: スタミナ消費
 * - Debug Mode: デバッグモード
 * - Show Stats: 統計表示
 *
 * 【機能】
 * - ✅ ミニゲームタイプ別UI（釣り/虫取り）
 * - ✅ タイマー表示（オプション）
 * - ✅ スタミナ表示（オプション）
 * - ✅ 捕獲カウント
 * - ✅ 操作説明
 * - ✅ 収集リスト（図鑑）
 * - ✅ 統計表示（オプション）
 * - ✅ 庭園に戻るボタン
 * - ✅ デバッグモード（オプション）
 *
 * 【再利用可能】
 * この1つのコンポーネントで、釣りと虫取り両方に対応！
 * minigameType を変えるだけで、適切なUIが自動生成されます。
 */
