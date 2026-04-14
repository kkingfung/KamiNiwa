import { _decorator, Component, Node, Label, Sprite, ScrollView, Prefab, instantiate, ProgressBar, Button } from 'cc';
import { GameManager } from '../core/GameManager';
import { EventManager } from '../core/EventManager';
import { QuestData, QuestType, QuestStatus } from '../models/QuestData';
const { ccclass, property } = _decorator;

/**
 * クエストログのタブ
 */
export enum QuestLogTab {
    ACTIVE = 'active',      // アクティブなクエスト
    DAILY = 'daily',        // デイリークエスト
    COMPLETED = 'completed', // 完了済み
}

/**
 * クエストログUIコントローラー
 * クエスト一覧、進捗、報酬を表示
 */
@ccclass('QuestLogUIController')
export class QuestLogUIController extends Component {
    // タブボタン
    @property(Button)
    public activeTabButton: Button = null;

    @property(Button)
    public dailyTabButton: Button = null;

    @property(Button)
    public completedTabButton: Button = null;

    // クエストリスト
    @property(ScrollView)
    public questScrollView: ScrollView = null;

    @property(Node)
    public questListContent: Node = null;

    @property(Prefab)
    public questEntryPrefab: Prefab = null;

    // クエスト詳細パネル
    @property(Node)
    public questDetailPanel: Node = null;

    @property(Label)
    public detailTitleLabel: Label = null;

    @property(Label)
    public detailDescriptionLabel: Label = null;

    @property(Label)
    public detailTypeLabel: Label = null;

    @property(Label)
    public detailStatusLabel: Label = null;

    @property(Node)
    public objectivesListContent: Node = null;

    @property(Prefab)
    public objectiveEntryPrefab: Prefab = null;

    @property(ProgressBar)
    public questProgressBar: ProgressBar = null;

    @property(Label)
    public progressLabel: Label = null;

    // 報酬表示
    @property(Node)
    public rewardsContainer: Node = null;

    @property(Label)
    public rewardCoinsLabel: Label = null;

    @property(Label)
    public rewardExperienceLabel: Label = null;

    @property(Label)
    public rewardDivineEssenceLabel: Label = null;

    @property(Node)
    public rewardItemsListContent: Node = null;

    // ボタン
    @property(Button)
    public claimRewardButton: Button = null;

    @property(Button)
    public abandonQuestButton: Button = null;

    // デイリークエスト情報
    @property(Label)
    public dailyQuestsCountLabel: Label = null;

    @property(Label)
    public nextResetTimeLabel: Label = null;

    // 現在のタブ
    private _currentTab: QuestLogTab = QuestLogTab.ACTIVE;

    // 選択中のクエスト
    private _selectedQuest: QuestData | null = null;

    // 更新タイマー
    private _updateInterval: number = 1.0;
    private _timeSinceLastUpdate: number = 0;

    /**
     * 初期化
     */
    onLoad(): void {
        console.log('[QuestLogUIController] 初期化しました');

        // イベントをリッスン
        this.registerEventListeners();

        // ボタンイベントを設定
        this.setupButtons();

        // 詳細パネルを非表示
        if (this.questDetailPanel) {
            this.questDetailPanel.active = false;
        }

        // 初期表示
        this.switchTab(QuestLogTab.ACTIVE);
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        EventManager.instance.on('quest_started', this.onQuestStarted, this);
        EventManager.instance.on('quest_completed', this.onQuestCompleted, this);
        EventManager.instance.on('quest_reward_claimed', this.onRewardClaimed, this);
        EventManager.instance.on('daily_quests_generated', this.onDailyQuestsGenerated, this);
    }

