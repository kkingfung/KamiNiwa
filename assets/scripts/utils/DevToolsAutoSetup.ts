import { _decorator, Component, Node, director, Size, Vec3 } from 'cc';
import { RuntimeUIBuilder } from './RuntimeUIBuilder';
import { AutoReferenceConnector } from './AutoReferenceConnector';
import { DebugConsole } from './DebugConsole';
import { CheatMenu } from './CheatMenu';
import { SystemMonitor } from './SystemMonitor';

const { ccclass, property } = _decorator;

/**
 * 開発ツール自動セットアップ
 *
 * DebugConsole、CheatMenu、SystemMonitorを自動的に作成・設定します。
 * エディタで手動でUIを作成する必要はありません。
 *
 * 使い方:
 * 1. シーンに空のNodeを作成
 * 2. DevToolsAutoSetupコンポーネントをアタッチ
 * 3. Inspectorで有効にするツールを選択
 * 4. Playボタンを押すと自動的にツールが構築されます
 */
@ccclass('DevToolsAutoSetup')
export class DevToolsAutoSetup extends Component {

    @property({ type: Boolean, tooltip: 'DebugConsoleを作成' })
    public createDebugConsole: boolean = true;

    @property({ type: Boolean, tooltip: 'CheatMenuを作成' })
    public createCheatMenu: boolean = true;

    @property({ type: Boolean, tooltip: 'SystemMonitorを作成' })
    public createSystemMonitor: boolean = true;

    @property({ type: Boolean, tooltip: '初期状態で非表示にする' })
    public startHidden: boolean = true;

    @property({ type: String, tooltip: '切り替えキー (例: F1, F12)' })
    public toggleKey: string = 'F12';

    private canvas: Node | null = null;
    private devToolsContainer: Node | null = null;

