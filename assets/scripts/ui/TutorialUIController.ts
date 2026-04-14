import { _decorator, Component, Node, Label, Button, UIOpacity, tween, Vec3 } from 'cc';
import { GameManager } from '../core/GameManager';
import { EventManager } from '../core/EventManager';
import { TutorialData } from '../models/TutorialData';
const { ccclass, property } = _decorator;

/**
 * チュートリアルUIコントローラー
 * チュートリアルメッセージ、ハイライト、ガイドを表示
 */
@ccclass('TutorialUIController')
export class TutorialUIController extends Component {
    // メッセージパネル
    @property(Node)
    public messagePanel: Node = null;

    @property(Label)
    public messageTitleLabel: Label = null;

    @property(Label)
    public messageTextLabel: Label = null;

    @property(Button)
    public nextButton: Button = null;

    @property(Button)
    public skipButton: Button = null;

    // ハイライトオーバーレイ
    @property(Node)
    public highlightOverlay: Node = null;

    @property(Node)
    public highlightFrame: Node = null;

    @property(Label)
    public highlightMessageLabel: Label = null;

    // 指示アイコン（指マーク）
    @property(Node)
    public pointerIcon: Node = null;

    // スキップ確認パネル
    @property(Node)
    public skipConfirmPanel: Node = null;

    @property(Button)
    public confirmSkipButton: Button = null;

    @property(Button)
    public cancelSkipButton: Button = null;

    // 現在表示中のチュートリアル
    private _currentTutorial: TutorialData | null = null;

    // ハイライト対象
    private _highlightTarget: Node | null = null;

    /**
     * 初期化
     */
    onLoad(): void {
        console.log('[TutorialUIController] 初期化しました');

        // イベントをリッスン
        this.registerEventListeners();

        // ボタンイベントを設定
        this.setupButtons();

        // 初期表示
        this.hideAllPanels();
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        EventManager.instance.on('tutorial_started', this.onTutorialStarted, this);
        EventManager.instance.on('tutorial_show_message', this.onShowMessage, this);
        EventManager.instance.on('tutorial_show_highlight', this.onShowHighlight, this);
        EventManager.instance.on('tutorial_wait_for_action', this.onWaitForAction, this);
        EventManager.instance.on('tutorial_completed', this.onTutorialCompleted, this);
    }

    /**
     * ボタンイベントを設定
     */
    private setupButtons(): void {
        if (this.nextButton) {
            this.nextButton.node.on(Button.EventType.CLICK, () => {
                this.onNextButtonClicked();
            }, this);
        }

        if (this.skipButton) {
            this.skipButton.node.on(Button.EventType.CLICK, () => {
                this.onSkipButtonClicked();
            }, this);
        }

        if (this.confirmSkipButton) {
            this.confirmSkipButton.node.on(Button.EventType.CLICK, () => {
                this.onConfirmSkipClicked();
            }, this);
        }

        if (this.cancelSkipButton) {
            this.cancelSkipButton.node.on(Button.EventType.CLICK, () => {
                this.onCancelSkipClicked();
            }, this);
        }
    }

    /**
     * すべてのパネルを非表示
     */
    private hideAllPanels(): void {
        if (this.messagePanel) {
            this.messagePanel.active = false;
        }

        if (this.highlightOverlay) {
            this.highlightOverlay.active = false;
        }

        if (this.pointerIcon) {
            this.pointerIcon.active = false;
        }

        if (this.skipConfirmPanel) {
            this.skipConfirmPanel.active = false;
        }
    }

    /**
     * チュートリアル開始時
     */
    private onTutorialStarted(data: any): void {
        this._currentTutorial = data.tutorial;
        console.log(`[TutorialUIController] チュートリアル表示: ${this._currentTutorial.nameJP}`);
    }

    /**
     * メッセージ表示
     */
    private onShowMessage(data: any): void {
        if (!this.messagePanel) {
            return;
        }

        this.hideAllPanels();

        this.messagePanel.active = true;

        // タイトル
        if (this.messageTitleLabel) {
            this.messageTitleLabel.string = data.tutorial.nameJP;
        }

        // メッセージ
        if (this.messageTextLabel) {
            this.messageTextLabel.string = data.message;
        }

        // ボタン表示
        if (this.nextButton) {
            this.nextButton.node.active = (data.duration === 0);
        }

        if (this.skipButton) {
            this.skipButton.node.active = data.canSkip;
        }

        // フェードインアニメーション
        this.fadeInPanel(this.messagePanel);

        console.log(`[TutorialUIController] メッセージ表示: ${data.message}`);
    }

