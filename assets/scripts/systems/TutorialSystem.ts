import { _decorator } from 'cc';
import { DataManager } from '../core/DataManager';
import { EventManager } from '../core/EventManager';
import { TutorialData, TutorialType } from '../models/TutorialData';
const { ccclass } = _decorator;

/**
 * チュートリアルシステム
 * 初回プレイ時のガイドとチュートリアルステップを管理
 */
@ccclass('TutorialSystem')
export class TutorialSystem {
    // チュートリアルデータベース
    private _tutorialDatabase: Map<string, TutorialData> = new Map();

    // 完了したチュートリアルステップ
    private _completedSteps: Set<string> = new Set();

    // 現在実行中のチュートリアル
    private _currentTutorial: TutorialData | null = null;

    // チュートリアルが有効か（初回プレイヤーのみ）
    private _tutorialEnabled: boolean = true;

    // チュートリアル完全スキップフラグ
    private _tutorialSkipped: boolean = false;

    // 待機中のアクション
    private _waitingForAction: string = '';

    /**
     * 初期化
     */
    public initialize(): void {
        console.log('[TutorialSystem] 初期化しました');

        // チュートリアルデータを作成
        this.createTutorialSteps();

        // イベントをリッスン
        this.registerEventListeners();

        // セーブデータから復元
        this.loadFromPlayerData();

        // 初回プレイかチェック
        this.checkFirstTimePlayer();
    }

    /**
     * セーブデータから復元
     */
    private loadFromPlayerData(): void {
        const playerData = DataManager.instance.playerData;

        if (playerData.completedTutorials && playerData.completedTutorials.length > 0) {
            this._completedSteps.clear();
            playerData.completedTutorials.forEach((stepId: string) => {
                this._completedSteps.add(stepId);
            });
            console.log(`[TutorialSystem] ${this._completedSteps.size}個のチュートリアルを完了済み`);
        }

        this._tutorialSkipped = playerData.tutorialSkipped || false;
        this._tutorialEnabled = !this._tutorialSkipped;
    }

    /**
     * 初回プレイヤーかチェック
     */
    private checkFirstTimePlayer(): void {
        const playerData = DataManager.instance.playerData;

        // プレイ時間が5分未満なら初回プレイヤー
        if (playerData.statistics.playTime < 300) {
            this._tutorialEnabled = true;

            // ウェルカムチュートリアルを開始
            this.startTutorial('welcome');
        } else {
            // 既存プレイヤーはチュートリアルを無効化
            this._tutorialEnabled = false;
        }
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        // ゲームイベントを監視してチュートリアルをトリガー
        EventManager.instance.on('fishing_started', this.onFishingStarted, this);
        EventManager.instance.on('bug_caught', this.onBugCaught, this);
        EventManager.instance.on('item_purchased', this.onItemPurchased, this);
        EventManager.instance.on('decoration_placed', this.onDecorationPlaced, this);
        EventManager.instance.on('dialogue_started', this.onDialogueStarted, this);
        EventManager.instance.on('quest_started', this.onQuestStarted, this);
        EventManager.instance.on('offering_crafted', this.onOfferingCrafted, this);
    }

    /**
     * チュートリアルを開始
     */
    public startTutorial(tutorialId: string): boolean {
        if (!this._tutorialEnabled || this._tutorialSkipped) {
            return false;
        }

        const tutorial = this._tutorialDatabase.get(tutorialId);

        if (!tutorial) {
            console.warn(`[TutorialSystem] チュートリアルが見つかりません: ${tutorialId}`);
            return false;
        }

        // すでに完了している場合はスキップ
        if (this._completedSteps.has(tutorialId)) {
            console.log(`[TutorialSystem] チュートリアルは完了済み: ${tutorialId}`);
            return false;
        }

        // 前提条件チェック
        if (tutorial.prerequisite && !this._completedSteps.has(tutorial.prerequisite)) {
            console.log(`[TutorialSystem] 前提条件未達成: ${tutorial.prerequisite}`);
            return false;
        }

        this._currentTutorial = tutorial;

        console.log(`[TutorialSystem] チュートリアル開始: ${tutorial.nameJP}`);

        // タイプに応じて処理
        switch (tutorial.type) {
            case TutorialType.MESSAGE:
                this.showMessage(tutorial);
                break;

            case TutorialType.HIGHLIGHT:
                this.showHighlight(tutorial);
                break;

            case TutorialType.WAIT_FOR_ACTION:
                this.waitForAction(tutorial);
                break;

            case TutorialType.CUTSCENE:
                this.playCutscene(tutorial);
                break;
        }

        // イベントを発火
        EventManager.instance.emit('tutorial_started', {
            tutorial,
        });

        return true;
    }

