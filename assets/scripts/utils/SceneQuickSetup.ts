import { _decorator, Component, Node, Canvas, director } from 'cc';
import { RuntimeUIBuilder } from './RuntimeUIBuilder';
import { SimpleHUD } from '../ui/SimpleHUD';
import { GameManager } from '../core/GameManager';
import { AutoReferenceConnector } from './AutoReferenceConnector';

const { ccclass, property } = _decorator;

/**
 * シーンクイックセットアップ
 *
 * 1つのコンポーネントで基本的なゲームシーンを自動セットアップします。
 *
 * 使い方:
 * 1. 空のシーンを作成
 * 2. 空のNodeを作成
 * 3. このコンポーネントをアタッチ
 * 4. Inspectorでセットアップタイプを選択
 * 5. シーンを実行すると自動的にUIが構築されます
 *
 * セットアップタイプ:
 * - Main Game: メインゲーム画面 (HUD + ゲームエリア)
 * - Menu: メニュー画面 (タイトル + ボタン)
 * - Debug: デバッグツール画面
 */
@ccclass('SceneQuickSetup')
export class SceneQuickSetup extends Component {

    @property({
        type: String,
        tooltip: 'セットアップタイプ: MainGame, Menu, Debug, Full'
    })
    public setupType: string = 'MainGame';

    @property({ type: Boolean, tooltip: 'HUDを作成する' })
    public createHUD: boolean = true;

    @property({ type: Boolean, tooltip: 'デバッグパネルを作成する' })
    public createDebugPanel: boolean = false;

    @property({ type: Boolean, tooltip: 'テストボタンを作成する' })
    public createTestButtons: boolean = true;

    @property({ type: Boolean, tooltip: 'GameManagerを自動初期化' })
    public autoInitGameManager: boolean = true;

    private canvas: Node | null = null;

    onLoad() {
        console.log(`[SceneQuickSetup] Starting quick setup: ${this.setupType}`);

        // Canvas取得または作成
        this.setupCanvas();

        // GameManager初期化
        if (this.autoInitGameManager) {
            this.initializeGameManager();
        }

        // セットアップタイプに応じて構築
        switch (this.setupType.toLowerCase()) {
            case 'maingame':
                this.setupMainGame();
                break;
            case 'menu':
                this.setupMenu();
                break;
            case 'debug':
                this.setupDebug();
                break;
            case 'full':
                this.setupFull();
                break;
            default:
                console.warn(`[SceneQuickSetup] Unknown setup type: ${this.setupType}`);
                this.setupMainGame(); // デフォルト
        }

        console.log(`[SceneQuickSetup] Setup complete!`);
    }

    /**
     * Canvasをセットアップ
     */
    private setupCanvas(): void {
        // 既存のCanvasを検索
        this.canvas = director.getScene()!.getChildByName('Canvas');

        if (!this.canvas) {
            // Canvasが存在しない場合は作成
            this.canvas = RuntimeUIBuilder.createCanvas('Canvas');
            director.getScene()!.addChild(this.canvas);
            console.log('[SceneQuickSetup] Canvas created');
        } else {
            console.log('[SceneQuickSetup] Using existing Canvas');
        }
    }

    /**
     * GameManagerを初期化
     */
    private initializeGameManager(): void {
        if (!GameManager.instance) {
            const gmNode = new Node('GameManager');
            const gm = gmNode.addComponent(GameManager);
            director.addPersistRootNode(gmNode);
            console.log('[SceneQuickSetup] GameManager initialized');
        } else {
            console.log('[SceneQuickSetup] GameManager already exists');
        }
    }

    /**
     * メインゲーム画面をセットアップ
     */
    private setupMainGame(): void {
        if (!this.canvas) return;

        const builder = new RuntimeUIBuilder(this.canvas);

        // HUDを作成
        if (this.createHUD) {
            const hudContainer = new Node('HUD');
            hudContainer.setParent(this.canvas);

            const hudBuilder = new RuntimeUIBuilder(hudContainer);
            const hud = hudBuilder.createSimpleHUD();

            // SimpleHUDコンポーネントをアタッチ
            const simpleHUD = hudContainer.addComponent(SimpleHUD);

            // 自動接続
            AutoReferenceConnector.connect(simpleHUD, hudContainer);

            console.log('[SceneQuickSetup] HUD created with SimpleHUD component');
        }

        // テストボタンを作成
        if (this.createTestButtons) {
            this.createResourceTestButtons(builder);
        }

        // デバッグパネル
        if (this.createDebugPanel) {
            builder.createDebugPanel();
        }
    }

    /**
     * メニュー画面をセットアップ
     */
    private setupMenu(): void {
        if (!this.canvas) return;

        const builder = new RuntimeUIBuilder(this.canvas);

        // タイトル
        builder.createLabel('Kusunoki Garden', new Node().position.set(0, 400, 0), 48);

        // メニューボタン
        const buttons = [
            builder.createButton('New Game', new Node().position.set(0, 150, 0)),
            builder.createButton('Continue', new Node().position.set(0, 70, 0)),
            builder.createButton('Settings', new Node().position.set(0, -10, 0)),
            builder.createButton('Quit', new Node().position.set(0, -90, 0))
        ];

        console.log('[SceneQuickSetup] Menu created');
    }

