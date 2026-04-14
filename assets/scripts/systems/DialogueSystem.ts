import { _decorator } from 'cc';
import { DataManager } from '../core/DataManager';
import { TimeManager, Season, Weather } from '../core/TimeManager';
import { EventManager } from '../core/EventManager';
import { DialogueData, DialogueType, DialogueChoice } from '../models/DialogueData';
const { ccclass } = _decorator;

/**
 * 会話コンテキスト（現在進行中の会話）
 */
interface DialogueContext {
    godId: string;
    currentDialogue: DialogueData;
    dialogueHistory: string[];  // 会話の履歴（ループ防止）
}

/**
 * 会話システム
 * 神様との会話、選択肢、条件判定を管理
 */
@ccclass('DialogueSystem')
export class DialogueSystem {
    // 会話データベース
    private _dialogueDatabase: Map<string, DialogueData> = new Map();

    // 現在の会話コンテキスト
    private _currentContext: DialogueContext | null = null;

    // 今日話した神のリスト（1日1回制限用）
    private _talkedToday: Set<string> = new Set();

    /**
     * 初期化
     */
    public initialize(): void {
        console.log('[DialogueSystem] 初期化しました');

        // デフォルト会話データを作成
        this.createDefaultDialogues();

        // 日付変更イベントをリッスン
        EventManager.instance.on('time_new_day', this.onNewDay, this);

        // セーブデータから復元
        this.loadFromPlayerData();
    }

    /**
     * 新しい日
     */
    private onNewDay(): void {
        this._talkedToday.clear();
    }

    /**
     * 神との会話を開始
     */
    public startDialogue(godId: string, dialogueType: DialogueType = DialogueType.GREETING): DialogueData | null {
        // その神の会話を取得
        const availableDialogues = this.getAvailableDialogues(godId, dialogueType);

        if (availableDialogues.length === 0) {
            console.warn(`[DialogueSystem] ${godId} の会話が見つかりません`);
            return null;
        }

        // 重みに基づいてランダムに選択
        const dialogue = this.selectDialogueByWeight(availableDialogues);

        // コンテキストを作成
        this._currentContext = {
            godId: godId,
            currentDialogue: dialogue,
            dialogueHistory: [dialogue.id],
        };

        // 今日話したリストに追加
        this._talkedToday.add(godId);

        console.log(`[DialogueSystem] 会話開始: ${godId} - ${dialogue.textJP}`);

        // イベントを発火
        EventManager.instance.emit('dialogue_started', {
            godId,
            dialogue,
        });

        return dialogue;
    }

    /**
     * 利用可能な会話を取得
     */
    private getAvailableDialogues(godId: string, dialogueType: DialogueType): DialogueData[] {
        const allDialogues = Array.from(this._dialogueDatabase.values())
            .filter(d => d.godId === godId && d.type === dialogueType);

        // 条件をチェック
        return allDialogues.filter(d => this.checkConditions(d, godId));
    }

    /**
     * 会話の条件をチェック
     */
    private checkConditions(dialogue: DialogueData, godId: string): boolean {
        const playerData = DataManager.instance.playerData;
        const timeManager = TimeManager.instance;
        const conditions = dialogue.conditions;

        // 友好度チェック
        const friendship = playerData.godFriendship.get(godId) || 0;

        if (conditions.minFriendship !== undefined && friendship < conditions.minFriendship) {
            return false;
        }

        if (conditions.maxFriendship !== undefined && friendship > conditions.maxFriendship) {
            return false;
        }

        // 季節チェック
        if (conditions.season && timeManager.getSeason() !== conditions.season) {
            return false;
        }

        // 天気チェック
        if (conditions.weather && timeManager.getWeather() !== conditions.weather) {
            return false;
        }

        // 時間帯チェック
        if (conditions.timeOfDay) {
            const hour = timeManager.getHour();
            let matches = false;

            switch (conditions.timeOfDay) {
                case 'morning':
                    matches = hour >= 6 && hour < 12;
                    break;
                case 'afternoon':
                    matches = hour >= 12 && hour < 18;
                    break;
                case 'evening':
                    matches = hour >= 18 && hour < 22;
                    break;
                case 'night':
                    matches = hour >= 22 || hour < 6;
                    break;
            }

            if (!matches) return false;
        }

        // アイテム所持チェック
        if (conditions.hasItem && playerData.getInventoryCount(conditions.hasItem) <= 0) {
            return false;
        }

        // クエスト完了チェック
        if (conditions.completedQuest && !playerData.completedStories.includes(conditions.completedQuest)) {
            return false;
        }

        return true;
    }

