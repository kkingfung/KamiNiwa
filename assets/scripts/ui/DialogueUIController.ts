import { _decorator, Component, Node, Label, Sprite, Button, Layout, Prefab, instantiate } from 'cc';
import { EventManager } from '../core/EventManager';
import { GameManager } from '../core/GameManager';
import { DialogueLine, DialogueChoice } from '../models/DialogueData';
import { GodData } from '../models/GodData';
const { ccclass, property } = _decorator;

/**
 * ダイアログUIコントローラー
 * 神様との会話を表示
 */
@ccclass('DialogueUIController')
export class DialogueUIController extends Component {
    // 神様の情報
    @property(Sprite)
    public godPortraitSprite: Sprite = null;

    @property(Label)
    public godNameLabel: Label = null;

    // ダイアログテキスト
    @property(Label)
    public dialogueTextLabel: Label = null;

    // 選択肢コンテナ
    @property(Node)
    public choicesContainer: Node = null;

    @property(Prefab)
    public choiceButtonPrefab: Prefab = null;

    // 次へボタン
    @property(Button)
    public nextButton: Button = null;

    // スキップボタン
    @property(Button)
    public skipButton: Button = null;

    // 背景
    @property(Sprite)
    public backgroundSprite: Sprite = null;

    // テキストアニメーション設定
    private _textSpeed: number = 0.05;  // 文字表示速度（秒/文字）
    private _isTyping: boolean = false;
    private _fullText: string = '';
    private _currentCharIndex: number = 0;
    private _typingTimer: number = 0;

    // 現在の会話状態
    private _currentGod: GodData | null = null;
    private _isWaitingForInput: boolean = false;

    /**
     * 初期化
     */
    onLoad(): void {
        console.log('[DialogueUIController] 初期化しました');

        // イベントをリッスン
        this.registerEventListeners();

        // ボタンイベントを設定
        if (this.nextButton) {
            this.nextButton.node.on(Button.EventType.CLICK, this.onNextButtonClicked, this);
        }

        if (this.skipButton) {
            this.skipButton.node.on(Button.EventType.CLICK, this.onSkipButtonClicked, this);
        }

        // 初期状態では非表示
        this.hideChoices();
        this.hideNextButton();
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        EventManager.instance.on('dialogue_started', this.onDialogueStarted, this);
        EventManager.instance.on('dialogue_line_changed', this.onDialogueLineChanged, this);
        EventManager.instance.on('dialogue_ended', this.onDialogueEnded, this);
    }

    /**
     * 更新
     */
    update(dt: number): void {
        if (this._isTyping) {
            this._typingTimer += dt;

            while (this._typingTimer >= this._textSpeed && this._currentCharIndex < this._fullText.length) {
                this._currentCharIndex++;
                this.updateDisplayedText();
                this._typingTimer -= this._textSpeed;

                // 全文表示完了
                if (this._currentCharIndex >= this._fullText.length) {
                    this._isTyping = false;
                    this.onTypingComplete();
                    break;
                }
            }
        }
    }

    /**
     * ダイアログ開始時
     */
    private onDialogueStarted(data: any): void {
        this._currentGod = data.god as GodData;

        console.log(`[DialogueUIController] ダイアログ開始: ${this._currentGod?.nameJP}`);

        // 神様の情報を表示
        if (this.godNameLabel && this._currentGod) {
            this.godNameLabel.string = this._currentGod.nameJP;
        }

        // TODO: 神様のポートレート画像を読み込み
    }

    /**
     * ダイアログライン変更時
     */
    private onDialogueLineChanged(data: any): void {
        const line = data.line as DialogueLine;

        console.log(`[DialogueUIController] セリフ表示: ${line.textJP}`);

        // テキストアニメーションを開始
        this.startTyping(line.textJP);

        // 選択肢がある場合は準備
        if (line.choices && line.choices.length > 0) {
            // テキスト表示完了後に選択肢を表示
            this._isWaitingForInput = true;
            this.hideNextButton();
        } else {
            // 通常のセリフ（次へボタンを後で表示）
            this._isWaitingForInput = false;
            this.hideChoices();
        }
    }

    /**
     * ダイアログ終了時
     */
    private onDialogueEnded(data: any): void {
        console.log('[DialogueUIController] ダイアログ終了');

        this._currentGod = null;
        this._isWaitingForInput = false;

        // UIをクリア
        this.clearDisplay();
    }

    /**
     * テキストタイピングを開始
     */
    private startTyping(text: string): void {
        this._fullText = text;
        this._currentCharIndex = 0;
        this._typingTimer = 0;
        this._isTyping = true;

        if (this.dialogueTextLabel) {
            this.dialogueTextLabel.string = '';
        }
    }

    /**
     * 表示テキストを更新
     */
    private updateDisplayedText(): void {
        if (this.dialogueTextLabel) {
            this.dialogueTextLabel.string = this._fullText.substring(0, this._currentCharIndex);
        }
    }

