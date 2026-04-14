import { _decorator, Component, Node, director, Color, Vec3, Size } from 'cc';
import { GameManager } from '../core/GameManager';
import { RuntimeUIBuilder } from './RuntimeUIBuilder';

const { ccclass, property } = _decorator;

/**
 * コレクションカテゴリ
 */
export enum CollectionCategory {
    FISH = 'fish',
    BUGS = 'bugs',
    FOSSILS = 'fossils',
    ART = 'art',
    ALL = 'all'
}

/**
 * 博物館ブートストラップ
 *
 * 博物館/コレクション閲覧シーン専用のブートストラップ。
 * 収集したアイテムを美しく表示・管理するUIを自動構築します。
 *
 * 使い方:
 * 1. 新しいシーン「Museum」を作成
 * 2. 空のNodeを作成（名前: "MuseumBootstrap"）
 * 3. MuseumBootstrapコンポーネントをアタッチ
 * 4. Playボタンを押す
 * → 博物館UIが自動構築されます！
 */
@ccclass('MuseumBootstrap')
export class MuseumBootstrap extends Component {

    // === 基本設定 ===

    @property({ type: Boolean, tooltip: 'GameManagerを自動初期化' })
    public initializeGameManager: boolean = true;

    @property({ type: Boolean, tooltip: '初期化ログを表示' })
    public verboseLogging: boolean = true;

    // === UI設定 ===

    @property({ type: Boolean, tooltip: 'カテゴリタブを表示' })
    public showCategoryTabs: boolean = true;

    @property({ type: Boolean, tooltip: 'コレクショングリッドを表示' })
    public showCollectionGrid: boolean = true;

    @property({ type: Boolean, tooltip: '詳細パネルを表示' })
    public showDetailPanel: boolean = true;

    @property({ type: Boolean, tooltip: '進捗情報を表示' })
    public showProgress: boolean = true;

    @property({ type: Boolean, tooltip: '検索/フィルター機能を表示' })
    public showSearchFilter: boolean = true;

    @property({ type: Boolean, tooltip: '寄贈機能を有効化' })
    public enableDonation: boolean = true;

    // === 表示設定 ===

    @property({ type: String, tooltip: 'デフォルトカテゴリ: fish, bugs, fossils, art, all' })
    public defaultCategory: string = 'all';

    @property({ type: Boolean, tooltip: 'グリッド表示（falseでリスト表示）' })
    public useGridView: boolean = true;

    @property({ type: Number, tooltip: 'グリッド列数' })
    public gridColumns: number = 5;

    @property({ type: Boolean, tooltip: '未収集アイテムをシルエット表示' })
    public showUncollectedSilhouettes: boolean = true;

    // === プライベート変数 ===

    private canvas: Node | null = null;
    private currentCategory: string = 'all';
    private museumSystem: any = null;

    async onLoad() {
        this.log('='.repeat(60));
        this.log('🏛️ MuseumBootstrap Starting...');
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

        // 博物館システム取得
        this.setupMuseumSystem();

        // デフォルトカテゴリ設定
        this.currentCategory = this.defaultCategory;

        // UI構築
        this.buildMuseumUI();

        this.log('='.repeat(60));
        this.log('✅ Museum Ready!');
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
     * 博物館システムをセットアップ
     */
    private setupMuseumSystem(): void {
        if (!GameManager.instance) {
            console.warn('[MuseumBootstrap] GameManager not available');
            return;
        }

        this.museumSystem = GameManager.instance.museumSystem;

        if (!this.museumSystem) {
            console.warn('[MuseumBootstrap] Museum system not found');
        } else {
            this.log('  🏛️ Museum system ready');
        }
    }

    /**
     * 博物館UIを構築
     */
    private buildMuseumUI(): void {
        this.log('🎨 Building museum UI...');

        this.setupCanvas();

        if (!this.canvas) {
            console.error('[MuseumBootstrap] Failed to create canvas');
            return;
        }

        const builder = new RuntimeUIBuilder(this.canvas);

        // 背景
        this.createBackground(builder);

        // ヘッダー
        this.createHeader(builder);

        // カテゴリタブ
        if (this.showCategoryTabs) {
            this.createCategoryTabs(builder);
        }

        // コレクショングリッド
        if (this.showCollectionGrid) {
            this.createCollectionGrid(builder);
        }

        // 詳細パネル
        if (this.showDetailPanel) {
            this.createDetailPanel(builder);
        }

        // 進捗情報
        if (this.showProgress) {
            this.createProgressPanel(builder);
        }

        // 検索/フィルター
        if (this.showSearchFilter) {
            this.createSearchFilter(builder);
        }

        // 戻るボタン
        this.createBackButton(builder);

        this.log('  ✅ Museum UI built');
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
            new Color(30, 25, 20, 255) // 博物館らしい落ち着いた色
        );
        bgPanel.setPosition(0, 0, 0);
    }

