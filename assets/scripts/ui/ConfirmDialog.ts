import { _decorator, Component, Node, Label, Button } from 'cc';

const { ccclass, property } = _decorator;

/**
 * 確認ダイアログ
 * ユーザーにYes/No選択を求めるモーダルダイアログ
 */
@ccclass('ConfirmDialog')
export class ConfirmDialog extends Component {

    @property(Node)
    public dialogPanel: Node | null = null;

    @property(Label)
    public titleLabel: Label | null = null;

    @property(Label)
    public messageLabel: Label | null = null;

    @property(Button)
    public confirmButton: Button | null = null;

    @property(Button)
    public cancelButton: Button | null = null;

    @property(Label)
    public confirmButtonLabel: Label | null = null;

    @property(Label)
    public cancelButtonLabel: Label | null = null;

    @property({ tooltip: '背景をクリックして閉じる' })
    public closeOnBackgroundClick: boolean = false;

    @property(Node)
    public backgroundOverlay: Node | null = null;

    private _onConfirm: (() => void) | null = null;
    private _onCancel: (() => void) | null = null;

    onLoad() {
        this.setupButtons();
        this.hide();
    }

    /**
     * ボタンイベントを設定
     */
    private setupButtons(): void {
        if (this.confirmButton) {
            this.confirmButton.node.on(Button.EventType.CLICK, this.onConfirmClicked, this);
        }

        if (this.cancelButton) {
            this.cancelButton.node.on(Button.EventType.CLICK, this.onCancelClicked, this);
        }

        if (this.backgroundOverlay && this.closeOnBackgroundClick) {
            this.backgroundOverlay.on(Node.EventType.TOUCH_END, this.onBackgroundClicked, this);
        }
    }

    /**
     * ダイアログを表示
     * @param title タイトル
     * @param message メッセージ
     * @param onConfirm 確認時のコールバック
     * @param onCancel キャンセル時のコールバック
     * @param confirmText 確認ボタンのテキスト
     * @param cancelText キャンセルボタンのテキスト
     */
    public show(
        title: string,
        message: string,
        onConfirm?: () => void,
        onCancel?: () => void,
        confirmText: string = '確認',
        cancelText: string = 'キャンセル'
    ): void {
        // テキスト設定
        if (this.titleLabel) {
            this.titleLabel.string = title;
        }

        if (this.messageLabel) {
            this.messageLabel.string = message;
        }

        if (this.confirmButtonLabel) {
            this.confirmButtonLabel.string = confirmText;
        }

        if (this.cancelButtonLabel) {
            this.cancelButtonLabel.string = cancelText;
        }

        // コールバック設定
        this._onConfirm = onConfirm || null;
        this._onCancel = onCancel || null;

        // 表示
        if (this.dialogPanel) {
            this.dialogPanel.active = true;
        }

        if (this.backgroundOverlay) {
            this.backgroundOverlay.active = true;
        }

        console.log(`[ConfirmDialog] 表示: ${title}`);
    }

    /**
     * ダイアログを非表示
     */
    public hide(): void {
        if (this.dialogPanel) {
            this.dialogPanel.active = false;
        }

        if (this.backgroundOverlay) {
            this.backgroundOverlay.active = false;
        }

        // コールバックをクリア
        this._onConfirm = null;
        this._onCancel = null;
    }

    /**
     * 確認ボタンクリック時
     */
    private onConfirmClicked(): void {
        console.log('[ConfirmDialog] 確認ボタンがクリックされました');

        if (this._onConfirm) {
            this._onConfirm();
        }

        this.hide();
    }

    /**
     * キャンセルボタンクリック時
     */
    private onCancelClicked(): void {
        console.log('[ConfirmDialog] キャンセルボタンがクリックされました');

        if (this._onCancel) {
            this._onCancel();
        }

        this.hide();
    }

    /**
     * 背景クリック時
     */
    private onBackgroundClicked(): void {
        if (this.closeOnBackgroundClick) {
            this.onCancelClicked();
        }
    }

    /**
     * プリセット: アイテム削除確認
     */
    public showDeleteConfirmation(itemName: string, onConfirm: () => void): void {
        this.show(
            '削除確認',
            `「${itemName}」を削除してもよろしいですか？\nこの操作は取り消せません。`,
            onConfirm,
            undefined,
            '削除',
            'キャンセル'
        );
    }

    /**
     * プリセット: リセット確認
     */
    public showResetConfirmation(onConfirm: () => void): void {
        this.show(
            'リセット確認',
            'すべてのデータをリセットしてもよろしいですか？\nこの操作は取り消せません。',
            onConfirm,
            undefined,
            'リセット',
            'キャンセル'
        );
    }

    /**
     * プリセット: 購入確認
     */
    public showPurchaseConfirmation(
        itemName: string,
        cost: number,
        currency: string,
        onConfirm: () => void
    ): void {
        this.show(
            '購入確認',
            `「${itemName}」を ${cost} ${currency} で購入しますか？`,
            onConfirm,
            undefined,
            '購入',
            'キャンセル'
        );
    }

    /**
     * プリセット: セーブ上書き確認
     */
    public showSaveConfirmation(slotNumber: number, onConfirm: () => void): void {
        this.show(
            'セーブ確認',
            `スロット ${slotNumber} にセーブします。\n既存のデータは上書きされます。`,
            onConfirm,
            undefined,
            'セーブ',
            'キャンセル'
        );
    }

    /**
     * プリセット: ロード確認
     */
    public showLoadConfirmation(slotNumber: number, onConfirm: () => void): void {
        this.show(
            'ロード確認',
            `スロット ${slotNumber} からロードします。\n現在のデータは失われます。`,
            onConfirm,
            undefined,
            'ロード',
            'キャンセル'
        );
    }

    /**
     * プリセット: 終了確認
     */
    public showQuitConfirmation(onConfirm: () => void): void {
        this.show(
            '終了確認',
            'ゲームを終了してもよろしいですか？\n未保存のデータは失われます。',
            onConfirm,
            undefined,
            '終了',
            'キャンセル'
        );
    }

    /**
     * プリセット: 情報ダイアログ（OKボタンのみ）
     */
    public showInfo(title: string, message: string, onOk?: () => void): void {
        // キャンセルボタンを非表示
        if (this.cancelButton) {
            this.cancelButton.node.active = false;
        }

        this.show(
            title,
            message,
            onOk,
            undefined,
            'OK',
            ''
        );

        // 表示後にキャンセルボタンを再表示（次回のために）
        this.scheduleOnce(() => {
            if (this.cancelButton) {
                this.cancelButton.node.active = true;
            }
        }, 0.1);
    }

    /**
     * プリセット: エラーダイアログ
     */
    public showError(message: string, onOk?: () => void): void {
        this.showInfo('エラー', message, onOk);
    }

    /**
     * プリセット: 成功ダイアログ
     */
    public showSuccess(message: string, onOk?: () => void): void {
        this.showInfo('成功', message, onOk);
    }

    /**
     * プリセット: 警告ダイアログ
     */
    public showWarning(message: string, onOk?: () => void): void {
        this.showInfo('警告', message, onOk);
    }

    onDestroy() {
        // イベントリスナーを削除
        if (this.confirmButton) {
            this.confirmButton.node.off(Button.EventType.CLICK, this.onConfirmClicked, this);
        }

        if (this.cancelButton) {
            this.cancelButton.node.off(Button.EventType.CLICK, this.onCancelClicked, this);
        }

        if (this.backgroundOverlay) {
            this.backgroundOverlay.off(Node.EventType.TOUCH_END, this.onBackgroundClicked, this);
        }
    }
}