    /**
     * メッセージを表示
     */
    private showMessage(tutorial: TutorialData): void {
        EventManager.instance.emit('tutorial_show_message', {
            tutorial,
            message: tutorial.messageJP,
            duration: tutorial.displayDuration,
            canSkip: tutorial.canSkip,
        });

        // 自動進行の場合
        if (tutorial.displayDuration > 0) {
            setTimeout(() => {
                this.completeTutorial(tutorial.id);
            }, tutorial.displayDuration * 1000);
        }
    }

    /**
     * ハイライト表示
     */
    private showHighlight(tutorial: TutorialData): void {
        EventManager.instance.emit('tutorial_show_highlight', {
            tutorial,
            target: tutorial.highlightTarget,
            message: tutorial.messageJP,
        });
    }

    /**
     * アクション待機
     */
    private waitForAction(tutorial: TutorialData): void {
        this._waitingForAction = tutorial.waitForAction;

        EventManager.instance.emit('tutorial_wait_for_action', {
            tutorial,
            action: tutorial.waitForAction,
            message: tutorial.messageJP,
        });

        console.log(`[TutorialSystem] アクション待機中: ${tutorial.waitForAction}`);
    }

    /**
     * カットシーン再生
     */
    private playCutscene(tutorial: TutorialData): void {
        EventManager.instance.emit('tutorial_play_cutscene', {
            tutorial,
        });
    }

    /**
     * チュートリアルを完了
     */
    public completeTutorial(tutorialId: string): void {
        if (this._completedSteps.has(tutorialId)) {
            return;
        }

        this._completedSteps.add(tutorialId);

        console.log(`[TutorialSystem] チュートリアル完了: ${tutorialId}`);

        // イベントを発火
        EventManager.instance.emit('tutorial_completed', {
            tutorialId,
        });

        // 現在のチュートリアルをクリア
        if (this._currentTutorial && this._currentTutorial.id === tutorialId) {
            const nextStepId = this._currentTutorial.nextStepId;
            this._currentTutorial = null;
            this._waitingForAction = '';

            // 次のステップを開始
            if (nextStepId) {
                setTimeout(() => {
                    this.startTutorial(nextStepId);
                }, 500);
            }
        }

        // PlayerDataに保存
        this.saveToPlayerData();
    }

    /**
     * チュートリアルをスキップ
     */
    public skipCurrentTutorial(): void {
        if (!this._currentTutorial || !this._currentTutorial.canSkip) {
            return;
        }

        console.log(`[TutorialSystem] チュートリアルをスキップ: ${this._currentTutorial.nameJP}`);

        this.completeTutorial(this._currentTutorial.id);
    }

    /**
     * すべてのチュートリアルをスキップ
     */
    public skipAllTutorials(): void {
        this._tutorialSkipped = true;
        this._tutorialEnabled = false;
        this._currentTutorial = null;
        this._waitingForAction = '';

        console.log('[TutorialSystem] すべてのチュートリアルをスキップしました');

        // PlayerDataに保存
        const playerData = DataManager.instance.playerData;
        playerData.tutorialSkipped = true;

        EventManager.instance.emit('tutorial_all_skipped');
    }

    /**
     * チュートリアルが完了しているかチェック
     */
    public isCompleted(tutorialId: string): boolean {
        return this._completedSteps.has(tutorialId);
    }

    /**
     * チュートリアルが有効かチェック
     */
    public isTutorialEnabled(): boolean {
        return this._tutorialEnabled && !this._tutorialSkipped;
    }

    /**
     * 現在のチュートリアルを取得
     */
    public getCurrentTutorial(): TutorialData | null {
        return this._currentTutorial;
    }

    /**
     * 完了したチュートリアル数を取得
     */
    public getCompletedCount(): number {
        return this._completedSteps.size;
    }

    /**
     * 釣り開始時
     */
    private onFishingStarted(data: any): void {
        if (this._waitingForAction === 'fishing_started') {
            this.completeTutorial(this._currentTutorial!.id);
        }

        // 初回釣りチュートリアル
        if (!this.isCompleted('fishing_tutorial')) {
            this.startTutorial('fishing_tutorial');
        }
    }

    /**
     * 虫を捕まえた時
     */
    private onBugCaught(data: any): void {
        if (this._waitingForAction === 'bug_caught') {
            this.completeTutorial(this._currentTutorial!.id);
        }

        // 初回虫捕りチュートリアル
        if (!this.isCompleted('bug_catching_tutorial')) {
            this.startTutorial('bug_catching_tutorial');
        }
    }

