import { _decorator } from 'cc';
import { DataManager } from '../core/DataManager';
import { EventManager } from '../core/EventManager';
import { QuestData, QuestType, QuestStatus, QuestObjectiveType } from '../models/QuestData';
const { ccclass } = _decorator;

/**
 * クエストシステム
 * デイリークエスト、神からのリクエスト、実績を管理
 */
@ccclass('QuestSystem')
export class QuestSystem {
    // アクティブなクエスト
    private _activeQuests: Map<string, QuestData> = new Map();

    // 完了したクエスト
    private _completedQuests: Set<string> = new Set();

    // クエストテンプレート（生成用）
    private _questTemplates: Map<string, QuestData> = new Map();

    // デイリークエストの最終生成日
    private _lastDailyQuestDay: number = 0;

    /**
     * 初期化
     */
    public initialize(): void {
        console.log('[QuestSystem] 初期化しました');

        // クエストテンプレートを作成
        this.createQuestTemplates();

        // イベントをリッスン
        this.registerEventListeners();

        // セーブデータから復元
        this.loadFromPlayerData();

        // デイリークエストを生成
        this.generateDailyQuests();
    }

    /**
     * セーブデータから復元
     */
    private loadFromPlayerData(): void {
        const playerData = DataManager.instance.playerData;

        // アクティブなクエストを復元
        this._activeQuests.clear();
        if (playerData.activeQuests && playerData.activeQuests.length > 0) {
            playerData.activeQuests.forEach((questJson: any) => {
                const quest = QuestData.fromJSON(questJson);
                this._activeQuests.set(quest.id, quest);
            });
            console.log(`[QuestSystem] ${this._activeQuests.size}個のアクティブクエストを復元しました`);
        }

        // 完了したクエストを復元
        this._completedQuests.clear();
        if (playerData.completedQuests && playerData.completedQuests.length > 0) {
            playerData.completedQuests.forEach((questId: string) => {
                this._completedQuests.add(questId);
            });
        }

        // デイリークエストの日付を復元
        this._lastDailyQuestDay = playerData.lastDailyQuestDay || 0;
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        // 魚を釣った時
        EventManager.instance.on('fishing_caught', this.onFishCaught, this);

        // 虫を捕まえた時
        EventManager.instance.on('bug_caught', this.onBugCaught, this);

        // 供物をクラフトした時
        EventManager.instance.on('offering_crafted', this.onOfferingCrafted, this);

        // 神と話した時
        EventManager.instance.on('dialogue_ended', this.onDialogueEnded, this);

        // 新しい日
        EventManager.instance.on('time_new_day', this.onNewDay, this);
    }

    /**
     * 新しい日
     */
    private onNewDay(data: any): void {
        // デイリークエストをリセット
        this.resetDailyQuests();

        // 新しいデイリークエストを生成
        this.generateDailyQuests();
    }

    /**
     * デイリークエストをリセット
     */
    private resetDailyQuests(): void {
        const dailyQuests = Array.from(this._activeQuests.values())
            .filter(q => q.type === QuestType.DAILY);

        dailyQuests.forEach(quest => {
            if (quest.status === QuestStatus.ACTIVE || quest.status === QuestStatus.NOT_STARTED) {
                // 未完了のデイリークエストは失敗扱い
                quest.status = QuestStatus.FAILED;
                console.log(`[QuestSystem] デイリークエスト失敗: ${quest.nameJP}`);
            }

            // リストから削除
            this._activeQuests.delete(quest.id);
        });
    }

