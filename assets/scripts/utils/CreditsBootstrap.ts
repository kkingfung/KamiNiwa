import { _decorator, Component, Node, director, Color, Vec3, Size } from 'cc';
import { GameManager } from '../core/GameManager';
import { RuntimeUIBuilder } from './RuntimeUIBuilder';

const { ccclass, property } = _decorator;

/**
 * クレジットブートストラップ
 *
 * クレジット/謝辞シーン専用のブートストラップ。
 * スタッフクレジット、使用アセット、ライセンス情報を表示します。
 *
 * 使い方:
 * 1. 新しいシーン「Credits」を作成
 * 2. 空のNodeを作成（名前: "CreditsBootstrap"）
 * 3. CreditsBootstrapコンポーネントをアタッチ
 * 4. Playボタンを押す
 * → クレジットUIが自動構築されます！
 */
@ccclass('CreditsBootstrap')
export class CreditsBootstrap extends Component {

    // === 基本設定 ===

    @property({ type: Boolean, tooltip: 'GameManagerを自動初期化' })
    public initializeGameManager: boolean = true;

    @property({ type: Boolean, tooltip: '初期化ログを表示' })
    public verboseLogging: boolean = true;

    // === UI設定 ===

    @property({ type: String, tooltip: 'ゲームタイトル表示' })
    public gameTitle: string = 'Kusunoki Garden';

    @property({ type: String, tooltip: 'サブタイトル表示' })
    public gameSubtitle: string = '楠の庭園 - 神々との交流';

    @property({ type: Boolean, tooltip: '開発チームセクションを表示' })
    public showDevelopmentTeam: boolean = true;

    @property({ type: Boolean, tooltip: 'アート/音楽セクションを表示' })
    public showArtAndMusic: boolean = true;

    @property({ type: Boolean, tooltip: 'ライブラリ/フレームワークセクションを表示' })
    public showLibraries: boolean = true;

    @property({ type: Boolean, tooltip: '使用アセットセクションを表示' })
    public showAssets: boolean = true;

    @property({ type: Boolean, tooltip: '特別感謝セクションを表示' })
    public showSpecialThanks: boolean = true;

    @property({ type: Boolean, tooltip: 'ライセンス情報を表示' })
    public showLicenseInfo: boolean = true;

    // === 表示設定 ===

    @property({ type: String, tooltip: '戻り先シーン名（デフォルト: MainMenu）' })
    public returnScene: string = 'MainMenu';

    @property({ type: Boolean, tooltip: 'スクロールアニメーション有効化（未実装）' })
    public enableScrollAnimation: boolean = false;

    @property({ type: Number, tooltip: 'スクロール速度（未実装）' })
    public scrollSpeed: number = 50;

    // === プライベート変数 ===

    private canvas: Node | null = null;

    async onLoad() {
        this.log('='.repeat(60));
        this.log('🎬 CreditsBootstrap Starting...');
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
        this.buildCreditsUI();

        this.log('='.repeat(60));
        this.log('✅ Credits Ready!');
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
     * クレジットUIを構築
     */
    private buildCreditsUI(): void {
        this.log('🎨 Building credits UI...');

        this.setupCanvas();

        if (!this.canvas) {
            console.error('[CreditsBootstrap] Failed to create canvas');
            return;
        }

        const builder = new RuntimeUIBuilder(this.canvas);

        // 背景
        this.createBackground(builder);

        // ヘッダー
        this.createHeader(builder);

        // クレジットコンテンツ
        this.createCreditsContent(builder);

        // 戻るボタン
        this.createBackButton(builder);

        this.log('  ✅ Credits UI built');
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
            new Color(15, 15, 30, 255) // 深い紺色
        );
        bgPanel.setPosition(0, 0, 0);
    }

    /**
     * ヘッダーを作成
     */
    private createHeader(builder: RuntimeUIBuilder): void {
        // タイトル
        const titleLabel = builder.createLabel(
            `🎬 ${this.gameTitle}`,
            new Vec3(0, 480, 0),
            42,
            new Color(255, 220, 150, 255)
        );

        // サブタイトル
        const subtitleLabel = builder.createLabel(
            this.gameSubtitle,
            new Vec3(0, 440, 0),
            20,
            new Color(200, 180, 160, 255)
        );

        // Credits タイトル
        const creditsTitleLabel = builder.createLabel(
            'クレジット',
            new Vec3(0, 390, 0),
            28,
            new Color(220, 200, 180, 255)
        );
    }