    /**
     * アイテム購入時
     */
    private onItemPurchased(data: any): void {
        if (this._waitingForAction === 'item_purchased') {
            this.completeTutorial(this._currentTutorial!.id);
        }

        // 初回ショップチュートリアル
        if (!this.isCompleted('shop_tutorial')) {
            this.startTutorial('shop_tutorial');
        }
    }

    /**
     * 装飾配置時
     */
    private onDecorationPlaced(data: any): void {
        if (this._waitingForAction === 'decoration_placed') {
            this.completeTutorial(this._currentTutorial!.id);
        }

        // 初回装飾チュートリアル
        if (!this.isCompleted('decoration_tutorial')) {
            this.startTutorial('decoration_tutorial');
        }
    }

    /**
     * 会話開始時
     */
    private onDialogueStarted(data: any): void {
        if (this._waitingForAction === 'dialogue_started') {
            this.completeTutorial(this._currentTutorial!.id);
        }

        // 初回会話チュートリアル
        if (!this.isCompleted('dialogue_tutorial')) {
            this.startTutorial('dialogue_tutorial');
        }
    }

    /**
     * クエスト開始時
     */
    private onQuestStarted(data: any): void {
        if (this._waitingForAction === 'quest_started') {
            this.completeTutorial(this._currentTutorial!.id);
        }

        // 初回クエストチュートリアル
        if (!this.isCompleted('quest_tutorial')) {
            this.startTutorial('quest_tutorial');
        }
    }

    /**
     * 供物クラフト時
     */
    private onOfferingCrafted(data: any): void {
        if (this._waitingForAction === 'offering_crafted') {
            this.completeTutorial(this._currentTutorial!.id);
        }

        // 初回クラフトチュートリアル
        if (!this.isCompleted('crafting_tutorial')) {
            this.startTutorial('crafting_tutorial');
        }
    }