    /**
     * デイリークエストを生成
     */
    private generateDailyQuests(): void {
        const currentDay = DataManager.instance.playerData.statistics.playTime;

        // すでに今日のクエストを生成済みならスキップ
        if (this._lastDailyQuestDay === currentDay) {
            return;
        }

        this._lastDailyQuestDay = currentDay;

        // ランダムに3つのデイリークエストを選択
        const dailyTemplates = Array.from(this._questTemplates.values())
            .filter(q => q.type === QuestType.DAILY);

        const selectedQuests: QuestData[] = [];

        // ランダムに選択
        for (let i = 0; i < 3 && dailyTemplates.length > 0; i++) {
            const randomIndex = Math.floor(Math.random() * dailyTemplates.length);
            const template = dailyTemplates.splice(randomIndex, 1)[0];

            // テンプレートからクエストを生成
            const quest = this.createQuestFromTemplate(template);
            quest.status = QuestStatus.ACTIVE;

            // 期限を設定（今日の終わり）
            quest.expiresAt = Date.now() + (24 * 60 * 60 * 1000);

            selectedQuests.push(quest);
            this._activeQuests.set(quest.id, quest);
        }

        console.log(`[QuestSystem] デイリークエストを生成しました: ${selectedQuests.length}個`);

        // イベントを発火
        EventManager.instance.emit('daily_quests_generated', selectedQuests);
    }

    /**
     * テンプレートからクエストを生成
     */
    private createQuestFromTemplate(template: QuestData): QuestData {
        const quest = QuestData.fromJSON(template.toJSON());

        // IDをユニークにする
        quest.id = `${template.id}_${Date.now()}`;

        // 目標の進捗をリセット
        quest.objectives.forEach(obj => {
            obj.currentAmount = 0;
        });

        return quest;
    }

    /**
     * クエストを開始
     */
    public startQuest(questId: string): boolean {
        const template = this._questTemplates.get(questId);

        if (!template) {
            console.warn(`[QuestSystem] クエストテンプレートが見つかりません: ${questId}`);
            return false;
        }

        // アンロック条件をチェック
        if (!this.checkUnlockConditions(template)) {
            console.warn(`[QuestSystem] クエストのアンロック条件を満たしていません: ${questId}`);
            return false;
        }

        // クエストを生成
        const quest = this.createQuestFromTemplate(template);
        quest.status = QuestStatus.ACTIVE;

        this._activeQuests.set(quest.id, quest);

        console.log(`[QuestSystem] クエスト開始: ${quest.nameJP}`);

        EventManager.instance.emit('quest_started', quest);

        return true;
    }

    /**
     * アンロック条件をチェック
     */
    private checkUnlockConditions(quest: QuestData): boolean {
        const playerData = DataManager.instance.playerData;
        const conditions = quest.unlockConditions;

        // レベルチェック
        if (conditions.minLevel && playerData.level < conditions.minLevel) {
            return false;
        }

        // 前提クエストチェック
        if (conditions.requiredQuest && !this._completedQuests.has(conditions.requiredQuest)) {
            return false;
        }

        // 友好度チェック
        if (conditions.minFriendship) {
            const friendship = playerData.godFriendship.get(conditions.minFriendship.godId) || 0;
            if (friendship < conditions.minFriendship.amount) {
                return false;
            }
        }

        return true;
    }

    /**
     * 魚を釣った時
     */
    private onFishCaught(data: any): void {
        const fishId = data.fish.id;

        this._activeQuests.forEach(quest => {
            quest.objectives.forEach((objective, index) => {
                if (objective.type === QuestObjectiveType.CATCH_FISH) {
                    // 特定の魚か、すべての魚か
                    if (!objective.targetId || objective.targetId === fishId) {
                        quest.updateObjective(index, 1);
                        this.checkQuestCompletion(quest);
                    }
                }
            });
        });
    }

    /**
     * 虫を捕まえた時
     */
    private onBugCaught(data: any): void {
        const bugId = data.bug.id;

        this._activeQuests.forEach(quest => {
            quest.objectives.forEach((objective, index) => {
                if (objective.type === QuestObjectiveType.CATCH_BUG) {
                    if (!objective.targetId || objective.targetId === bugId) {
                        quest.updateObjective(index, 1);
                        this.checkQuestCompletion(quest);
                    }
                }
            });
        });
    }

    /**
     * 供物をクラフトした時
     */
    private onOfferingCrafted(data: any): void {
        const offeringId = data.id;

        this._activeQuests.forEach(quest => {
            quest.objectives.forEach((objective, index) => {
                if (objective.type === QuestObjectiveType.CRAFT_ITEM) {
                    if (!objective.targetId || objective.targetId === offeringId) {
                        quest.updateObjective(index, 1);
                        this.checkQuestCompletion(quest);
                    }
                }
            });
        });
    }