    /**
     * クレジットコンテンツを作成
     */
    private createCreditsContent(builder: RuntimeUIBuilder): void {
        // スクロールエリア（パネル）
        const scrollPanel = builder.createPanel(
            'CreditsScrollPanel',
            new Size(1200, 650),
            new Color(20, 20, 35, 200)
        );
        scrollPanel.setPosition(0, -50, 0);

        const panelBuilder = new RuntimeUIBuilder(scrollPanel);

        let currentY = 280; // 開始Y座標

        // 各セクションを作成
        if (this.showDevelopmentTeam) {
            currentY = this.createDevelopmentTeamSection(panelBuilder, currentY);
        }

        if (this.showArtAndMusic) {
            currentY = this.createArtAndMusicSection(panelBuilder, currentY);
        }

        if (this.showLibraries) {
            currentY = this.createLibrariesSection(panelBuilder, currentY);
        }

        if (this.showAssets) {
            currentY = this.createAssetsSection(panelBuilder, currentY);
        }

        if (this.showSpecialThanks) {
            currentY = this.createSpecialThanksSection(panelBuilder, currentY);
        }

        if (this.showLicenseInfo) {
            currentY = this.createLicenseSection(panelBuilder, currentY);
        }

        // フッター
        this.createFooter(panelBuilder, currentY - 30);
    }

    /**
     * 開発チームセクションを作成
     */
    private createDevelopmentTeamSection(builder: RuntimeUIBuilder, startY: number): number {
        let y = startY;

        // セクションタイトル
        builder.createLabel(
            '【 開発チーム 】',
            new Vec3(0, y, 0),
            24,
            new Color(255, 220, 150, 255)
        );
        y -= 40;

        // スタッフリスト
        const staff = [
            { role: 'プロジェクトリード', name: 'あなたの名前' },
            { role: 'ゲームデザイン', name: 'あなたの名前' },
            { role: 'プログラミング', name: 'あなたの名前' },
            { role: 'UI/UXデザイン', name: 'あなたの名前' },
        ];

        for (const member of staff) {
            builder.createLabel(
                `${member.role}: ${member.name}`,
                new Vec3(0, y, 0),
                18,
                new Color(200, 200, 200, 255)
            );
            y -= 30;
        }

        return y - 20; // セクション間のスペース
    }

    /**
     * アート/音楽セクションを作成
     */
    private createArtAndMusicSection(builder: RuntimeUIBuilder, startY: number): number {
        let y = startY;

        // セクションタイトル
        builder.createLabel(
            '【 アート & 音楽 】',
            new Vec3(0, y, 0),
            24,
            new Color(255, 220, 150, 255)
        );
        y -= 40;

        // アート/音楽クレジット
        const artCredits = [
            { role: 'グラフィックデザイン', name: 'あなたの名前 / 外部アセット' },
            { role: 'BGM作曲', name: '音楽アセット名' },
            { role: '効果音', name: 'SE アセット名' },
        ];

        for (const credit of artCredits) {
            builder.createLabel(
                `${credit.role}: ${credit.name}`,
                new Vec3(0, y, 0),
                18,
                new Color(200, 200, 200, 255)
            );
            y -= 30;
        }

        return y - 20;
    }

    /**
     * ライブラリ/フレームワークセクションを作成
     */
    private createLibrariesSection(builder: RuntimeUIBuilder, startY: number): number {
        let y = startY;

        // セクションタイトル
        builder.createLabel(
            '【 ライブラリ & フレームワーク 】',
            new Vec3(0, y, 0),
            24,
            new Color(255, 220, 150, 255)
        );
        y -= 40;

        // ライブラリリスト
        const libraries = [
            'Cocos Creator 3.8.8 - ゲームエンジン',
            'TypeScript - プログラミング言語',
        ];

        for (const lib of libraries) {
            builder.createLabel(
                lib,
                new Vec3(0, y, 0),
                16,
                new Color(180, 180, 200, 255)
            );
            y -= 28;
        }

        return y - 20;
    }

    /**
     * 使用アセットセクションを作成
     */
    private createAssetsSection(builder: RuntimeUIBuilder, startY: number): number {
        let y = startY;

        // セクションタイトル
        builder.createLabel(
            '【 使用アセット 】',
            new Vec3(0, y, 0),
            24,
            new Color(255, 220, 150, 255)
        );
        y -= 40;

        // アセットリスト（プレースホルダー）
        const assets = [
            'サンプルグラフィック - ソース名',
            'サンプルBGM - ソース名',
            'サンプルフォント - ソース名',
        ];

        for (const asset of assets) {
            builder.createLabel(
                asset,
                new Vec3(0, y, 0),
                16,
                new Color(180, 180, 200, 255)
            );
            y -= 28;
        }

        return y - 20;
    }

    /**
     * 特別感謝セクションを作成
     */
    private createSpecialThanksSection(builder: RuntimeUIBuilder, startY: number): number {
        let y = startY;

        // セクションタイトル
        builder.createLabel(
            '【 特別感謝 】',
            new Vec3(0, y, 0),
            24,
            new Color(255, 220, 150, 255)
        );
        y -= 40;

        // 感謝リスト
        const thanks = [
            'プレイテスター の皆様',
            'フィードバックをくださった皆様',
            'このゲームをプレイしてくださる全ての方々',
        ];

        for (const thank of thanks) {
            builder.createLabel(
                thank,
                new Vec3(0, y, 0),
                18,
                new Color(200, 200, 200, 255)
            );
            y -= 30;
        }

        return y - 20;
    }