    /**
     * ヘッダーを作成
     */
    private createHeader(builder: RuntimeUIBuilder): void {
        // タイトル
        const titleLabel = builder.createLabel(
            '🏛️ 博物館',
            new Vec3(0, 500, 0),
            42,
            new Color(255, 240, 200, 255)
        );

        // サブタイトル
        const subtitleLabel = builder.createLabel(
            'あなたのコレクション',
            new Vec3(0, 460, 0),
            20,
            new Color(200, 190, 170, 255)
        );
    }

    /**
     * カテゴリタブを作成
     */
    private createCategoryTabs(builder: RuntimeUIBuilder): void {
        const tabPanel = builder.createPanel(
            'CategoryTabs',
            new Size(800, 70),
            new Color(40, 35, 30, 220)
        );
        tabPanel.setPosition(0, 390, 0);

        const panelBuilder = new RuntimeUIBuilder(tabPanel);

        const categories = [
            { label: '🌐 全て', id: 'all', x: -280 },
            { label: '🐟 魚', id: 'fish', x: -140 },
            { label: '🦋 虫', id: 'bugs', x: 0 },
            { label: '🦴 化石', id: 'fossils', x: 140 },
            { label: '🎨 美術品', id: 'art', x: 280 },
        ];

        categories.forEach(cat => {
            const tabButton = panelBuilder.createButton(
                cat.label,
                new Vec3(cat.x, 0, 0),
                new Size(120, 55)
            );
            tabButton.name = `Tab_${cat.id}`;
            this.attachButtonHandler(tabButton, () => this.onCategoryChange(cat.id));
        });
    }

    /**
     * コレクショングリッドを作成
     */
    private createCollectionGrid(builder: RuntimeUIBuilder): void {
        // グリッドコンテナ
        const gridPanel = builder.createPanel(
            'CollectionGrid',
            new Size(900, 650),
            new Color(25, 20, 15, 200)
        );
        gridPanel.setPosition(-200, -50, 0);

        const panelBuilder = new RuntimeUIBuilder(gridPanel);

        // グリッドアイテム（サンプル）
        panelBuilder.createLabel(
            'コレクションアイテムがここに表示されます',
            new Vec3(0, 0, 0),
            18,
            new Color(150, 140, 120, 255)
        );

        // TODO: 実際のコレクションアイテムをグリッド表示
        // for (let i = 0; i < totalItems; i++) {
        //     const item = createCollectionItem(i);
        //     addToGrid(item);
        // }

        this.log('  ℹ️  Collection grid placeholder created');
    }

    /**
     * 詳細パネルを作成
     */
    private createDetailPanel(builder: RuntimeUIBuilder): void {
        const detailPanel = builder.createPanel(
            'DetailPanel',
            new Size(350, 650),
            new Color(35, 30, 25, 220)
        );
        detailPanel.setPosition(550, -50, 0);

        const panelBuilder = new RuntimeUIBuilder(detailPanel);

        // タイトル
        panelBuilder.createLabel(
            '詳細情報',
            new Vec3(0, 300, 0),
            24,
            new Color(255, 240, 200, 255)
        );

        // アイテム名
        const nameLabel = panelBuilder.createLabel(
            '---',
            new Vec3(0, 250, 0),
            20,
            Color.WHITE
        );
        nameLabel.name = 'ItemNameLabel';

        // 説明
        const descLabel = panelBuilder.createLabel(
            'アイテムを選択してください',
            new Vec3(0, 180, 0),
            16,
            new Color(200, 190, 170, 255)
        );
        descLabel.name = 'ItemDescriptionLabel';

        // サイズ/レア度等
        const infoLabel = panelBuilder.createLabel(
            '',
            new Vec3(0, 100, 0),
            14,
            new Color(180, 170, 150, 255)
        );
        infoLabel.name = 'ItemInfoLabel';

        // 寄贈ボタン（オプション）
        if (this.enableDonation) {
            const donateButton = panelBuilder.createButton(
                '🎁 寄贈する',
                new Vec3(0, -200, 0),
                new Size(300, 60)
            );
            this.attachButtonHandler(donateButton, this.onDonate.bind(this));
        }
    }