    /**
     * ボタンイベントを設定
     */
    private setupButtons(): void {
        if (this.activeTabButton) {
            this.activeTabButton.node.on(Button.EventType.CLICK, () => {
                this.switchTab(QuestLogTab.ACTIVE);
            }, this);
        }

        if (this.dailyTabButton) {
            this.dailyTabButton.node.on(Button.EventType.CLICK, () => {
                this.switchTab(QuestLogTab.DAILY);
            }, this);
        }

        if (this.completedTabButton) {
            this.completedTabButton.node.on(Button.EventType.CLICK, () => {
                this.switchTab(QuestLogTab.COMPLETED);
            }, this);
        }

        if (this.claimRewardButton) {
            this.claimRewardButton.node.on(Button.EventType.CLICK, () => {
                this.onClaimRewardClicked();
            }, this);
        }

        if (this.abandonQuestButton) {
            this.abandonQuestButton.node.on(Button.EventType.CLICK, () => {
                this.onAbandonQuestClicked();
            }, this);
        }
    }

    /**
     * 更新
     */
    update(dt: number): void {
        this._timeSinceLastUpdate += dt;

        if (this._timeSinceLastUpdate >= this._updateInterval) {
            this.updateTimers();
            this._timeSinceLastUpdate = 0;
        }
    }

    /**
     * タブを切り替え
     */
    public switchTab(tab: QuestLogTab): void {
        this._currentTab = tab;

        console.log(`[QuestLogUIController] タブ切り替え: ${tab}`);

        // クエストリストを更新
        this.refreshQuestList();

        // 詳細パネルを閉じる
        this.closeDetailPanel();
    }

    /**
     * クエストリストを更新
     */
    public refreshQuestList(): void {
        if (!this.questListContent) {
            return;
        }

        // 既存のクエストを削除
        this.questListContent.removeAllChildren();

        const questSystem = GameManager.instance.questSystem;
        let quests: QuestData[] = [];

        if (this._currentTab === QuestLogTab.ACTIVE) {
            quests = questSystem.getActiveQuests();
        } else if (this._currentTab === QuestLogTab.DAILY) {
            quests = questSystem.getDailyQuests();
            this.updateDailyQuestInfo();
        } else if (this._currentTab === QuestLogTab.COMPLETED) {
            // 完了済みクエスト（TODO: QuestSystemに完了済みリスト追加）
            quests = questSystem.getActiveQuests().filter(q => q.status === QuestStatus.COMPLETED);
        }

        // クエストエントリを作成
        quests.forEach(quest => {
            this.createQuestEntry(quest);
        });

        console.log(`[QuestLogUIController] ${quests.length}個のクエストを表示しました`);
    }

    /**
     * クエストエントリを作成
     */
    private createQuestEntry(quest: QuestData): void {
        if (!this.questEntryPrefab || !this.questListContent) {
            return;
        }

        const entryNode = instantiate(this.questEntryPrefab);

        // クエスト名
        const titleLabel = entryNode.getChildByName('TitleLabel')?.getComponent(Label);
        if (titleLabel) {
            titleLabel.string = quest.nameJP;
        }

        // 進捗バー
        const progressBar = entryNode.getChildByName('ProgressBar')?.getComponent(ProgressBar);
        if (progressBar) {
            progressBar.progress = quest.getProgress();
        }

        // ステータスアイコン
        const statusLabel = entryNode.getChildByName('StatusLabel')?.getComponent(Label);
        if (statusLabel) {
            if (quest.status === QuestStatus.COMPLETED) {
                statusLabel.string = '✓ 完了';
            } else if (quest.status === QuestStatus.ACTIVE) {
                statusLabel.string = '進行中';
            }
        }

        // クリックイベント
        entryNode.on(Node.EventType.TOUCH_END, () => {
            this.onQuestClicked(quest);
        }, this);

        this.questListContent.addChild(entryNode);
    }

    /**
     * クエストがクリックされた時
     */
    private onQuestClicked(quest: QuestData): void {
        this._selectedQuest = quest;
        this.showQuestDetail(quest);
    }