    /**
     * デバッグ画面をセットアップ
     */
    private setupDebug(): void {
        if (!this.canvas) return;

        const builder = new RuntimeUIBuilder(this.canvas);

        // デバッグパネル（中央）
        const debugPanel = builder.createDebugPanel();
        debugPanel.setPosition(0, 0, 0);

        // システムモニター用のラベル群
        builder.createLabel('FPS: 60', new Node().position.set(-600, 500, 0), 20);
        builder.createLabel('Memory: 50MB', new Node().position.set(-600, 460, 0), 18);
        builder.createLabel('Systems: All OK', new Node().position.set(-600, 420, 0), 18);

        console.log('[SceneQuickSetup] Debug setup created');
    }

    /**
     * フルセットアップ（全部入り）
     */
    private setupFull(): void {
        if (!this.canvas) return;

        const builder = new RuntimeUIBuilder(this.canvas);

        // HUD
        if (this.createHUD) {
            const hudContainer = new Node('HUD');
            hudContainer.setParent(this.canvas);

            const hudBuilder = new RuntimeUIBuilder(hudContainer);
            hudBuilder.createSimpleHUD();

            hudContainer.addComponent(SimpleHUD);
        }

        // デバッグパネル
        builder.createDebugPanel();

        // テストボタン
        this.createResourceTestButtons(builder);

        // 通知テンプレート
        builder.createNotificationTemplate();

        // プログレスバー（サンプル）
        builder.createProgressBar('Crafting', new Node().position.set(0, -400, 0));

        console.log('[SceneQuickSetup] Full setup created');
    }

    /**
     * リソーステストボタンを作成
     */
    private createResourceTestButtons(builder: RuntimeUIBuilder): void {
        const buttonPanel = builder.createPanel('TestButtons', new Node().position.set(-600, -300, 0));
        buttonPanel.setPosition(-600, -300, 0);

        const panelBuilder = new RuntimeUIBuilder(buttonPanel);

        const buttons = [
            panelBuilder.createButton('+100 PP', new Node().position.set(0, 80, 0)),
            panelBuilder.createButton('+10 DE', new Node().position.set(0, 10, 0)),
            panelBuilder.createButton('Spawn God', new Node().position.set(0, -60, 0))
        ];

        // ボタンにイベントを追加
        this.attachTestButtonEvents(buttons);

        console.log('[SceneQuickSetup] Test buttons created');
    }

    /**
     * テストボタンにイベントをアタッチ
     */
    private attachTestButtonEvents(buttons: Node[]): void {
        if (buttons.length < 3) return;

        const { Button } = require('cc');

        // +100 PP
        const ppButton = buttons[0].getComponent(Button);
        if (ppButton) {
            ppButton.node.on(Button.EventType.CLICK, () => {
                if (GameManager.instance) {
                    const playerData = require('../core/DataManager').DataManager.instance.playerData;
                    playerData.purificationPoints += 100;
                    console.log('[Test] PP +100');
                }
            }, this);
        }

        // +10 DE
        const deButton = buttons[1].getComponent(Button);
        if (deButton) {
            deButton.node.on(Button.EventType.CLICK, () => {
                if (GameManager.instance) {
                    const playerData = require('../core/DataManager').DataManager.instance.playerData;
                    playerData.divineEssence += 10;
                    console.log('[Test] DE +10');
                }
            }, this);
        }

        // Spawn God
        const godButton = buttons[2].getComponent(Button);
        if (godButton) {
            godButton.node.on(Button.EventType.CLICK, () => {
                if (GameManager.instance && GameManager.instance.godCollectionSystem) {
                    GameManager.instance.godCollectionSystem.spawnGod('mizuki');
                    console.log('[Test] Spawned god: Mizuki');
                }
            }, this);
        }
    }
}

/**
 * 使い方:
 *
 * 【最速セットアップ（1分）】
 * 1. Cocos Creatorで新しいシーンを作成
 * 2. 空のNodeを作成 (名前は何でもOK、例: "QuickSetup")
 * 3. SceneQuickSetupコンポーネントをアタッチ
 * 4. Setup Type = "MainGame" を選択
 * 5. Playボタンを押す
 * → HUD、テストボタン、全システムが自動的にセットアップされます！
 *
 * 【カスタムセットアップ】
 * Inspector で以下を調整:
 * - Setup Type: MainGame / Menu / Debug / Full
 * - Create HUD: HUDを作成するか
 * - Create Debug Panel: デバッグパネルを作成するか
 * - Create Test Buttons: テストボタンを作成するか
 * - Auto Init Game Manager: GameManagerを自動初期化するか
 */