    /**
     * 重みに基づいて会話を選択
     */
    private selectDialogueByWeight(dialogues: DialogueData[]): DialogueData {
        const totalWeight = dialogues.reduce((sum, d) => sum + d.weight, 0);
        let roll = Math.random() * totalWeight;

        for (const dialogue of dialogues) {
            roll -= dialogue.weight;
            if (roll <= 0) {
                return dialogue;
            }
        }

        return dialogues[0];
    }

    /**
     * 選択肢を選ぶ
     */
    public selectChoice(choiceIndex: number): DialogueData | null {
        if (!this._currentContext) {
            console.warn('[DialogueSystem] 現在の会話がありません');
            return null;
        }

        const currentDialogue = this._currentContext.currentDialogue;

        if (!currentDialogue.choices || choiceIndex >= currentDialogue.choices.length) {
            console.warn('[DialogueSystem] 無効な選択肢');
            return null;
        }

        const choice = currentDialogue.choices[choiceIndex];

        // 友好度の変化
        if (choice.friendshipChange) {
            this.changeFriendship(this._currentContext.godId, choice.friendshipChange);
        }

        // アクション実行
        if (choice.action) {
            this.executeAction(choice.action);
        }

        // 次の会話へ
        if (choice.nextDialogueId) {
            return this.continueDialogue(choice.nextDialogueId);
        }

        // 会話終了
        this.endDialogue();
        return null;
    }

    /**
     * 会話を続ける
     */
    public continueDialogue(nextDialogueId?: string): DialogueData | null {
        if (!this._currentContext) {
            return null;
        }

        const dialogueId = nextDialogueId || this._currentContext.currentDialogue.nextDialogueId;

        if (!dialogueId) {
            // 次の会話がない → 終了
            this.endDialogue();
            return null;
        }

        // ループチェック
        if (this._currentContext.dialogueHistory.includes(dialogueId)) {
            console.warn('[DialogueSystem] 会話ループを検出しました');
            this.endDialogue();
            return null;
        }

        const nextDialogue = this._dialogueDatabase.get(dialogueId);

        if (!nextDialogue) {
            console.warn(`[DialogueSystem] 会話が見つかりません: ${dialogueId}`);
            this.endDialogue();
            return null;
        }

        // コンテキストを更新
        this._currentContext.currentDialogue = nextDialogue;
        this._currentContext.dialogueHistory.push(dialogueId);

        console.log(`[DialogueSystem] 会話継続: ${nextDialogue.textJP}`);

        return nextDialogue;
    }

    /**
     * 会話を終了
     */
    public endDialogue(): void {
        if (!this._currentContext) {
            return;
        }

        console.log(`[DialogueSystem] 会話終了: ${this._currentContext.godId}`);

        // イベントを発火
        EventManager.instance.emit('dialogue_ended', {
            godId: this._currentContext.godId,
        });

        this._currentContext = null;
    }

    /**
     * 友好度を変更
     */
    private changeFriendship(godId: string, amount: number): void {
        const playerData = DataManager.instance.playerData;
        const currentFriendship = playerData.godFriendship.get(godId) || 0;
        const newFriendship = Math.max(0, Math.min(100, currentFriendship + amount));

        playerData.godFriendship.set(godId, newFriendship);

        console.log(`[DialogueSystem] ${godId} 友好度: ${currentFriendship} → ${newFriendship}`);

        EventManager.instance.emit('god_friendship_changed', {
            godId,
            oldValue: currentFriendship,
            newValue: newFriendship,
        });
    }

