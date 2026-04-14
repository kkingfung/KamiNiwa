import { _decorator } from 'cc';
const { ccclass, property } = _decorator;

/**
 * チュートリアルステップのタイプ
 */
export enum TutorialType {
    MESSAGE = 'message',           // メッセージ表示のみ
    HIGHLIGHT = 'highlight',       // UI要素をハイライト
    WAIT_FOR_ACTION = 'wait_for_action',  // アクション完了を待つ
    CUTSCENE = 'cutscene',         // カットシーン
}

/**
 * チュートリアルトリガー条件
 */
export interface TutorialTrigger {
    event?: string;                 // トリガーとなるイベント名
    condition?: string;             // 条件チェック用のキー
    value?: any;                    // 条件の値
}

/**
 * チュートリアルステップデータ
 */
@ccclass('TutorialData')
export class TutorialData {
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

    // チュートリアルタイプ
    @property
    public type: TutorialType = TutorialType.MESSAGE;

    // 順序（低い順に実行）
    @property
    public order: number = 0;

    // 必須チュートリアルか（スキップ不可）
    @property
    public required: boolean = true;

    // トリガー条件
    public trigger: TutorialTrigger | null = null;

    // 表示テキスト
    @property
    public messageJP: string = '';

    @property
    public message: string = '';

    // ハイライト対象のUI要素名
    @property
    public highlightTarget: string = '';

    // 待機するアクション（例: 'fishing_started', 'item_purchased'）
    @property
    public waitForAction: string = '';

    // 次のステップID（nullなら自動で次へ）
    @property
    public nextStepId: string = '';

    // このステップをスキップ可能か
    @property
    public canSkip: boolean = false;

    // 表示時間（秒、0なら手動で次へ）
    @property
    public displayDuration: number = 0;

    // 前提条件（このチュートリアルが完了している必要がある）
    @property
    public prerequisite: string = '';

    /**
     * JSONからTutorialDataを作成
     */
    public static fromJSON(json: any): TutorialData {
        const data = new TutorialData();

        data.id = json.id || '';
        data.name = json.name || '';
        data.nameJP = json.nameJP || '';
        data.description = json.description || '';
        data.descriptionJP = json.descriptionJP || '';
        data.type = json.type || TutorialType.MESSAGE;
        data.order = json.order || 0;
        data.required = json.required !== undefined ? json.required : true;
        data.trigger = json.trigger || null;
        data.messageJP = json.messageJP || '';
        data.message = json.message || '';
        data.highlightTarget = json.highlightTarget || '';
        data.waitForAction = json.waitForAction || '';
        data.nextStepId = json.nextStepId || '';
        data.canSkip = json.canSkip || false;
        data.displayDuration = json.displayDuration || 0;
        data.prerequisite = json.prerequisite || '';

        return data;
    }

    /**
     * TutorialDataをJSONに変換
     */
    public toJSON(): any {
        return {
            id: this.id,
            name: this.name,
            nameJP: this.nameJP,
            description: this.description,
            descriptionJP: this.descriptionJP,
            type: this.type,
            order: this.order,
            required: this.required,
            trigger: this.trigger,
            messageJP: this.messageJP,
            message: this.message,
            highlightTarget: this.highlightTarget,
            waitForAction: this.waitForAction,
            nextStepId: this.nextStepId,
            canSkip: this.canSkip,
            displayDuration: this.displayDuration,
            prerequisite: this.prerequisite,
        };
    }
}