    /**
     * クエスト詳細を表示
     */
    private showQuestDetail(quest: QuestData): void {
        if (!this.questDetailPanel) {
            return;
        }

        this.questDetailPanel.active = true;

        // 基本情報
        if (this.detailTitleLabel) {
            this.detailTitleLabel.string = quest.nameJP;
        }

        if (this.detailDescriptionLabel) {
            this.detailDescriptionLabel.string = quest.descriptionJP;
        }

        if (this.detailTypeLabel) {
            const typeNames = {
                [QuestType.DAILY]: 'デイリー',
                [QuestType.GOD_REQUEST]: '神様のお願い',
                [QuestType.STORY]: 'ストーリー',
                [QuestType.ACHIEVEMENT]: '実績',
            };
            this.detailTypeLabel.string = `種類: ${typeNames[quest.type] || quest.type}`;
        }

        if (this.detailStatusLabel) {
            const statusNames = {
                [QuestStatus.NOT_STARTED]: '未開始',
                [QuestStatus.ACTIVE]: '進行中',
                [QuestStatus.COMPLETED]: '完了',
                [QuestStatus.CLAIMED]: '報酬受取済み',
                [QuestStatus.FAILED]: '失敗',
            };
            this.detailStatusLabel.string = `状態: ${statusNames[quest.status] || quest.status}`;
        }

        // 進捗
        if (this.questProgressBar) {
            this.questProgressBar.progress = quest.getProgress();
        }

        if (this.progressLabel) {
            const progress = (quest.getProgress() * 100).toFixed(0);
            this.progressLabel.string = `進捗: ${progress}%`;
        }

        // 目標リスト
        this.showObjectives(quest);

        // 報酬
        this.showRewards(quest);

        // ボタンの状態
        if (this.claimRewardButton) {
            this.claimRewardButton.node.active = (quest.status === QuestStatus.COMPLETED);
        }

        if (this.abandonQuestButton) {
            this.abandonQuestButton.node.active = (quest.type !== QuestType.DAILY && quest.status === QuestStatus.ACTIVE);
        }

        console.log(`[QuestLogUIController] クエスト詳細を表示: ${quest.nameJP}`);
    }

    /**
     * 目標を表示
     */
    private showObjectives(quest: QuestData): void {
        if (!this.objectivesListContent || !this.objectiveEntryPrefab) {
            return;
        }

        // 既存の目標を削除
        this.objectivesListContent.removeAllChildren();

        // 目標エントリを作成
        quest.objectives.forEach(objective => {
            const entryNode = instantiate(this.objectiveEntryPrefab);

            const label = entryNode.getComponent(Label);
            if (label) {
                const isComplete = objective.currentAmount >= objective.targetAmount;
                const checkmark = isComplete ? '✓' : '○';
                label.string = `${checkmark} ${objective.descriptionJP} (${objective.currentAmount}/${objective.targetAmount})`;
            }

            this.objectivesListContent.addChild(entryNode);
        });
    }

    /**
     * 報酬を表示
     */
    private showRewards(quest: QuestData): void {
        if (!this.rewardsContainer) {
            return;
        }

        const rewards = quest.rewards;

        if (this.rewardCoinsLabel) {
            if (rewards.coins) {
                this.rewardCoinsLabel.string = `コイン: ${rewards.coins}`;
                this.rewardCoinsLabel.node.active = true;
            } else {
                this.rewardCoinsLabel.node.active = false;
            }
        }

        if (this.rewardExperienceLabel) {
            if (rewards.experience) {
                this.rewardExperienceLabel.string = `経験値: ${rewards.experience}`;
                this.rewardExperienceLabel.node.active = true;
            } else {
                this.rewardExperienceLabel.node.active = false;
            }
        }

        if (this.rewardDivineEssenceLabel) {
            if (rewards.divineEssence) {
                this.rewardDivineEssenceLabel.string = `神聖エッセンス: ${rewards.divineEssence}`;
                this.rewardDivineEssenceLabel.node.active = true;
            } else {
                this.rewardDivineEssenceLabel.node.active = false;
            }
        }

        // アイテム報酬（TODO: アイテムリスト表示）
        if (this.rewardItemsListContent && rewards.items) {
            // 簡易実装
            console.log(`[QuestLogUIController] アイテム報酬: ${rewards.items.length}個`);
        }
    }