    /**
     * ハイライト表示
     */
    private onShowHighlight(data: any): void {
        if (!this.highlightOverlay) {
            return;
        }

        this.hideAllPanels();

        // ターゲット要素を探す
        this._highlightTarget = this.findNodeByName(data.target);

        if (!this._highlightTarget) {
            console.warn(`[TutorialUIController] ハイライト対象が見つかりません: ${data.target}`);
            return;
        }

        this.highlightOverlay.active = true;

        // ハイライトフレームを配置
        if (this.highlightFrame) {
            const targetPos = this._highlightTarget.getWorldPosition();
            this.highlightFrame.setWorldPosition(targetPos);

            // サイズをターゲットに合わせる
            const targetSize = this._highlightTarget.getComponent(UIOpacity)?.node.getContentSize();
            if (targetSize) {
                this.highlightFrame.setContentSize(targetSize.width + 20, targetSize.height + 20);
            }
        }

        // メッセージ表示
        if (this.highlightMessageLabel) {
            this.highlightMessageLabel.string = data.message;
        }

        // 指示アイコンを表示
        if (this.pointerIcon) {
            this.pointerIcon.active = true;
            this.animatePointer();
        }

        console.log(`[TutorialUIController] ハイライト表示: ${data.target}`);
    }

    /**
     * アクション待機表示
     */
    private onWaitForAction(data: any): void {
        // ハイライトと同じ表示
        this.onShowHighlight(data);

        // メッセージを更新
        if (this.highlightMessageLabel) {
            this.highlightMessageLabel.string = data.message + '\n（実行してください）';
        }

        console.log(`[TutorialUIController] アクション待機: ${data.action}`);
    }

    /**
     * チュートリアル完了時
     */
    private onTutorialCompleted(data: any): void {
        console.log(`[TutorialUIController] チュートリアル完了: ${data.tutorialId}`);

        // パネルをフェードアウト
        if (this.messagePanel && this.messagePanel.active) {
            this.fadeOutPanel(this.messagePanel);
        }

        if (this.highlightOverlay && this.highlightOverlay.active) {
            this.fadeOutPanel(this.highlightOverlay);
        }

        this._currentTutorial = null;
        this._highlightTarget = null;
    }

    /**
     * 次へボタンがクリックされた時
     */
    private onNextButtonClicked(): void {
        if (!this._currentTutorial) {
            return;
        }

        const tutorialSystem = GameManager.instance.tutorialSystem;
        tutorialSystem.completeTutorial(this._currentTutorial.id);
    }

    /**
     * スキップボタンがクリックされた時
     */
    private onSkipButtonClicked(): void {
        // 確認パネルを表示
        if (this.skipConfirmPanel) {
            this.skipConfirmPanel.active = true;
        }
    }

    /**
     * スキップ確定ボタンがクリックされた時
     */
    private onConfirmSkipClicked(): void {
        const tutorialSystem = GameManager.instance.tutorialSystem;
        tutorialSystem.skipAllTutorials();

        this.hideAllPanels();
    }

    /**
     * スキップキャンセルボタンがクリックされた時
     */
    private onCancelSkipClicked(): void {
        if (this.skipConfirmPanel) {
            this.skipConfirmPanel.active = false;
        }
    }

    /**
     * ノードを名前で検索
     */
    private findNodeByName(name: string): Node | null {
        // ルートノードから検索
        const canvas = this.node.parent;
        if (!canvas) {
            return null;
        }

        return this.searchNodeRecursive(canvas, name);
    }

    /**
     * 再帰的にノードを検索
     */
    private searchNodeRecursive(node: Node, name: string): Node | null {
        if (node.name === name) {
            return node;
        }

        for (const child of node.children) {
            const found = this.searchNodeRecursive(child, name);
            if (found) {
                return found;
            }
        }

        return null;
    }

    /**
     * パネルをフェードイン
     */
    private fadeInPanel(panel: Node): void {
        const opacity = panel.getComponent(UIOpacity);
        if (!opacity) {
            return;
        }

        opacity.opacity = 0;

        tween(opacity)
            .to(0.3, { opacity: 255 })
            .start();
    }

    /**
     * パネルをフェードアウト
     */
    private fadeOutPanel(panel: Node): void {
        const opacity = panel.getComponent(UIOpacity);
        if (!opacity) {
            panel.active = false;
            return;
        }

        tween(opacity)
            .to(0.3, { opacity: 0 })
            .call(() => {
                panel.active = false;
            })
            .start();
    }

    /**
     * 指示アイコンをアニメーション
     */
    private animatePointer(): void {
        if (!this.pointerIcon) {
            return;
        }

        const originalScale = this.pointerIcon.scale.clone();

        tween(this.pointerIcon)
            .to(0.5, { scale: new Vec3(originalScale.x * 1.2, originalScale.y * 1.2, originalScale.z) })
            .to(0.5, { scale: originalScale })
            .union()
            .repeatForever()
            .start();
    }

    /**
     * クリーンアップ
     */
    onDestroy(): void {
        EventManager.instance.off('tutorial_started', this.onTutorialStarted);
        EventManager.instance.off('tutorial_show_message', this.onShowMessage);
        EventManager.instance.off('tutorial_show_highlight', this.onShowHighlight);
        EventManager.instance.off('tutorial_wait_for_action', this.onWaitForAction);
        EventManager.instance.off('tutorial_completed', this.onTutorialCompleted);

        console.log('[TutorialUIController] 破棄しました');
    }
}
