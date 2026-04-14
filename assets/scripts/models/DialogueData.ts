import { _decorator } from 'cc';
const { ccclass, property } = _decorator;

/**
 * 会話の種類
 */
export enum DialogueType {
    GREETING = 'greeting',           // 挨拶
    CASUAL = 'casual',               // 雑談
    REQUEST = 'request',             // お願い
    GIFT_GIVEN = 'gift_given',       // プレゼントをあげた時
    GIFT_RECEIVED = 'gift_received', // プレゼントをもらった時
    FRIENDSHIP_UP = 'friendship_up', // 友好度上昇
    SEASONAL = 'seasonal',           // 季節の話題
    WEATHER = 'weather',             // 天気の話題
    FAREWELL = 'farewell',           // お別れ
}

/**
 * 会話の選択肢
 */
export interface DialogueChoice {
    text: string;                    // 選択肢のテキスト
    nextDialogueId?: string;         // 次の会話ID
    friendshipChange?: number;       // 友好度の変化
    action?: string;                 // 実行するアクション（gift, quest_accept など）
}

/**
 * 会話データ
 */
@ccclass('DialogueData')
export class DialogueData {
    @property
    public id: string = '';

    @property
    public godId: string = '';       // どの神の会話か

    @property
    public type: DialogueType = DialogueType.CASUAL;

    @property
    public text: string = '';        // 会話テキスト

    @property
    public textJP: string = '';      // 日本語テキスト

    // 出現条件
    @property
    public conditions: {
        minFriendship?: number;      // 最小友好度
        maxFriendship?: number;      // 最大友好度
        season?: string;             // 特定の季節
        weather?: string;            // 特定の天気
        timeOfDay?: string;          // 時間帯（morning, afternoon, evening, night）
        hasItem?: string;            // 特定のアイテムを所持
        completedQuest?: string;     // 特定のクエスト完了済み
    } = {};

    // 選択肢（ある場合）
    @property
    public choices: DialogueChoice[] = [];

    // 次の会話（選択肢がない場合）
    @property
    public nextDialogueId?: string;

    // 重み（同じ条件の会話が複数ある時のランダム選択用）
    @property
    public weight: number = 1;

    /**
     * JSONからDialogueDataを作成
     */
    public static fromJSON(json: any): DialogueData {
        const data = new DialogueData();

        data.id = json.id || '';
        data.godId = json.godId || '';
        data.type = json.type || DialogueType.CASUAL;
        data.text = json.text || '';
        data.textJP = json.textJP || '';

        if (json.conditions) {
            data.conditions = { ...json.conditions };
        }

        data.choices = json.choices || [];
        data.nextDialogueId = json.nextDialogueId;
        data.weight = json.weight || 1;

        return data;
    }

    /**
     * DialogueDataをJSONに変換
     */
    public toJSON(): any {
        return {
            id: this.id,
            godId: this.godId,
            type: this.type,
            text: this.text,
            textJP: this.textJP,
            conditions: this.conditions,
            choices: this.choices,
            nextDialogueId: this.nextDialogueId,
            weight: this.weight,
        };
    }
}
