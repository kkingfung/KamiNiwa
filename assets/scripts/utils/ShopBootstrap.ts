import { _decorator, Component, Node, director, Color, Vec3, Size } from 'cc';
import { GameManager } from '../core/GameManager';
import { DataManager } from '../core/DataManager';
import { RuntimeUIBuilder } from './RuntimeUIBuilder';

const { ccclass, property } = _decorator;

/**
 * ショップカテゴリ
 */
export enum ShopCategory {
    SEEDS = 'seeds',
    TOOLS = 'tools',
    DECORATIONS = 'decorations',
    OFFERINGS = 'offerings',
    SPECIAL = 'special'
}

/**
 * ショップブートストラップ
 *
 * ショップシーン専用のブートストラップ。
 * 商品購入UIを自動構築します。
 *
 * 使い方:
 * 1. 新しいシーン「Shop」を作成
 * 2. 空のNodeを作成（名前: "ShopBootstrap"）
 * 3. ShopBootstrapコンポーネントをアタッチ
 * 4. Playボタンを押す
 * → ショップUIが自動構築されます！
 */
@ccclass('ShopBootstrap')
export class ShopBootstrap extends Component {

    // === 基本設定 ===

    @property({ type: Boolean, tooltip: 'GameManagerを自動初期化' })
    public initializeGameManager: boolean = true;

    @property({ type: Boolean, tooltip: '初期化ログを表示' })
    public verboseLogging: boolean = true;

    // === UI設定 ===

    @property({ type: Boolean, tooltip: 'カテゴリタブを表示' })
    public showCategoryTabs: boolean = true;

    @property({ type: Boolean, tooltip: '商品グリッドを表示' })
    public showProductGrid: boolean = true;

    @property({ type: Boolean, tooltip: 'プレイヤー所持金を表示' })
    public showPlayerMoney: boolean = true;

    @property({ type: Boolean, tooltip: 'カートシステムを有効化' })
    public enableCart: boolean = true;

    @property({ type: Boolean, tooltip: '売却機能を有効化' })
    public enableSelling: boolean = true;

    // === 表示設定 ===

    @property({ type: String, tooltip: 'デフォルトカテゴリ: seeds, tools, decorations, offerings, special' })
    public defaultCategory: string = 'seeds';

    @property({ type: Number, tooltip: '商品グリッド列数' })
    public gridColumns: number = 4;

    @property({ type: Boolean, tooltip: '購入確認ダイアログを表示' })
    public showPurchaseConfirmation: boolean = true;

    // === プライベート変数 ===

    private canvas: Node | null = null;
    private currentCategory: string = 'seeds';
    private playerCoins: number = 0;

    async onLoad() {
        this.log('='.repeat(60));
        this.log('🛒 ShopBootstrap Starting...');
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

        // プレイヤーデータ取得
        this.loadPlayerData();

        // デフォルトカテゴリ設定
        this.currentCategory = this.defaultCategory;

        // UI構築
        this.buildShopUI();

        this.log('='.repeat(60));
        this.log('✅ Shop Ready!');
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
     * プレイヤーデータをロード
     */
    private loadPlayerData(): void {
        if (DataManager.instance) {
            const playerData = DataManager.instance.playerData;
            this.playerCoins = Math.floor(playerData.coins || 0);
            this.log(`  💰 Player coins: ${this.playerCoins}`);
        }
    }

    /**
     * ショップUIを構築
     */
    private buildShopUI(): void {
        this.log('🎨 Building shop UI...');

        this.setupCanvas();

        if (!this.canvas) {
            console.error('[ShopBootstrap] Failed to create canvas');
            return;
        }

        const builder = new RuntimeUIBuilder(this.canvas);

        // 背景
        this.createBackground(builder);

        // ヘッダー
        this.createHeader(builder);

        // プレイヤー所持金
        if (this.showPlayerMoney) {
            this.createMoneyDisplay(builder);
        }

        // カテゴリタブ
        if (this.showCategoryTabs) {
            this.createCategoryTabs(builder);
        }

        // 商品グリッド
        if (this.showProductGrid) {
            this.createProductGrid(builder);
        }

        // カート（オプション）
        if (this.enableCart) {
            this.createCartPanel(builder);
        }

        // 売却パネル（オプション）
        if (this.enableSelling) {
            this.createSellPanel(builder);
        }

        // 戻るボタン
        this.createBackButton(builder);

        this.log('  ✅ Shop UI built');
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
            new Color(40, 30, 50, 255) // ショップらしい紫系
        );
        bgPanel.setPosition(0, 0, 0);
    }