    /**
     * 会話が終了した時
     */
    private onDialogueEnded(data: any): void {
        const godId = data.godId;

        this._activeQuests.forEach(quest => {
            quest.objectives.forEach((objective, index) => {
                if (objective.type === QuestObjectiveType.TALK_TO_GOD) {
                    if (!objective.targetId || objective.targetId === godId) {
                        quest.updateObjective(index, 1);
                        this.checkQuestCompletion(quest);
                    }
                }
            });
        });
    }

    /**
     * クエスト完了をチェック
     */
    private checkQuestCompletion(quest: QuestData): void {
        if (quest.isComplete() && quest.status === QuestStatus.ACTIVE) {
            quest.status = QuestStatus.COMPLETED;

            console.log(`[QuestSystem] クエスト完了: ${quest.nameJP}`);

            EventManager.instance.emit('quest_completed', quest);
        }
    }

    /**
     * 報酬を受け取る
     */
    public claimReward(questId: string): boolean {
        const quest = this._activeQuests.get(questId);

        if (!quest || quest.status !== QuestStatus.COMPLETED) {
            console.warn('[QuestSystem] 報酬を受け取れません');
            return false;
        }

        const playerData = DataManager.instance.playerData;
        const rewards = quest.rewards;

        // コイン
        if (rewards.coins) {
            playerData.purificationPoints += rewards.coins;
        }

        // 神聖エッセンス
        if (rewards.divineEssence) {
            playerData.divineEssence += rewards.divineEssence;
        }

        // アイテム
        if (rewards.items) {
            rewards.items.forEach(item => {
                playerData.addToInventory(item.itemId, item.amount);
            });
        }

        // 経験値
        if (rewards.experience) {
            const leveledUp = playerData.addExperience(rewards.experience);
            if (leveledUp) {
                EventManager.instance.emit('player_level_up', playerData.level);
            }
        }

        // 友好度
        if (rewards.friendship) {
            const currentFriendship = playerData.godFriendship.get(rewards.friendship.godId) || 0;
            playerData.godFriendship.set(
                rewards.friendship.godId,
                currentFriendship + rewards.friendship.amount
            );
        }

        // レシピ
        if (rewards.recipe) {
            // TODO: レシピシステムと連携
        }

        // ステータスを更新
        quest.status = QuestStatus.CLAIMED;
        this._completedQuests.add(quest.id);

        console.log(`[QuestSystem] 報酬を受け取りました: ${quest.nameJP}`);

        EventManager.instance.emit('quest_reward_claimed', {
            quest,
            rewards,
        });

        return true;
    }

    /**
     * アクティブなクエストを取得
     */
    public getActiveQuests(): QuestData[] {
        return Array.from(this._activeQuests.values())
            .filter(q => q.status === QuestStatus.ACTIVE || q.status === QuestStatus.COMPLETED);
    }

    /**
     * デイリークエストを取得
     */
    public getDailyQuests(): QuestData[] {
        return Array.from(this._activeQuests.values())
            .filter(q => q.type === QuestType.DAILY);
    }