    /**
     * チュートリアルステップを作成
     */
    private createTutorialSteps(): void {
        const tutorials: TutorialData[] = [];

        // ウェルカムチュートリアル
        tutorials.push(TutorialData.fromJSON({
            id: 'welcome',
            name: 'Welcome',
            nameJP: 'ようこそ',
            type: 'message',
            order: 0,
            required: true,
            messageJP: 'ようこそ、楠木邸へ。\nここはかつて神々が訪れた庭園です。\n庭を整え、神様をお迎えしましょう。',
            message: 'Welcome to Kusunoki Residence.\nThis is a garden once visited by the gods.\nLet\'s prepare the garden and welcome them.',
            displayDuration: 5,
            canSkip: false,
            nextStepId: 'basic_controls',
        }));

        // 基本操作
        tutorials.push(TutorialData.fromJSON({
            id: 'basic_controls',
            name: 'Basic Controls',
            nameJP: '基本操作',
            type: 'message',
            order: 1,
            required: true,
            messageJP: '画面をタップして移動できます。\nUIボタンで様々なアクションが可能です。',
            message: 'Tap the screen to move.\nUse UI buttons for various actions.',
            displayDuration: 4,
            canSkip: true,
            nextStepId: 'time_system',
        }));

        // 時間システム
        tutorials.push(TutorialData.fromJSON({
            id: 'time_system',
            name: 'Time System',
            nameJP: '時間の流れ',
            type: 'message',
            order: 2,
            required: true,
            messageJP: 'この世界には時間が流れています。\n朝、昼、夜と時間帯が変わり、季節も移り変わります。',
            message: 'Time flows in this world.\nMorning, day, and night cycle, and seasons change.',
            displayDuration: 4,
            canSkip: true,
            nextStepId: 'fishing_intro',
        }));

        // 釣り紹介
        tutorials.push(TutorialData.fromJSON({
            id: 'fishing_intro',
            name: 'Fishing Introduction',
            nameJP: '釣りについて',
            type: 'highlight',
            order: 3,
            required: false,
            messageJP: '池で魚を釣ることができます。\n魚釣りボタンをタップして試してみましょう。',
            message: 'You can fish in the pond.\nTap the fishing button to try.',
            highlightTarget: 'FishingButton',
            canSkip: true,
        }));

        // 釣りチュートリアル
        tutorials.push(TutorialData.fromJSON({
            id: 'fishing_tutorial',
            name: 'Fishing Tutorial',
            nameJP: '釣りのやり方',
            type: 'wait_for_action',
            order: 4,
            required: false,
            messageJP: '魚がかかったら、素早くリールを巻きましょう！\nタイミングが重要です。',
            message: 'When a fish bites, quickly reel it in!\nTiming is important.',
            waitForAction: 'fishing_caught',
            canSkip: true,
            prerequisite: 'fishing_intro',
        }));

        // 虫捕りチュートリアル
        tutorials.push(TutorialData.fromJSON({
            id: 'bug_catching_tutorial',
            name: 'Bug Catching Tutorial',
            nameJP: '虫捕りのやり方',
            type: 'message',
            order: 5,
            required: false,
            messageJP: '庭には様々な虫がいます。\n虫取り網で捕まえてみましょう。',
            message: 'Various bugs live in the garden.\nTry catching them with a net.',
            displayDuration: 3,
            canSkip: true,
        }));

        // 装飾チュートリアル
        tutorials.push(TutorialData.fromJSON({
            id: 'decoration_tutorial',
            name: 'Decoration Tutorial',
            nameJP: '庭の装飾',
            type: 'message',
            order: 6,
            required: false,
            messageJP: '家具や装飾品で庭を彩りましょう。\n神様の好みに合わせると喜ばれます。',
            message: 'Decorate the garden with furniture.\nGods will appreciate items they like.',
            displayDuration: 3,
            canSkip: true,
        }));

        // クラフトチュートリアル
        tutorials.push(TutorialData.fromJSON({
            id: 'crafting_tutorial',
            name: 'Crafting Tutorial',
            nameJP: '供物のクラフト',
            type: 'message',
            order: 7,
            required: false,
            messageJP: '素材を集めて供物をクラフトできます。\n神様に供物を捧げると、友好度が上がります。',
            message: 'Collect materials to craft offerings.\nOffering gifts to gods increases friendship.',
            displayDuration: 4,
            canSkip: true,
        }));

        // 会話チュートリアル
        tutorials.push(TutorialData.fromJSON({
            id: 'dialogue_tutorial',
            name: 'Dialogue Tutorial',
            nameJP: '神様との会話',
            type: 'message',
            order: 8,
            required: false,
            messageJP: '神様と会話して親交を深めましょう。\n選択肢によって友好度が変わります。',
            message: 'Talk with gods to deepen your bond.\nChoices affect friendship levels.',
            displayDuration: 3,
            canSkip: true,
        }));

        // クエストチュートリアル
        tutorials.push(TutorialData.fromJSON({
            id: 'quest_tutorial',
            name: 'Quest Tutorial',
            nameJP: 'クエストについて',
            type: 'message',
            order: 9,
            required: false,
            messageJP: 'デイリークエストや神様からのお願いがあります。\n達成すると報酬がもらえます。',
            message: 'Complete daily quests and god requests.\nRewards are given upon completion.',
            displayDuration: 3,
            canSkip: true,
        }));

        // ショップチュートリアル
        tutorials.push(TutorialData.fromJSON({
            id: 'shop_tutorial',
            name: 'Shop Tutorial',
            nameJP: 'ショップの使い方',
            type: 'message',
            order: 10,
            required: false,
            messageJP: 'ショップでアイテムを購入できます。\n行商人は週に2回訪れ、レアアイテムを販売します。',
            message: 'Buy items at the shop.\nTraveling merchant visits twice a week with rare items.',
            displayDuration: 4,
            canSkip: true,
        }));

        // データベースに追加
        tutorials.forEach(tutorial => {
            this._tutorialDatabase.set(tutorial.id, tutorial);
        });

        console.log(`[TutorialSystem] ${tutorials.length}個のチュートリアルをロードしました`);
    }

    /**
     * セーブデータを取得
     */
    public getSaveData(): any {
        return {
            completedSteps: Array.from(this._completedSteps),
            tutorialSkipped: this._tutorialSkipped,
        };
    }

    /**
     * PlayerDataに保存
     */
    public saveToPlayerData(): void {
        const playerData = DataManager.instance.playerData;
        const saveData = this.getSaveData();

        playerData.completedTutorials = saveData.completedSteps;
        playerData.tutorialSkipped = saveData.tutorialSkipped;
    }

    /**
     * クリーンアップ
     */
    public dispose(): void {
        EventManager.instance.off('fishing_started', this.onFishingStarted);
        EventManager.instance.off('bug_caught', this.onBugCaught);
        EventManager.instance.off('item_purchased', this.onItemPurchased);
        EventManager.instance.off('decoration_placed', this.onDecorationPlaced);
        EventManager.instance.off('dialogue_started', this.onDialogueStarted);
        EventManager.instance.off('quest_started', this.onQuestStarted);
        EventManager.instance.off('offering_crafted', this.onOfferingCrafted);

        this._completedSteps.clear();
        this._currentTutorial = null;

        console.log('[TutorialSystem] 破棄しました');
    }
}