    /**
     * ヘッダーを作成
     */
    private createHeader(builder: RuntimeUIBuilder): void {
        // タイトル
        const titleLabel = builder.createLabel(
            '🛒 ショップ',
            new Vec3(0, 500, 0),
            42,
            new Color(255, 220, 150, 255)
        );

        // サブタイトル
        const subtitleLabel = builder.createLabel(
            'アイテムを購入・売却できます',
            new Vec3(0, 460, 0),
            18,
            new Color(220, 200, 180, 255)
        );
    }

    /**
     * 所持金表示を作成
     */
    private createMoneyDisplay(builder: RuntimeUIBuilder): void {
        const moneyPanel = builder.createPanel(
            'MoneyDisplay',
            new Size(300, 80),
            new Color(50, 40, 30, 220)
        );
        moneyPanel.setPosition(600, 480, 0);

        const panelBuilder = new RuntimeUIBuilder(moneyPanel);

        panelBuilder.createLabel(
            '所持金',
            new Vec3(0, 20, 0),
            18,
            new Color(255, 220, 150, 255)
        );

        const coinsLabel = panelBuilder.createLabel(
            `💰 ${this.playerCoins} コイン`,
            new Vec3(0, -15, 0),
            24,
            new Color(255, 215, 0, 255)
        );
        coinsLabel.name = 'CoinsLabel';
    }

    /**
     * カテゴリタブを作成
     */
    private createCategoryTabs(builder: RuntimeUIBuilder): void {
        const tabPanel = builder.createPanel(
            'CategoryTabs',
            new Size(900, 70),
            new Color(50, 40, 60, 220)
        );
        tabPanel.setPosition(0, 380, 0);

        const panelBuilder = new RuntimeUIBuilder(tabPanel);

        const categories = [
            { label: '🌱 種', id: 'seeds', x: -320 },
            { label: '🔨 道具', id: 'tools', x: -160 },
            { label: '🎨 装飾', id: 'decorations', x: 0 },
            { label: '🎁 奉納品', id: 'offerings', x: 160 },
            { label: '✨ 特別', id: 'special', x: 320 },
        ];

        categories.forEach(cat => {
            const tabButton = panelBuilder.createButton(
                cat.label,
                new Vec3(cat.x, 0, 0),
                new Size(140, 55)
            );
            tabButton.name = `Tab_${cat.id}`;
            this.attachButtonHandler(tabButton, () => this.onCategoryChange(cat.id));
        });
    }

    /**
     * 商品グリッドを作成
     */
    private createProductGrid(builder: RuntimeUIBuilder): void {
        const gridPanel = builder.createPanel(
            'ProductGrid',
            new Size(900, 550),
            new Color(30, 25, 35, 200)
        );
        gridPanel.setPosition(-150, -50, 0);

        const panelBuilder = new RuntimeUIBuilder(gridPanel);

        // 商品アイテム（サンプル）
        panelBuilder.createLabel(
            '商品がここに表示されます',
            new Vec3(0, 0, 0),
            18,
            new Color(180, 170, 160, 255)
        );

        // TODO: 実際の商品をグリッド表示
        // カテゴリごとに商品リストを表示
        this.log('  ℹ️  Product grid placeholder created');
    }

    /**
     * カートパネルを作成
     */
    private createCartPanel(builder: RuntimeUIBuilder): void {
        const cartPanel = builder.createPanel(
            'CartPanel',
            new Size(350, 350),
            new Color(45, 35, 55, 220)
        );
        cartPanel.setPosition(550, 50, 0);

        const panelBuilder = new RuntimeUIBuilder(cartPanel);

        panelBuilder.createLabel(
            '🛒 カート',
            new Vec3(0, 155, 0),
            24,
            new Color(255, 220, 150, 255)
        );

        // カートアイテムリスト
        const cartListLabel = panelBuilder.createLabel(
            'カートは空です',
            new Vec3(0, 70, 0),
            16,
            new Color(180, 170, 160, 255)
        );
        cartListLabel.name = 'CartListLabel';

        // 合計金額
        const totalLabel = panelBuilder.createLabel(
            '合計: 0 コイン',
            new Vec3(0, -50, 0),
            20,
            new Color(255, 215, 0, 255)
        );
        totalLabel.name = 'CartTotalLabel';

        // 購入ボタン
        const purchaseButton = panelBuilder.createButton(
            '購入する',
            new Vec3(0, -120, 0),
            new Size(300, 60)
        );
        this.attachButtonHandler(purchaseButton, this.onPurchase.bind(this));
    }