    /**
     * デイリークエスト情報を更新
     */
    private updateDailyQuestInfo(): void {
        const questSystem = GameManager.instance.questSystem;
        const dailyQuests = questSystem.getDailyQuests();

        if (this.dailyQuestsCountLabel) {
            const completedCount = dailyQuests.filter(q => q.status === QuestStatus.COMPLETED).length;
            this.dailyQuestsCountLabel.string = `完了: ${completedCount}/${dailyQuests.length}`;
        }

        // TODO: 次のリセット時刻を計算して表示
        if (this.nextResetTimeLabel) {
            this.nextResetTimeLabel.string = 'リセットまで: --:--:--';
        }
    }

    /**
     * タイマーを更新
     */
    private updateTimers(): void {
        // クエストの期限などを更新
        // TODO: 期限切れのクエストをチェック
    }

    /**
     * 詳細パネルを閉じる
     */
    public closeDetailPanel(): void {
        if (this.questDetailPanel) {
            this.questDetailPanel.active = false;
        }

        this._selectedQuest = null;
    }

    /**
     * 報酬受取ボタンがクリックされた時
     */
    private onClaimRewardClicked(): void {
        if (!this._selectedQuest) {
            console.warn('[QuestLogUIController] クエストが選択されていません');
            return;
        }

        const questSystem = GameManager.instance.questSystem;
        const success = questSystem.claimReward(this._selectedQuest.id);

        if (success) {
            console.log(`[QuestLogUIController] 報酬を受け取りました: ${this._selectedQuest.nameJP}`);
            this.closeDetailPanel();
            this.refreshQuestList();
        } else {
            console.warn('[QuestLogUIController] 報酬の受け取りに失敗しました');
        }
    }

    /**
     * クエスト放棄ボタンがクリックされた時
     */
    private onAbandonQuestClicked(): void {
        if (!this._selectedQuest) {
            console.warn('[QuestLogUIController] クエストが選択されていません');
            return;
        }

        // TODO: QuestSystemにクエスト放棄機能を追加
        console.log(`[QuestLogUIController] クエストを放棄: ${this._selectedQuest.nameJP}`);

        this.closeDetailPanel();
        this.refreshQuestList();
    }

    /**
     * クエスト開始時
     */
    private onQuestStarted(quest: QuestData): void {
        this.refreshQuestList();
    }

    /**
     * クエスト完了時
     */
    private onQuestCompleted(quest: QuestData): void {
        this.refreshQuestList();

        // 詳細パネルが開いている場合は更新
        if (this._selectedQuest && this._selectedQuest.id === quest.id) {
            this.showQuestDetail(quest);
        }
    }

    /**
     * 報酬受取時
     */
    private onRewardClaimed(data: any): void {
        this.refreshQuestList();
    }

    /**
     * デイリークエスト生成時
     */
    private onDailyQuestsGenerated(quests: QuestData[]): void {
        if (this._currentTab === QuestLogTab.DAILY) {
            this.refreshQuestList();
        }
    }

    /**
     * クリーンアップ
     */
    onDestroy(): void {
        EventManager.instance.off('quest_started', this.onQuestStarted);
        EventManager.instance.off('quest_completed', this.onQuestCompleted);
        EventManager.instance.off('quest_reward_claimed', this.onRewardClaimed);
        EventManager.instance.off('daily_quests_generated', this.onDailyQuestsGenerated);

        console.log('[QuestLogUIController] 破棄しました');
    }
}