    /**
     * クエストテンプレートを作成
     */
    private createQuestTemplates(): void {
        const templates: QuestData[] = [];

        // デイリークエスト: 魚を3匹釣る
        templates.push(QuestData.fromJSON({
            id: 'daily_catch_fish_3',
            name: 'Catch 3 Fish',
            nameJP: '魚を3匹釣る',
            description: 'Catch any 3 fish from the pond.',
            descriptionJP: '池で魚を3匹釣りましょう。',
            type: 'daily',
            objectives: [{
                type: 'catch_fish',
                targetAmount: 3,
                currentAmount: 0,
                description: 'Catch fish',
                descriptionJP: '魚を釣る',
            }],
            rewards: {
                coins: 100,
                experience: 50,
            },
        }));

        // デイリークエスト: 虫を5匹捕まえる
        templates.push(QuestData.fromJSON({
            id: 'daily_catch_bugs_5',
            name: 'Catch 5 Bugs',
            nameJP: '虫を5匹捕まえる',
            description: 'Catch any 5 bugs in the garden.',
            descriptionJP: '庭で虫を5匹捕まえましょう。',
            type: 'daily',
            objectives: [{
                type: 'catch_bug',
                targetAmount: 5,
                currentAmount: 0,
                description: 'Catch bugs',
                descriptionJP: '虫を捕まえる',
            }],
            rewards: {
                coins: 120,
                experience: 60,
            },
        }));

        // デイリークエスト: 神様と話す
        templates.push(QuestData.fromJSON({
            id: 'daily_talk_to_god',
            name: 'Talk to a God',
            nameJP: '神様と話す',
            description: 'Have a conversation with any visiting god.',
            descriptionJP: '訪れた神様と会話しましょう。',
            type: 'daily',
            objectives: [{
                type: 'talk_to_god',
                targetAmount: 1,
                currentAmount: 0,
                description: 'Talk to a god',
                descriptionJP: '神様と話す',
            }],
            rewards: {
                coins: 80,
                experience: 40,
            },
        }));

        // デイリークエスト: 供物をクラフト
        templates.push(QuestData.fromJSON({
            id: 'daily_craft_offering',
            name: 'Craft an Offering',
            nameJP: '供物をクラフトする',
            description: 'Craft any offering for the gods.',
            descriptionJP: '神様のための供物をクラフトしましょう。',
            type: 'daily',
            objectives: [{
                type: 'craft_item',
                targetAmount: 1,
                currentAmount: 0,
                description: 'Craft offering',
                descriptionJP: '供物をクラフト',
            }],
            rewards: {
                coins: 90,
                experience: 45,
            },
        }));

        // 神からのリクエスト: 白銀の団子
        templates.push(QuestData.fromJSON({
            id: 'shirogane_dango_request',
            name: 'Shirogane\'s Sweet Request',
            nameJP: '白銀の甘味のお願い',
            description: 'Shirogane would love some dango.',
            descriptionJP: '白銀が団子を欲しがっています。',
            type: 'god_request',
            requestedByGod: 'shirogane',
            objectives: [{
                type: 'craft_item',
                targetId: 'dango',
                targetAmount: 1,
                currentAmount: 0,
                description: 'Craft dango',
                descriptionJP: '団子をクラフト',
            }],
            rewards: {
                friendship: { godId: 'shirogane', amount: 10 },
                divineEssence: 3,
            },
            unlockConditions: {
                minFriendship: { godId: 'shirogane', amount: 20 },
            },
        }));

        // テンプレートを登録
        templates.forEach(template => {
            this._questTemplates.set(template.id, template);
        });

        console.log(`[QuestSystem] ${templates.length}個のクエストテンプレートをロードしました`);
    }

    /**
     * セーブデータを取得
     */
    public getSaveData(): any {
        return {
            activeQuests: Array.from(this._activeQuests.values()).map(q => q.toJSON()),
            completedQuests: Array.from(this._completedQuests),
            lastDailyQuestDay: this._lastDailyQuestDay,
        };
    }

    /**
     * PlayerDataに保存
     */
    public saveToPlayerData(): void {
        const playerData = DataManager.instance.playerData;
        const saveData = this.getSaveData();

        playerData.activeQuests = saveData.activeQuests;
        playerData.completedQuests = saveData.completedQuests;
        playerData.lastDailyQuestDay = saveData.lastDailyQuestDay;
    }

    /**
     * クリーンアップ
     */
    public dispose(): void {
        EventManager.instance.off('fishing_caught', this.onFishCaught);
        EventManager.instance.off('bug_caught', this.onBugCaught);
        EventManager.instance.off('offering_crafted', this.onOfferingCrafted);
        EventManager.instance.off('dialogue_ended', this.onDialogueEnded);
        EventManager.instance.off('time_new_day', this.onNewDay);

        this._activeQuests.clear();
        this._completedQuests.clear();

        console.log('[QuestSystem] 破棄しました');
    }
}