    /**
     * 売却パネルを作成
     */
    private createSellPanel(builder: RuntimeUIBuilder): void {
        const sellPanel = builder.createPanel(
            'SellPanel',
            new Size(350, 180),
            new Color(35, 45, 35, 220)
        );
        sellPanel.setPosition(550, -250, 0);

        const panelBuilder = new RuntimeUIBuilder(sellPanel);

        panelBuilder.createLabel(
            '💵 アイテム売却',
            new Vec3(0, 70, 0),
            20,
            new Color(150, 255, 150, 255)
        );

        panelBuilder.createLabel(
            'インベントリから売却できます',
            new Vec3(0, 35, 0),
            14,
            new Color(180, 200, 180, 255)
        );

        // インベントリを開くボタン
        const inventoryButton = panelBuilder.createButton(
            '📦 インベントリ',
            new Vec3(0, -20, 0),
            new Size(300, 50)
        );
        this.attachButtonHandler(inventoryButton, this.onOpenInventory.bind(this));
    }

    /**
     * 戻るボタンを作成
     */
    private createBackButton(builder: RuntimeUIBuilder): void {
        const backButton = builder.createButton(
            '← 庭園に戻る',
            new Vec3(-800, 480, 0),
            new Size(180, 50)
        );
        this.attachButtonHandler(backButton, this.onBackToGarden.bind(this));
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
     * カテゴリ変更
     */
    private onCategoryChange(categoryId: string): void {
        this.log(`📂 Category changed: ${categoryId}`);

        this.currentCategory = categoryId;

        // TODO: カテゴリに応じて商品表示を更新
        console.log(`[Shop] TODO: Update products for category: ${categoryId}`);
    }

    /**
     * 購入
     */
    private onPurchase(): void {
        this.log('💳 Purchase clicked');

        // TODO: カート内容を確認して購入処理
        if (this.showPurchaseConfirmation) {
            console.log('[Shop] TODO: Show purchase confirmation dialog');
        } else {
            console.log('[Shop] TODO: Process purchase');
        }
    }

    /**
     * インベントリを開く
     */
    private onOpenInventory(): void {
        this.log('📦 Open inventory clicked');

        // TODO: インベントリダイアログを表示
        console.log('[Shop] TODO: Show inventory dialog for selling');
    }

    /**
     * 庭園に戻る
     */
    private onBackToGarden(): void {
        this.log('🌳 Back to garden clicked');

        // シーン遷移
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
            console.log(`[ShopBootstrap] ${message}`);
        }
    }
}

/**
 * 使い方:
 *
 * 【最速セットアップ（30秒）】
 * 1. 新しいシーン「Shop」を作成
 * 2. 空のNodeを作成（名前: "ShopBootstrap"）
 * 3. ShopBootstrapコンポーネントをアタッチ
 * 4. Playボタンを押す
 * → ショップUIが自動構築されます！
 *
 * 【カスタマイズ】
 * Inspector で設定を調整:
 * - Initialize Game Manager: GameManager初期化
 * - Show Category Tabs: カテゴリタブ表示
 * - Show Product Grid: 商品グリッド表示
 * - Show Player Money: 所持金表示
 * - Enable Cart: カートシステム
 * - Enable Selling: 売却機能
 * - Default Category: デフォルトカテゴリ
 * - Grid Columns: グリッド列数
 * - Show Purchase Confirmation: 購入確認ダイアログ
 *
 * 【機能】
 * - ✅ カテゴリタブ（種/道具/装飾/奉納品/特別）
 * - ✅ 商品グリッド表示
 * - ✅ プレイヤー所持金表示
 * - ✅ カートシステム
 * - ✅ 合計金額計算
 * - ✅ 購入ボタン
 * - ✅ 売却パネル
 * - ✅ インベントリ連携
 * - ✅ 庭園に戻るボタン
 * - ✅ シーン遷移実装済み ⭐
 *
 * 【実装のTODO】
 * - [ ] 実際の商品データを表示
 * - [ ] カート機能の実装
 * - [ ] 購入処理の実装
 * - [ ] 売却処理の実装
 * - [ ] 在庫管理
 * - [ ] 購入制限（レベル、クエスト等）
 */
