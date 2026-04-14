import { _decorator } from 'cc';
const { ccclass, property } = _decorator;

/**
 * クエストの種類
 */
export enum QuestType {
    DAILY = 'daily',             // デイリークエスト
    GOD_REQUEST = 'god_request', // 神からのお願い
    STORY = 'story',             // ストーリークエスト
    ACHIEVEMENT = 'achievement', // 実績
}

/**
 * クエストの目標タイプ
 */
export enum QuestObjectiveType {
    CATCH_FISH = 'catch_fish',           // 魚を釣る
    CATCH_BUG = 'catch_bug',             // 虫を捕まえる
    COLLECT_ITEM = 'collect_item',       // アイテムを集める
    CRAFT_ITEM = 'craft_item',           // アイテムをクラフト
    PLACE_DECORATION = 'place_decoration', // 装飾を配置
    TALK_TO_GOD = 'talk_to_god',         // 神と話す
    GIVE_OFFERING = 'give_offering',     // 供物を渡す
    REACH_FRIENDSHIP = 'reach_friendship', // 友好度到達
}

/**
 * クエストの状態
 */
export enum QuestStatus {
    NOT_STARTED = 'not_started',   // 未開始
    ACTIVE = 'active',             // 進行中
    COMPLETED = 'completed',       // 完了
    CLAIMED = 'claimed',           // 報酬受取済み
    FAILED = 'failed',             // 失敗
}

/**
 * クエスト目標
 */
export interface QuestObjective {
    type: QuestObjectiveType;
    targetId?: string;           // 対象ID（魚のID、神のIDなど）
    targetAmount: number;        // 必要数
    currentAmount: number;       // 現在の進捗
    description: string;         // 説明
    descriptionJP: string;       // 日本語説明
}

/**
 * クエスト報酬
 */
export interface QuestReward {
    coins?: number;              // コイン
    divineEssence?: number;      // 神聖エッセンス
    items?: { itemId: string, amount: number }[];  // アイテム
    experience?: number;         // 経験値
    friendship?: { godId: string, amount: number }; // 友好度
    recipe?: string;             // DIYレシピ
}

/**
 * クエストデータ
 */
@ccclass('QuestData')
export class QuestData {
    @property
    public id: string = '';

    @property
    public name: string = '';

    @property
    public nameJP: string = '';

    @property
    public description: string = '';

    @property
    public descriptionJP: string = '';

    @property
    public type: QuestType = QuestType.DAILY;

    @property
    public status: QuestStatus = QuestStatus.NOT_STARTED;

    // クエストを出す神（ある場合）
    @property
    public requestedByGod?: string;

    // 目標
    @property
    public objectives: QuestObjective[] = [];

    // 報酬
    @property
    public rewards: QuestReward = {};

    // 期限（デイリークエストなど）
    @property
    public expiresAt?: number;  // タイムスタンプ

    // アンロック条件
    @property
    public unlockConditions: {
        minLevel?: number;
        requiredQuest?: string;  // 前提クエスト
        minFriendship?: { godId: string, amount: number };
    } = {};

    /**
     * JSONからQuestDataを作成
     */
    public static fromJSON(json: any): QuestData {
        const data = new QuestData();

        data.id = json.id || '';
        data.name = json.name || '';
        data.nameJP = json.nameJP || '';
        data.description = json.description || '';
        data.descriptionJP = json.descriptionJP || '';
        data.type = json.type || QuestType.DAILY;
        data.status = json.status || QuestStatus.NOT_STARTED;
        data.requestedByGod = json.requestedByGod;
        data.objectives = json.objectives || [];
        data.rewards = json.rewards || {};
        data.expiresAt = json.expiresAt;

        if (json.unlockConditions) {
            data.unlockConditions = { ...json.unlockConditions };
        }

        return data;
    }

    /**
     * QuestDataをJSONに変換
     */
    public toJSON(): any {
        return {
            id: this.id,
            name: this.name,
            nameJP: this.nameJP,
            description: this.description,
            descriptionJP: this.descriptionJP,
            type: this.type,
            status: this.status,
            requestedByGod: this.requestedByGod,
            objectives: this.objectives,
            rewards: this.rewards,
            expiresAt: this.expiresAt,
            unlockConditions: this.unlockConditions,
        };
    }

    /**
     * すべての目標が完了したかチェック
     */
    public isComplete(): boolean {
        return this.objectives.every(obj => obj.currentAmount >= obj.targetAmount);
    }

    /**
     * 進捗率を取得（0-1）
     */
    public getProgress(): number {
        if (this.objectives.length === 0) return 0;

        const totalProgress = this.objectives.reduce((sum, obj) => {
            return sum + Math.min(obj.currentAmount / obj.targetAmount, 1);
        }, 0);

        return totalProgress / this.objectives.length;
    }

    /**
     * 目標の進捗を更新
     */
    public updateObjective(objectiveIndex: number, amount: number): void {
        if (objectiveIndex >= 0 && objectiveIndex < this.objectives.length) {
            const objective = this.objectives[objectiveIndex];
            objective.currentAmount = Math.min(
                objective.currentAmount + amount,
                objective.targetAmount
            );
        }
    }
}