    /**
     * ライセンスセクションを作成
     */
    private createLicenseSection(builder: RuntimeUIBuilder, startY: number): number {
        let y = startY;

        // セクションタイトル
        builder.createLabel(
            '【 ライセンス情報 】',
            new Vec3(0, y, 0),
            24,
            new Color(255, 220, 150, 255)
        );
        y -= 40;

        // ライセンステキスト
        builder.createLabel(
            'このゲームは以下のライセンスのもとで配布されています:',
            new Vec3(0, y, 0),
            16,
            new Color(180, 180, 180, 255)
        );
        y -= 30;

        builder.createLabel(
            '© 2025 あなたの名前 / チーム名. All rights reserved.',
            new Vec3(0, y, 0),
            14,
            new Color(160, 160, 160, 255)
        );
        y -= 28;

        builder.createLabel(
            '使用されているサードパーティライブラリおよびアセットは',
            new Vec3(0, y, 0),
            14,
            new Color(160, 160, 160, 255)
        );
        y -= 25;

        builder.createLabel(
            'それぞれのライセンスに従います。',
            new Vec3(0, y, 0),
            14,
            new Color(160, 160, 160, 255)
        );
        y -= 28;

        return y - 20;
    }

    /**
     * フッターを作成
     */
    private createFooter(builder: RuntimeUIBuilder, y: number): void {
        // "Thank you for playing!"
        builder.createLabel(
            '✨ Thank you for playing! ✨',
            new Vec3(0, y, 0),
            20,
            new Color(255, 215, 0, 255) // ゴールド
        );
    }

    /**
     * 戻るボタンを作成
     */
    private createBackButton(builder: RuntimeUIBuilder): void {
        // 戻り先に応じたラベル
        const backLabel = this.returnScene === 'MainMenu'
            ? '← メインメニューに戻る'
            : `← ${this.returnScene}に戻る`;

        const backButton = builder.createButton(
            backLabel,
            new Vec3(-700, -480, 0),
            new Size(220, 50)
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

    // ===== ボタンハンドラ =====

    /**
     * 戻る
     */
    private onBack(): void {
        this.log(`🔙 Back button clicked - returning to: ${this.returnScene}`);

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
            console.log(`[CreditsBootstrap] ${message}`);
        }
    }
}

/**
 * 使い方:
 *
 * 【最速セットアップ（30秒）】
 * 1. 新しいシーン「Credits」を作成
 * 2. 空のNodeを作成（名前: "CreditsBootstrap"）
 * 3. CreditsBootstrapコンポーネントをアタッチ
 * 4. Playボタンを押す
 * → クレジットUIが自動構築されます！
 *
 * 【カスタマイズ】
 * Inspector で設定を調整:
 * - Initialize Game Manager: GameManager初期化
 * - Game Title: ゲームタイトル表示
 * - Game Subtitle: サブタイトル表示
 * - Show Development Team: 開発チームセクション
 * - Show Art And Music: アート/音楽セクション
 * - Show Libraries: ライブラリセクション
 * - Show Assets: 使用アセットセクション
 * - Show Special Thanks: 特別感謝セクション
 * - Show License Info: ライセンス情報
 * - Return Scene: 戻り先シーン名（デフォルト: MainMenu）
 * - Enable Scroll Animation: スクロールアニメーション（未実装）
 * - Scroll Speed: スクロール速度（未実装）
 *
 * 【機能】
 * - ✅ ゲームタイトル/サブタイトル表示
 * - ✅ 開発チームクレジット
 * - ✅ アート/音楽クレジット
 * - ✅ ライブラリ/フレームワーク表示
 * - ✅ 使用アセット一覧
 * - ✅ 特別感謝セクション
 * - ✅ ライセンス情報
 * - ✅ カスタマイズ可能な戻り先
 * - ✅ シーン遷移実装済み ⭐
 *
 * 【カスタマイズのヒント】
 * クレジット内容を編集するには:
 * 1. CreditsBootstrap.ts を開く
 * 2. create...Section() メソッドを編集
 * 3. スタッフ名、アセット名、ライセンス情報を実際の内容に変更
 *
 * 例:
 * const staff = [
 *     { role: 'プロジェクトリード', name: '山田太郎' },
 *     { role: 'プログラミング', name: '佐藤花子' },
 * ];
 *
 * 【実装のTODO】
 * - [ ] 実際のスタッフ名/クレジット情報を追加
 * - [ ] スクロールアニメーション実装
 * - [ ] クレジット再生中のBGM再生
 * - [ ] 外部ファイルからクレジット情報を読み込み（JSON等）
 */