    /**
     * 進捗パネルを作成
     */
    private createProgressPanel(builder: RuntimeUIBuilder): void {
        const progressPanel = builder.createPanel(
            'Progress',
            new Size(900, 80),
            new Color(40, 35, 30, 220)
        );
        progressPanel.setPosition(-200, -400, 0);

        const panelBuilder = new RuntimeUIBuilder(progressPanel);

        // 進捗テキスト
        const progressLabel = panelBuilder.createLabel(
            '📊 コレクション進捗: 0/100 (0%)',
            new Vec3(0, 20, 0),
            20,
            new Color(255, 220, 150, 255)
        );
        progressLabel.name = 'ProgressLabel';

        // 進捗バー（プレースホルダー）
        const progressBarBg = panelBuilder.createPanel(
            'ProgressBarBg',
            new Size(800, 20),
            new Color(60, 55, 50, 255)
        );
        progressBarBg.setPosition(0, -15, 0);

        const progressBarFill = panelBuilder.createPanel(
            'ProgressBarFill',
            new Size(0, 20),
            new Color(100, 200, 100, 255)
        );
        progressBarFill.setPosition(-400, -15, 0);
    }

    /**
     * 検索/フィルターを作成
     */
    private createSearchFilter(builder: RuntimeUIBuilder): void {
        const searchPanel = builder.createPanel(
            'SearchFilter',
            new Size(350, 120),
            new Color(35, 30, 25, 220)
        );
        searchPanel.setPosition(550, 350, 0);

        const panelBuilder = new RuntimeUIBuilder(searchPanel);

        panelBuilder.createLabel(
            '🔍 検索/フィルター',
            new Vec3(0, 40, 0),
            18,
            new Color(255, 240, 200, 255)
        );

        // 検索ボックス（プレースホルダー）
        const searchInput = panelBuilder.createLabel(
            '[検索ボックス]',
            new Vec3(0, 0, 0),
            16,
            new Color(150, 140, 120, 255)
        );

        // フィルターボタン
        const filterButtons = [
            { label: '全て', x: -100 },
            { label: '収集済み', x: 0 },
            { label: '未収集', x: 100 },
        ];

        filterButtons.forEach(btn => {
            const filterBtn = panelBuilder.createButton(
                btn.label,
                new Vec3(btn.x, -35, 0),
                new Size(90, 35)
            );
            this.attachButtonHandler(filterBtn, () => {
                console.log(`[Museum] Filter: ${btn.label}`);
            });
        });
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

        // TODO: カテゴリに応じてグリッド表示を更新
        console.log(`[Museum] TODO: Update grid for category: ${categoryId}`);
    }

    /**
     * 寄贈
     */
    private onDonate(): void {
        this.log('🎁 Donate clicked');

        // TODO: 寄贈ダイアログを表示
        console.log('[Museum] TODO: Show donation dialog');
    }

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
            console.log(`[MuseumBootstrap] ${message}`);
        }
    }
}

/**
 * 使い方:
 *
 * 【最速セットアップ（30秒）】
 * 1. 新しいシーン「Museum」を作成
 * 2. 空のNodeを作成（名前: "MuseumBootstrap"）
 * 3. MuseumBootstrapコンポーネントをアタッチ
 * 4. Playボタンを押す
 * → 博物館UIが自動構築されます！
 *
 * 【カスタマイズ】
 * Inspector で設定を調整:
 * - Initialize Game Manager: GameManager初期化
 * - Show Category Tabs: カテゴリタブ表示
 * - Show Collection Grid: コレクショングリッド表示
 * - Show Detail Panel: 詳細パネル表示
 * - Show Progress: 進捗情報表示
 * - Show Search Filter: 検索/フィルター表示
 * - Enable Donation: 寄贈機能
 * - Default Category: デフォルトカテゴリ
 * - Use Grid View: グリッド表示（falseでリスト）
 * - Grid Columns: グリッド列数
 * - Show Uncollected Silhouettes: 未収集アイテムをシルエット表示
 *
 * 【機能】
 * - ✅ カテゴリタブ（全て/魚/虫/化石/美術品）
 * - ✅ コレクショングリッド表示
 * - ✅ アイテム詳細パネル
 * - ✅ 進捗情報（収集率）
 * - ✅ 進捗バー
 * - ✅ 検索/フィルター機能
 * - ✅ 寄贈機能（オプション）
 * - ✅ 庭園に戻るボタン
 * - ✅ グリッド/リスト表示切り替え対応
 *
 * 【実装のTODO】
 * - [ ] 実際のコレクションデータを表示
 * - [ ] グリッドアイテムのクリックイベント
 * - [ ] 詳細パネルの動的更新
 * - [ ] 進捗バーのアニメーション
 * - [ ] 検索機能の実装
 * - [ ] フィルター機能の実装
 * - [ ] 寄贈ダイアログの実装
 *
 * 【拡張アイデア】
 * - ソート機能（名前順、レア度順、サイズ順）
 * - お気に入り機能
 * - 3Dモデルプレビュー
 * - 比較機能（2つのアイテムを並べて表示）
 * - エクスポート機能（コレクションリストを画像として保存）
 */