    /**
     * タイピング完了時
     */
    private onTypingComplete(): void {
        console.log('[DialogueUIController] テキスト表示完了');

        if (this._isWaitingForInput) {
            // 選択肢を表示
            const dialogueSystem = GameManager.instance.dialogueSystem;
            const currentLine = dialogueSystem?.getCurrentLine();

            if (currentLine?.choices) {
                this.showChoices(currentLine.choices);
            }
        } else {
            // 次へボタンを表示
            this.showNextButton();
        }
    }

    /**
     * 選択肢を表示
     */
    private showChoices(choices: DialogueChoice[]): void {
        if (!this.choicesContainer || !this.choiceButtonPrefab) {
            return;
        }

        // 既存の選択肢を削除
        this.choicesContainer.removeAllChildren();

        // 選択肢ボタンを作成
        choices.forEach((choice, index) => {
            const buttonNode = instantiate(this.choiceButtonPrefab);

            // ボタンのラベルを設定
            const label = buttonNode.getComponentInChildren(Label);
            if (label) {
                label.string = choice.textJP;
            }

            // クリックイベントを設定
            const button = buttonNode.getComponent(Button);
            if (button) {
                buttonNode.on(Button.EventType.CLICK, () => {
                    this.onChoiceSelected(index);
                }, this);
            }

            this.choicesContainer.addChild(buttonNode);
        });

        // コンテナを表示
        this.choicesContainer.active = true;

        console.log(`[DialogueUIController] ${choices.length}個の選択肢を表示しました`);
    }

    /**
     * 選択肢を非表示
     */
    private hideChoices(): void {
        if (this.choicesContainer) {
            this.choicesContainer.active = false;
            this.choicesContainer.removeAllChildren();
        }
    }

    /**
     * 次へボタンを表示
     */
    private showNextButton(): void {
        if (this.nextButton) {
            this.nextButton.node.active = true;
        }
    }

    /**
     * 次へボタンを非表示
     */
    private hideNextButton(): void {
        if (this.nextButton) {
            this.nextButton.node.active = false;
        }
    }

    /**
     * 表示をクリア
     */
    private clearDisplay(): void {
        if (this.dialogueTextLabel) {
            this.dialogueTextLabel.string = '';
        }

        if (this.godNameLabel) {
            this.godNameLabel.string = '';
        }

        this.hideChoices();
        this.hideNextButton();

        this._isTyping = false;
        this._fullText = '';
        this._currentCharIndex = 0;
    }

    /**
     * 次へボタンがクリックされた時
     */
    private onNextButtonClicked(): void {
        // タイピング中なら即座に全文表示
        if (this._isTyping) {
            this._isTyping = false;
            this._currentCharIndex = this._fullText.length;
            this.updateDisplayedText();
            this.onTypingComplete();
            return;
        }

        // 次のセリフに進む
        const dialogueSystem = GameManager.instance.dialogueSystem;
        if (dialogueSystem) {
            dialogueSystem.advance();
        }

        this.hideNextButton();
    }

    /**
     * スキップボタンがクリックされた時
     */
    private onSkipButtonClicked(): void {
        // ダイアログを終了
        const dialogueSystem = GameManager.instance.dialogueSystem;
        if (dialogueSystem) {
            dialogueSystem.endDialogue();
        }
    }

    /**
     * 選択肢が選択された時
     */
    private onChoiceSelected(choiceIndex: number): void {
        console.log(`[DialogueUIController] 選択肢を選択: ${choiceIndex}`);

        // 選択肢を非表示
        this.hideChoices();

        // DialogueSystemに選択を通知
        const dialogueSystem = GameManager.instance.dialogueSystem;
        if (dialogueSystem) {
            dialogueSystem.selectChoice(choiceIndex);
        }
    }

    /**
     * テキスト速度を設定
     */
    public setTextSpeed(speed: number): void {
        this._textSpeed = Math.max(0.01, speed);
    }

    /**
     * 即座に全文表示
     */
    public skipTyping(): void {
        if (this._isTyping) {
            this._isTyping = false;
            this._currentCharIndex = this._fullText.length;
            this.updateDisplayedText();
            this.onTypingComplete();
        }
    }

    /**
     * クリーンアップ
     */
    onDestroy(): void {
        EventManager.instance.off('dialogue_started', this.onDialogueStarted);
        EventManager.instance.off('dialogue_line_changed', this.onDialogueLineChanged);
        EventManager.instance.off('dialogue_ended', this.onDialogueEnded);

        if (this.nextButton) {
            this.nextButton.node.off(Button.EventType.CLICK, this.onNextButtonClicked, this);
        }

        if (this.skipButton) {
            this.skipButton.node.off(Button.EventType.CLICK, this.onSkipButtonClicked, this);
        }

        console.log('[DialogueUIController] 破棄しました');
    }
}
