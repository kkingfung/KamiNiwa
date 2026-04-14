import { _decorator, Component, Node, director, Color, Vec3, Size } from 'cc';
import { GameManager } from '../core/GameManager';
import { DataManager } from '../core/DataManager';
import { RuntimeUIBuilder } from './RuntimeUIBuilder';

const { ccclass, property } = _decorator;

/**
 * メインメニューブートストラップ
 *
 * タイトル画面/メインメニュー専用のブートストラップコンポーネント。
 * 美しいタイトル画面と完全なナビゲーションを自動生成します。
 *
 * 使い方:
 * 1. 新しいシーン「MainMenu」を作成
 * 2. 空のNodeを作成（名前: "MenuBootstrap"）
 * 3. MainMenuBootstrapコンポーネントをアタッチ
 * 4. Playボタンを押す
 * → タイトル画面が自動的に構築されます！
 */
@ccclass('MainMenuBootstrap')
export class MainMenuBootstrap extends Component {

    // === 基本設定 ===

    @property({ type: Boolean, tooltip: 'GameManagerを自動初期化' })
    public initializeGameManager: boolean = true;

    @property({ type: Boolean, tooltip: 'セーブデータの存在を確認' })
    public checkSaveData: boolean = true;

    @property({ type: Boolean, tooltip: '初期化ログを表示' })
    public verboseLogging: boolean = true;

    // === UI設定 ===

    @property({ type: String, tooltip: 'ゲームタイトル' })
    public gameTitle: string = 'Kusunoki Garden';

    @property({ type: String, tooltip: 'サブタイトル' })
    public gameSubtitle: string = '楠の庭園 - 神々との交流';

    @property({ type: Boolean, tooltip: 'バージョン情報を表示' })
    public showVersion: boolean = true;

    @property({ type: String, tooltip: 'バージョン番号' })
    public versionText: string = 'v0.1.0 Alpha';

    // === ボタン設定 ===

    @property({ type: Boolean, tooltip: '「新しいゲーム」ボタンを表示' })
    public showNewGameButton: boolean = true;

    @property({ type: Boolean, tooltip: '「続きから」ボタンを表示' })
    public showContinueButton: boolean = true;

    @property({ type: Boolean, tooltip: '「設定」ボタンを表示' })
    public showSettingsButton: boolean = true;

    @property({ type: Boolean, tooltip: '「クレジット」ボタンを表示' })
    public showCreditsButton: boolean = false;

    @property({ type: Boolean, tooltip: '「終了」ボタンを表示' })
    public showQuitButton: boolean = true;

    // === 装飾設定 ===

    @property({ type: Boolean, tooltip: '背景装飾を追加' })
    public showDecorations: boolean = true;

    @property({ type: Boolean, tooltip: 'プレイヤー統計を表示（セーブがある場合）' })
    public showPlayerStats: boolean = true;

    // === プライベート変数 ===

    private canvas: Node | null = null;
    private hasSaveData: boolean = false;

