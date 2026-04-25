import { _decorator } from 'cc';

const { ccclass } = _decorator;

/**
 * イベントタイプ
 */
export enum EventType {
    SEASONAL = 'seasonal',       // 季節イベント
    FESTIVAL = 'festival',       // お祭り
    HOLIDAY = 'holiday',         // 祝日
    SPECIAL = 'special',         // 特別イベント
}

/**
 * イベント条件
 */
export interface EventCondition {
    season?: string;             // 必要な季節
    monthStart?: number;         // 開始月 (1-12)
    monthEnd?: number;           // 終了月 (1-12)
    dayStart?: number;           // 開始日 (1-31)
    dayEnd?: number;             // 終了日 (1-31)
    hourStart?: number;          // 開始時刻 (0-23)
    hourEnd?: number;            // 終了時刻 (0-23)
    weather?: string;            // 必要な天候
    minPlayerLevel?: number;     // 最低プレイヤーレベル
    requiredQuests?: string[];   // 必要クエスト
}

/**
 * イベント報酬
 */
export interface EventReward {
    coins?: number;              // コイン
    experience?: number;         // 経験値
    items?: Array<{              // アイテム
        id: string;
        quantity: number;
    }>;
    divineEssence?: number;      // 神気
    purificationPoints?: number; // 浄化ポイント
}

/**
 * イベントアクティビティ
 */
export interface EventActivity {
    id: string;                  // アクティビティID
    name: string;                // アクティビティ名
    nameJP: string;              // アクティビティ名（日本語）
    description: string;         // 説明
    type: string;                // タイプ (fishing, bug_catching, offering, etc.)
    goal: {                      // 目標
        type: string;            // 目標タイプ (collect, catch, donate, etc.)
        target: string;          // 目標対象
        quantity: number;        // 必要数
    };
    reward: EventReward;         // 報酬
}

/**
 * イベントデータ
 */
export class EventData {
    public id: string;
    public type: EventType;
    public name: string;
    public nameJP: string;
    public description: string;
    public descriptionJP: string;

    // ビジュアル
    public iconPath: string;
    public bannerPath: string;

    // 条件
    public conditions: EventCondition;

    // アクティビティ
    public activities: EventActivity[];

    // 報酬
    public completionReward?: EventReward;

    // 設定
    public isRepeating: boolean;      // 毎年繰り返すか
    public showNotification: boolean; // 通知を表示するか

    constructor(data: Partial<EventData>) {
        Object.assign(this, data);
    }

    /**
     * JSONからEventDataを作成
     */
    public static fromJSON(json: any): EventData {
        return new EventData({
            id: json.id,
            type: json.type as EventType,
            name: json.name,
            nameJP: json.nameJP,
            description: json.description,
            descriptionJP: json.descriptionJP,
            iconPath: json.iconPath,
            bannerPath: json.bannerPath,
            conditions: json.conditions || {},
            activities: json.activities || [],
            completionReward: json.completionReward,
            isRepeating: json.isRepeating !== false,
            showNotification: json.showNotification !== false,
        });
    }

    /**
     * JSONに変換
     */
    public toJSON(): any {
        return {
            id: this.id,
            type: this.type,
            name: this.name,
            nameJP: this.nameJP,
            description: this.description,
            descriptionJP: this.descriptionJP,
            iconPath: this.iconPath,
            bannerPath: this.bannerPath,
            conditions: this.conditions,
            activities: this.activities,
            completionReward: this.completionReward,
            isRepeating: this.isRepeating,
            showNotification: this.showNotification,
        };
    }

    /**
     * 現在イベントが有効かチェック
     */
    public isActiveNow(
        season: string,
        month: number,
        day: number,
        hour: number,
        weather: string,
        playerLevel: number,
        completedQuests: string[]
    ): boolean {
        const cond = this.conditions;

        // 季節チェック
        if (cond.season && cond.season !== season) {
            return false;
        }

        // 月チェック
        if (cond.monthStart !== undefined && month < cond.monthStart) {
            return false;
        }
        if (cond.monthEnd !== undefined && month > cond.monthEnd) {
            return false;
        }

        // 日チェック
        if (cond.dayStart !== undefined && day < cond.dayStart) {
            return false;
        }
        if (cond.dayEnd !== undefined && day > cond.dayEnd) {
            return false;
        }

        // 時刻チェック
        if (cond.hourStart !== undefined && hour < cond.hourStart) {
            return false;
        }
        if (cond.hourEnd !== undefined && hour > cond.hourEnd) {
            return false;
        }

        // 天候チェック
        if (cond.weather && cond.weather !== weather) {
            return false;
        }

        // プレイヤーレベルチェック
        if (cond.minPlayerLevel && playerLevel < cond.minPlayerLevel) {
            return false;
        }

        // クエストチェック
        if (cond.requiredQuests) {
            for (const questId of cond.requiredQuests) {
                if (!completedQuests.includes(questId)) {
                    return false;
                }
            }
        }

        return true;
    }

    /**
     * イベント期間の説明を取得
     */
    public getPeriodDescription(): string {
        const cond = this.conditions;
        const parts: string[] = [];

        if (cond.season) {
            parts.push(cond.season);
        }

        if (cond.monthStart && cond.monthEnd) {
            parts.push(`${cond.monthStart}月${cond.dayStart || 1}日 - ${cond.monthEnd}月${cond.dayEnd || 31}日`);
        } else if (cond.monthStart) {
            parts.push(`${cond.monthStart}月${cond.dayStart || 1}日から`);
        }

        if (cond.hourStart !== undefined && cond.hourEnd !== undefined) {
            parts.push(`${cond.hourStart}時 - ${cond.hourEnd}時`);
        }

        return parts.join(' | ') || '常時';
    }
}