    /**
     * アクションを実行
     */
    private executeAction(action: string): void {
        console.log(`[DialogueSystem] アクション実行: ${action}`);

        // アクションに応じた処理
        switch (action) {
            case 'quest_accept':
                EventManager.instance.emit('quest_accepted_from_dialogue');
                break;
            case 'gift':
                EventManager.instance.emit('gift_exchange_started');
                break;
            // 他のアクションを追加可能
        }
    }

    /**
     * 現在の会話を取得
     */
    public getCurrentDialogue(): DialogueData | null {
        return this._currentContext?.currentDialogue || null;
    }

    /**
     * 会話中かチェック
     */
    public isInDialogue(): boolean {
        return this._currentContext !== null;
    }

    /**
     * 今日話したかチェック
     */
    public hasTalkedToday(godId: string): boolean {
        return this._talkedToday.has(godId);
    }

    /**
     * デフォルト会話データを作成
     */
    private createDefaultDialogues(): void {
        const dialogues: DialogueData[] = [];

        // 白銀（山神）の会話
        dialogues.push(DialogueData.fromJSON({
            id: 'shirogane_greeting_1',
            godId: 'shirogane',
            type: 'greeting',
            text: 'Ah, you\'re here. The garden feels peaceful today.',
            textJP: 'ああ、来てくれたか。今日の庭は穏やかだな。',
            conditions: { minFriendship: 0, maxFriendship: 20 },
            weight: 1,
            nextDialogueId: 'shirogane_greeting_1b',
        }));

        dialogues.push(DialogueData.fromJSON({
            id: 'shirogane_greeting_1b',
            godId: 'shirogane',
            type: 'greeting',
            text: 'Have you been tending to the flowers?',
            textJP: '花の世話はしているか？',
            choices: [
                { text: 'はい、毎日水をやっています', friendshipChange: 2, nextDialogueId: 'shirogane_flowers_yes' },
                { text: 'まだこれからです', friendshipChange: 0, nextDialogueId: 'shirogane_flowers_no' },
            ],
        }));

        dialogues.push(DialogueData.fromJSON({
            id: 'shirogane_flowers_yes',
            godId: 'shirogane',
            type: 'casual',
            text: 'Good. The flowers bring harmony to this place.',
            textJP: 'よい。花はこの場所に調和をもたらす。',
        }));

        dialogues.push(DialogueData.fromJSON({
            id: 'shirogane_flowers_no',
            godId: 'shirogane',
            type: 'casual',
            text: 'I see. When you have time, they would appreciate your care.',
            textJP: 'そうか。時間ができたら、世話をしてやるとよい。',
        }));

        // 友好度が高い時の挨拶
        dialogues.push(DialogueData.fromJSON({
            id: 'shirogane_greeting_high',
            godId: 'shirogane',
            type: 'greeting',
            text: 'My friend! I was hoping to see you today.',
            textJP: '友よ！今日は会えると思っていた。',
            conditions: { minFriendship: 60 },
            weight: 2,
            nextDialogueId: 'shirogane_casual_high',
        }));

        dialogues.push(DialogueData.fromJSON({
            id: 'shirogane_casual_high',
            godId: 'shirogane',
            type: 'casual',
            text: 'This garden has become a true sanctuary, thanks to you.',
            textJP: 'この庭は、お前のおかげで真の聖域になった。',
        }));

        // 季節の話題（冬）
        dialogues.push(DialogueData.fromJSON({
            id: 'shirogane_winter',
            godId: 'shirogane',
            type: 'seasonal',
            text: 'Winter is my favorite season. The snow makes everything quiet and pure.',
            textJP: '冬は私の好きな季節だ。雪がすべてを静かで清らかにしてくれる。',
            conditions: { season: 'winter' },
            weight: 2,
        }));

        // 瑞希（河神）の会話
        dialogues.push(DialogueData.fromJSON({
            id: 'mizuki_greeting_1',
            godId: 'mizuki',
            type: 'greeting',
            text: 'Hey there! Catch any fish today?',
            textJP: 'やあ！今日は魚釣れた？',
            conditions: { minFriendship: 0 },
            weight: 1,
            nextDialogueId: 'mizuki_fishing_ask',
        }));

        dialogues.push(DialogueData.fromJSON({
            id: 'mizuki_fishing_ask',
            godId: 'mizuki',
            type: 'casual',
            text: 'I love watching you fish. You\'re getting pretty good!',
            textJP: '釣りしてるの見るの好きなんだよね。上手くなってきたじゃん！',
        }));

        // 雨天時の会話
        dialogues.push(DialogueData.fromJSON({
            id: 'mizuki_rain',
            godId: 'mizuki',
            type: 'weather',
            text: 'I LOVE the rain! Everything smells so fresh!',
            textJP: '雨大好き！すべてがとっても新鮮な香りがするよ！',
            conditions: { weather: 'rain' },
            weight: 3,
        }));

        // 華火（天神）の会話
        dialogues.push(DialogueData.fromJSON({
            id: 'hanabi_greeting_1',
            godId: 'hanabi',
            type: 'greeting',
            text: 'Oh... h-hello...',
            textJP: 'あ、あの...こんにちは...',
            conditions: { minFriendship: 0, maxFriendship: 30 },
            weight: 1,
        }));

        dialogues.push(DialogueData.fromJSON({
            id: 'hanabi_greeting_high',
            godId: 'hanabi',
            type: 'greeting',
            text: 'I\'ve been waiting for you! Look at this butterfly I found!',
            textJP: '待ってたの！見て、この蝶見つけたんだ！',
            conditions: { minFriendship: 50 },
            weight: 2,
        }));

        // 春の話題
        dialogues.push(DialogueData.fromJSON({
            id: 'hanabi_spring',
            godId: 'hanabi',
            type: 'seasonal',
            text: 'Spring is so beautiful... all the flowers are blooming.',
            textJP: '春ってとっても綺麗...お花がいっぱい咲いてる。',
            conditions: { season: 'spring' },
            weight: 2,
        }));

        // データベースに追加
        dialogues.forEach(dialogue => {
            this._dialogueDatabase.set(dialogue.id, dialogue);
        });

        console.log(`[DialogueSystem] ${dialogues.length}個の会話をロードしました`);
    }