    async onLoad() {
        this.log('='.repeat(60));
        this.log('🌸 MainMenuBootstrap Starting...');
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

        // セーブデータ確認
        if (this.checkSaveData) {
            this.checkForSaveData();
        }

        // UI構築
        this.buildMainMenuUI();

        this.log('='.repeat(60));
        this.log('✅ MainMenu Ready!');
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
     * セーブデータの存在を確認
     */
    private checkForSaveData(): void {
        this.log('💾 Checking for save data...');

        // DataManagerからセーブデータを確認
        const hasData = DataManager.instance?.hasSaveData() || false;
        this.hasSaveData = hasData;

        if (hasData) {
            this.log('  ✅ Save data found');
        } else {
            this.log('  ℹ️  No save data found');
        }
    }

    /**
     * メインメニューUIを構築
     */
    private buildMainMenuUI(): void {
        this.log('🎨 Building main menu UI...');

        // Canvas取得または作成
        this.setupCanvas();

        if (!this.canvas) {
            console.error('[MainMenuBootstrap] Failed to create canvas');
            return;
        }

        const builder = new RuntimeUIBuilder(this.canvas);

        // 背景パネル（フルスクリーン）
        const bgPanel = builder.createPanel(
            'Background',
            new Size(1920, 1080),
            new Color(20, 40, 60, 255)
        );
        bgPanel.setPosition(0, 0, 0);

        // タイトルセクション
        this.createTitleSection(builder);

        // メニューボタンセクション
        this.createMenuButtons(builder);

        // 装飾
        if (this.showDecorations) {
            this.createDecorations(builder);
        }

        // プレイヤー統計
        if (this.showPlayerStats && this.hasSaveData) {
            this.createPlayerStats(builder);
        }

        // バージョン情報
        if (this.showVersion) {
            this.createVersionInfo(builder);
        }

        this.log('  ✅ Main menu UI built');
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
     * タイトルセクションを作成
     */
    private createTitleSection(builder: RuntimeUIBuilder): void {
        // ゲームタイトル
        const titleLabel = builder.createLabel(
            this.gameTitle,
            new Vec3(0, 350, 0),
            72,
            new Color(255, 255, 200, 255)
        );
        titleLabel.name = 'GameTitle';

        // サブタイトル
        if (this.gameSubtitle) {
            const subtitleLabel = builder.createLabel(
                this.gameSubtitle,
                new Vec3(0, 280, 0),
                28,
                new Color(200, 220, 240, 255)
            );
            subtitleLabel.name = 'GameSubtitle';
        }
    }

    /**
     * メニューボタンを作成
     */
    private createMenuButtons(builder: RuntimeUIBuilder): void {
        const buttonPositions = this.calculateButtonPositions();
        let currentY = 100;
        const spacing = 80;

        // 新しいゲーム
        if (this.showNewGameButton) {
            const newGameBtn = builder.createButton(
                '新しいゲーム',
                new Vec3(0, currentY, 0),
                new Size(300, 70)
            );
            this.attachButtonHandler(newGameBtn, this.onNewGame.bind(this));
            currentY -= spacing;
        }

        // 続きから
        if (this.showContinueButton) {
            const continueBtn = builder.createButton(
                '続きから',
                new Vec3(0, currentY, 0),
                new Size(300, 70)
            );
            this.attachButtonHandler(continueBtn, this.onContinue.bind(this));

            // セーブがない場合は無効化
            if (!this.hasSaveData) {
                this.disableButton(continueBtn);
            }

            currentY -= spacing;
        }

        // 設定
        if (this.showSettingsButton) {
            const settingsBtn = builder.createButton(
                '設定',
                new Vec3(0, currentY, 0),
                new Size(300, 70)
            );
            this.attachButtonHandler(settingsBtn, this.onSettings.bind(this));
            currentY -= spacing;
        }

        // クレジット
        if (this.showCreditsButton) {
            const creditsBtn = builder.createButton(
                'クレジット',
                new Vec3(0, currentY, 0),
                new Size(300, 70)
            );
            this.attachButtonHandler(creditsBtn, this.onCredits.bind(this));
            currentY -= spacing;
        }

        // 終了
        if (this.showQuitButton) {
            const quitBtn = builder.createButton(
                '終了',
                new Vec3(0, currentY, 0),
                new Size(300, 70)
            );
            this.attachButtonHandler(quitBtn, this.onQuit.bind(this));
        }
    }

    /**
     * ボタン位置を計算
     */
    private calculateButtonPositions(): number[] {
        const positions: number[] = [];
        let count = 0;

        if (this.showNewGameButton) count++;
        if (this.showContinueButton) count++;
        if (this.showSettingsButton) count++;
        if (this.showCreditsButton) count++;
        if (this.showQuitButton) count++;

        const spacing = 80;
        const startY = (count - 1) * spacing / 2;

        for (let i = 0; i < count; i++) {
            positions.push(startY - i * spacing);
        }

        return positions;
    }

    /**
     * 装飾を作成
     */
    private createDecorations(builder: RuntimeUIBuilder): void {
        // 左上装飾
        const decorLeft = builder.createLabel(
            '🌸',
            new Vec3(-700, 450, 0),
            64,
            new Color(255, 200, 220, 255)
        );

        // 右上装飾
        const decorRight = builder.createLabel(
            '🌸',
            new Vec3(700, 450, 0),
            64,
            new Color(255, 200, 220, 255)
        );

        // 下部装飾
        const decorBottom = builder.createLabel(
            '🍃 神々の庭園へようこそ 🍃',
            new Vec3(0, -400, 0),
            20,
            new Color(180, 200, 180, 255)
        );
    }

    /**
     * プレイヤー統計を表示
     */
    private createPlayerStats(builder: RuntimeUIBuilder): void {
        if (!DataManager.instance) return;

        const playerData = DataManager.instance.playerData;

        if (!playerData) return;

        // 統計パネル
        const statsPanel = builder.createPanel(
            'PlayerStats',
            new Size(350, 200),
            new Color(30, 50, 70, 200)
        );
        statsPanel.setPosition(550, 200, 0);

        const statsBuilder = new RuntimeUIBuilder(statsPanel);

        statsBuilder.createLabel(
            'プレイヤー情報',
            new Vec3(0, 75, 0),
            20,
            new Color(255, 255, 200, 255)
        );

        statsBuilder.createLabel(
            `レベル: ${playerData.level}`,
            new Vec3(0, 40, 0),
            18,
            Color.WHITE
        );

        statsBuilder.createLabel(
            `PP: ${Math.floor(playerData.purificationPoints)}`,
            new Vec3(0, 10, 0),
            16,
            Color.WHITE
        );

        statsBuilder.createLabel(
            `DE: ${Math.floor(playerData.divineEssence)}`,
            new Vec3(0, -20, 0),
            16,
            Color.WHITE
        );

        statsBuilder.createLabel(
            `プレイ時間: ${this.formatPlayTime(playerData.totalPlayTime || 0)}`,
            new Vec3(0, -50, 0),
            14,
            new Color(200, 200, 200, 255)
        );
    }

    /**
     * バージョン情報を表示
     */
    private createVersionInfo(builder: RuntimeUIBuilder): void {
        builder.createLabel(
            this.versionText,
            new Vec3(-850, -500, 0),
            14,
            new Color(150, 150, 150, 255)
        );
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
     * ボタンを無効化
     */
    private disableButton(buttonNode: Node): void {
        const { Button } = require('cc');
        const button = buttonNode.getComponent(Button);

        if (button) {
            button.interactable = false;

            // ラベルの色を変更（グレーアウト）
            const label = buttonNode.getComponentInChildren(require('cc').Label);
            if (label) {
                label.color = new Color(100, 100, 100, 255);
            }
        }
    }

    /**
     * プレイ時間をフォーマット
     */
    private formatPlayTime(seconds: number): string {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);

        if (hours > 0) {
            return `${hours}時間${minutes}分`;
        } else {
            return `${minutes}分`;
        }
    }

    // ===== ボタンハンドラ =====

    /**
     * 新しいゲームを開始
     */
    private onNewGame(): void {
        this.log('▶️ New Game clicked');

        // TODO: 新しいゲーム確認ダイアログ（セーブがある場合）
        if (this.hasSaveData) {
            console.warn('[MainMenu] Save data exists. Show confirmation dialog.');
            // ConfirmDialog.show('既存のセーブデータが上書きされます。よろしいですか？', ...)
        }

        // 新しいゲームを開始
        this.startNewGame();
    }

    /**
     * 続きから
     */
    private onContinue(): void {
        this.log('▶️ Continue clicked');

        if (!this.hasSaveData) {
            console.warn('[MainMenu] No save data to continue from');
            return;
        }

        // セーブデータをロード
        this.loadAndContinue();
    }

    /**
     * 設定
     */
    private onSettings(): void {
        this.log('⚙️ Settings clicked');

        // 設定シーンに遷移
        director.loadScene('Settings');
    }

    /**
     * クレジット
     */
    private onCredits(): void {
        this.log('ℹ️ Credits clicked');

        // クレジットシーンに遷移
        director.loadScene('Credits');
    }

    /**
     * 終了
     */
    private onQuit(): void {
        this.log('🚪 Quit clicked');

        // TODO: 終了確認ダイアログ
        console.log('[MainMenu] Quit game');
        // ConfirmDialog.show('ゲームを終了しますか？', () => {
        //     game.end();
        // });
    }

    /**
     * 新しいゲームを開始
     */
    private startNewGame(): void {
        // プレイヤーデータをリセット
        if (DataManager.instance) {
            DataManager.instance.resetPlayerData();
        }

        // メインゲームシーンに遷移
        this.loadGameScene();
    }

    /**
     * セーブデータをロードして続行
     */
    private loadAndContinue(): void {
        // データマネージャーからロード
        if (DataManager.instance) {
            DataManager.instance.loadGame();
        }

        // メインゲームシーンに遷移
        this.loadGameScene();
    }

    /**
     * ゲームシーンをロード
     */
    private loadGameScene(): void {
        this.log('🎮 Loading main game scene...');

        // メインゲームシーン（Garden）に遷移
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
            console.log(`[MainMenuBootstrap] ${message}`);
        }
    }
}

/**
 * 使い方:
 *
 * 【最速セットアップ（30秒）】
 * 1. 新しいシーン「MainMenu」を作成
 * 2. 空のNodeを作成（名前: "MenuBootstrap"）
 * 3. MainMenuBootstrapコンポーネントをアタッチ
 * 4. Playボタンを押す
 * → 完全なタイトル画面が自動生成されます！
 *
 * 【カスタマイズ】
 * Inspector で以下を調整:
 * - Game Title: ゲームタイトル
 * - Game Subtitle: サブタイトル
 * - Show Version: バージョン表示
 * - Version Text: バージョン番号
 * - Show XXX Button: 各ボタンの表示/非表示
 * - Show Decorations: 装飾の表示
 * - Show Player Stats: プレイヤー統計の表示
 *
 * 【機能】
 * - ✅ GameManager自動初期化
 * - ✅ セーブデータ自動確認
 * - ✅ タイトル画面自動構築
 * - ✅ ナビゲーションボタン
 * - ✅ プレイヤー統計表示（セーブがある場合）
 * - ✅ バージョン情報表示
 * - ✅ 装飾要素
 * - ✅ ボタンの有効/無効制御
 *
 * 【シーン遷移】
 * シーン遷移を有効にするには、以下の箇所を実装:
 * - onNewGame(): director.loadScene('MainGame')
 * - onSettings(): director.loadScene('Settings')
 * - onCredits(): director.loadScene('Credits')
 */