    onLoad() {
        console.log('[DevToolsAutoSetup] Setting up development tools...');

        this.setupCanvas();
        this.createDevToolsContainer();

        if (this.createDebugConsole) {
            this.setupDebugConsole();
        }

        if (this.createCheatMenu) {
            this.setupCheatMenu();
        }

        if (this.createSystemMonitor) {
            this.setupSystemMonitor();
        }

        console.log('[DevToolsAutoSetup] All development tools ready!');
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
     * 開発ツールコンテナを作成
     */
    private createDevToolsContainer(): void {
        this.devToolsContainer = new Node('DevTools');
        this.devToolsContainer.setParent(this.canvas);

        if (this.startHidden) {
            this.devToolsContainer.active = false;
        }

        console.log('[DevToolsAutoSetup] DevTools container created');
    }

    /**
     * DebugConsoleをセットアップ
     */
    private setupDebugConsole(): void {
        if (!this.devToolsContainer) return;

        const builder = new RuntimeUIBuilder(this.devToolsContainer);

        // コンソールパネル
        const consolePanel = builder.createPanel(
            'Console',
            new Size(800, 400),
        );
        consolePanel.setPosition(-300, 0, 0);

        // タイトル
        const panelBuilder = new RuntimeUIBuilder(consolePanel);
        panelBuilder.createLabel('Debug Console', new Vec3(0, 170, 0), 24);

        // ログ表示エリア（簡易版）
        const logLabel = panelBuilder.createLabel(
            '[Console] Ready\nType "help" for commands',
            new Vec3(0, 50, 0),
            16
        );
        logLabel.name = 'LogLabel';

        // コマンド入力（仮）
        const commandInput = panelBuilder.createLabel(
            '> ',
            new Vec3(0, -120, 0),
            18
        );
        commandInput.name = 'CommandInput';

        // 実行ボタン
        const executeButton = panelBuilder.createButton('Execute', new Vec3(-80, -170, 0));
        executeButton.name = 'ExecuteButton';

        // クリアボタン
        const clearButton = panelBuilder.createButton('Clear', new Vec3(80, -170, 0));
        clearButton.name = 'ClearButton';

        // DebugConsoleコンポーネントをアタッチ
        const debugConsole = consolePanel.addComponent(DebugConsole);

        // 参照を自動接続
        AutoReferenceConnector.connect(debugConsole, consolePanel);

        console.log('[DevToolsAutoSetup] DebugConsole created');
    }

    /**
     * CheatMenuをセットアップ
     */
    private setupCheatMenu(): void {
        if (!this.devToolsContainer) return;

        const builder = new RuntimeUIBuilder(this.devToolsContainer);

        // メニューパネル
        const menuPanel = builder.createPanel(
            'CheatMenu',
            new Size(300, 600),
        );
        menuPanel.setPosition(450, 0, 0);

        const panelBuilder = new RuntimeUIBuilder(menuPanel);

        // タイトル
        panelBuilder.createLabel('Cheat Menu', new Vec3(0, 270, 0), 24);

        // リソースセクション
        panelBuilder.createLabel('Resources', new Vec3(0, 220, 0), 18);
        const add100PPButton = panelBuilder.createButton('+100 PP', new Vec3(0, 180, 0), new Size(240, 40));
        add100PPButton.name = 'Add100PPButton';

        const add1000PPButton = panelBuilder.createButton('+1000 PP', new Vec3(0, 130, 0), new Size(240, 40));
        add1000PPButton.name = 'Add1000PPButton';

        const add10DEButton = panelBuilder.createButton('+10 DE', new Vec3(0, 80, 0), new Size(240, 40));
        add10DEButton.name = 'Add10DEButton';

        const add500CoinsButton = panelBuilder.createButton('+500 Coins', new Vec3(0, 30, 0), new Size(240, 40));
        add500CoinsButton.name = 'Add500CoinsButton';

        // 時間セクション
        panelBuilder.createLabel('Time', new Vec3(0, -20, 0), 18);
        const skip1HourButton = panelBuilder.createButton('Skip 1 Hour', new Vec3(0, -60, 0), new Size(240, 40));
        skip1HourButton.name = 'Skip1HourButton';

        const skip1DayButton = panelBuilder.createButton('Skip 1 Day', new Vec3(0, -110, 0), new Size(240, 40));
        skip1DayButton.name = 'Skip1DayButton';

        // 神セクション
        panelBuilder.createLabel('Gods', new Vec3(0, -160, 0), 18);
        const spawnGodButton = panelBuilder.createButton('Spawn God', new Vec3(0, -200, 0), new Size(240, 40));
        spawnGodButton.name = 'SpawnRandomGodButton';

        // CheatMenuコンポーネントをアタッチ
        const cheatMenu = menuPanel.addComponent(CheatMenu);

        // 参照を自動接続
        AutoReferenceConnector.connect(cheatMenu, menuPanel);

        console.log('[DevToolsAutoSetup] CheatMenu created');
    }

    /**
     * SystemMonitorをセットアップ
     */
    private setupSystemMonitor(): void {
        if (!this.canvas) return;

        const builder = new RuntimeUIBuilder(this.canvas);

        // モニターコンテナ（常に表示、左上）
        const monitorContainer = new Node('SystemMonitor');
        monitorContainer.setParent(this.canvas);
        monitorContainer.setPosition(-800, 450, 0);

        const containerBuilder = new RuntimeUIBuilder(monitorContainer);

        // FPSラベル
        const fpsLabel = containerBuilder.createLabel('FPS: 60', new Vec3(0, 0, 0), 20);
        fpsLabel.name = 'FpsLabel';

        // メモリラベル
        const memoryLabel = containerBuilder.createLabel('Memory: 50MB', new Vec3(0, -30, 0), 16);
        memoryLabel.name = 'MemoryLabel';

        // システムステータスラベル
        const statusLabel = containerBuilder.createLabel('Systems: OK', new Vec3(0, -60, 0), 14);
        statusLabel.name = 'SystemStatusLabel';

        // SystemMonitorコンポーネントをアタッチ
        const systemMonitor = monitorContainer.addComponent(SystemMonitor);

        // 参照を自動接続
        AutoReferenceConnector.connect(systemMonitor, monitorContainer);

        console.log('[DevToolsAutoSetup] SystemMonitor created');
    }

    /**
     * 開発ツールの表示/非表示を切り替え
     */
    public toggleDevTools(): void {
        if (this.devToolsContainer) {
            this.devToolsContainer.active = !this.devToolsContainer.active;
            console.log(`[DevToolsAutoSetup] DevTools ${this.devToolsContainer.active ? 'shown' : 'hidden'}`);
        }
    }

    /**
     * キーボード入力（簡易実装）
     */
    update(dt: number) {
        // TODO: キーボード入力の実装
        // Cocos Creator 3.x では Input.on() を使用
        // ここでは簡略化のため省略
    }
}

/**
 * 使い方:
 *
 * 【超簡単セットアップ（30秒）】
 * 1. シーンに空のNodeを作成
 * 2. DevToolsAutoSetupコンポーネントをアタッチ
 * 3. Playボタンを押す
 * → DebugConsole、CheatMenu、SystemMonitorが自動的に作成されます！
 *
 * 【カスタマイズ】
 * Inspector で以下を調整:
 * - Create Debug Console: DebugConsoleを作成するか
 * - Create Cheat Menu: CheatMenuを作成するか
 * - Create System Monitor: SystemMonitorを作成するか
 * - Start Hidden: 初期状態で非表示にするか
 * - Toggle Key: 切り替えキー（F12など）
 *
 * 【組み合わせ使用】
 * SceneQuickSetup と DevToolsAutoSetup を両方使うと、
 * 完全なゲーム画面 + 開発ツールが自動的にセットアップされます！
 *
 * 例:
 * Node1: SceneQuickSetup (setupType = "MainGame")
 * Node2: DevToolsAutoSetup (全ツール有効)
 * → 完全なテスト環境が1分で完成！
 */