    /**
     * セーブデータを取得
     */
    public getSaveData(): any {
        return {
            talkedToday: Array.from(this._talkedToday),
        };
    }

    /**
     * セーブデータから復元
     */
    public loadSaveData(data: any): void {
        if (!data) return;

        this._talkedToday.clear();
        if (data.talkedToday) {
            data.talkedToday.forEach((godId: string) => {
                this._talkedToday.add(godId);
            });
        }
    }

    /**
     * PlayerDataに保存
     */
    public saveToPlayerData(): void {
        const playerData = DataManager.instance.playerData;
        const saveData = this.getSaveData();

        playerData.talkedToday = saveData.talkedToday;
    }

    /**
     * PlayerDataから復元
     */
    public loadFromPlayerData(): void {
        const playerData = DataManager.instance.playerData;

        if (playerData.talkedToday) {
            this.loadSaveData({
                talkedToday: playerData.talkedToday,
            });
            console.log(`[DialogueSystem] 今日会話した神: ${this._talkedToday.size}人`);
        }
    }

    /**
     * クリーンアップ
     */
    public dispose(): void {
        EventManager.instance.off('time_new_day', this.onNewDay);
        this._currentContext = null;
        this._talkedToday.clear();
        console.log('[DialogueSystem] 破棄しました');
    }
}
