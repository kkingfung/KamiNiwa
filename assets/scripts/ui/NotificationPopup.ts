import { _decorator, Component, Node, Label, Sprite, Color, tween, Vec3, UIOpacity } from 'cc';

const { ccclass, property } = _decorator;

/**
 * 通知タイプ
 */
export enum NotificationType {
    INFO = 'info',
    SUCCESS = 'success',
    WARNING = 'warning',
    ERROR = 'error'
}

/**
 * 通知ポップアップ
 * トースト通知を表示する汎用コンポーネント
 */
@ccclass('NotificationPopup')
export class NotificationPopup extends Component {

    @property(Node)
    public notificationContainer: Node | null = null;

    @property(Sprite)
    public backgroundSprite: Sprite | null = null;

    @property(Label)
    public messageLabel: Label | null = null;

    @property({ tooltip: '通知の表示時間（秒）' })
    public displayDuration: number = 3.0;

    @property({ tooltip: 'フェードイン時間（秒）' })
    public fadeInDuration: number = 0.3;

    @property({ tooltip: 'フェードアウト時間（秒）' })
    public fadeOutDuration: number = 0.5;

    @property({ tooltip: '最大同時表示数' })
    public maxNotifications: number = 3;

    @property({ tooltip: '通知間のスペース（ピクセル）' })
    public notificationSpacing: number = 10;

    // 色設定
    @property(Color)
    public infoColor: Color = new Color(0, 150, 255, 255); // 青

    @property(Color)
    public successColor: Color = new Color(0, 200, 0, 255); // 緑

    @property(Color)
    public warningColor: Color = new Color(255, 200, 0, 255); // 黄色

    @property(Color)
    public errorColor: Color = new Color(255, 50, 50, 255); // 赤

    private _activeNotifications: Node[] = [];
    private _notificationQueue: Array<{ message: string, type: NotificationType }> = [];

    onLoad() {
        if (this.notificationContainer) {
            this.notificationContainer.active = false;
        }
    }

    /**
     * 通知を表示
     * @param message メッセージ
     * @param type 通知タイプ
     */
    public show(message: string, type: NotificationType = NotificationType.INFO): void {
        // 最大表示数チェック
        if (this._activeNotifications.length >= this.maxNotifications) {
            // キューに追加
            this._notificationQueue.push({ message, type });
            return;
        }

        this.showNotification(message, type);
    }

    /**
     * 情報通知を表示
     */
    public showInfo(message: string): void {
        this.show(message, NotificationType.INFO);
    }

    /**
     * 成功通知を表示
     */
    public showSuccess(message: string): void {
        this.show(message, NotificationType.SUCCESS);
    }

    /**
     * 警告通知を表示
     */
    public showWarning(message: string): void {
        this.show(message, NotificationType.WARNING);
    }

    /**
     * エラー通知を表示
     */
    public showError(message: string): void {
        this.show(message, NotificationType.ERROR);
    }

    /**
     * 通知を実際に表示
     */
    private showNotification(message: string, type: NotificationType): void {
        if (!this.notificationContainer || !this.backgroundSprite || !this.messageLabel) {
            console.warn('[NotificationPopup] Required components not set');
            return;
        }

        // 通知ノードを複製
        const notification = this.notificationContainer.parent!.getChildByName('NotificationTemplate');
        if (!notification) {
            console.warn('[NotificationPopup] NotificationTemplate not found');
            return;
        }

        const notificationNode = instantiate(notification);
        notificationNode.active = true;

        // スプライトとラベルを取得
        const bgSprite = notificationNode.getComponentInChildren(Sprite);
        const label = notificationNode.getComponentInChildren(Label);

        if (!bgSprite || !label) {
            console.warn('[NotificationPopup] Sprite or Label not found in template');
            return;
        }

        // メッセージ設定
        label.string = message;

        // 色設定
        const color = this.getColorForType(type);
        bgSprite.color = color;

        // 位置設定
        this.updateNotificationPositions(notificationNode);

        // 親に追加
        this.node.addChild(notificationNode);
        this._activeNotifications.push(notificationNode);

        // アニメーション
        this.animateNotification(notificationNode);
    }

    /**
     * タイプに応じた色を取得
     */
    private getColorForType(type: NotificationType): Color {
        switch (type) {
            case NotificationType.INFO:
                return this.infoColor;
            case NotificationType.SUCCESS:
                return this.successColor;
            case NotificationType.WARNING:
                return this.warningColor;
            case NotificationType.ERROR:
                return this.errorColor;
            default:
                return this.infoColor;
        }
    }

    /**
     * 通知の位置を更新
     */
    private updateNotificationPositions(newNotification: Node): void {
        let yOffset = 0;

        // 既存の通知を上に移動
        this._activeNotifications.forEach((notification) => {
            const currentPos = notification.position;
            tween(notification)
                .to(0.3, { position: new Vec3(currentPos.x, yOffset, currentPos.z) })
                .start();

            yOffset += notification.getComponent(UITransform)!.height + this.notificationSpacing;
        });

        // 新しい通知の初期位置
        newNotification.setPosition(0, yOffset, 0);
    }

    /**
     * 通知をアニメーション
     */
    private animateNotification(notification: Node): void {
        const opacity = notification.getComponent(UIOpacity);
        if (!opacity) {
            notification.addComponent(UIOpacity);
        }

        const uiOpacity = notification.getComponent(UIOpacity)!;
        uiOpacity.opacity = 0;

        // フェードイン → 待機 → フェードアウト
        tween(uiOpacity)
            .to(this.fadeInDuration, { opacity: 255 })
            .delay(this.displayDuration)
            .to(this.fadeOutDuration, { opacity: 0 })
            .call(() => {
                this.removeNotification(notification);
            })
            .start();
    }

    /**
     * 通知を削除
     */
    private removeNotification(notification: Node): void {
        const index = this._activeNotifications.indexOf(notification);
        if (index > -1) {
            this._activeNotifications.splice(index, 1);
        }

        notification.destroy();

        // 位置を再調整
        this.repositionNotifications();

        // キューから次の通知を表示
        if (this._notificationQueue.length > 0) {
            const next = this._notificationQueue.shift();
            if (next) {
                this.show(next.message, next.type);
            }
        }
    }

    /**
     * すべての通知の位置を再調整
     */
    private repositionNotifications(): void {
        let yOffset = 0;

        this._activeNotifications.forEach((notification) => {
            tween(notification)
                .to(0.3, { position: new Vec3(0, yOffset, 0) })
                .start();

            yOffset += notification.getComponent(UITransform)!.height + this.notificationSpacing;
        });
    }

    /**
     * すべての通知をクリア
     */
    public clearAll(): void {
        this._activeNotifications.forEach(notification => {
            notification.destroy();
        });

        this._activeNotifications = [];
        this._notificationQueue = [];
    }

    /**
     * リソース獲得通知（便利メソッド）
     */
    public showResourceGained(resourceName: string, amount: number): void {
        this.showSuccess(`${resourceName} +${amount}`);
    }

    /**
     * レベルアップ通知（便利メソッド）
     */
    public showLevelUp(level: number): void {
        this.showSuccess(`レベルアップ！ Lv ${level}`);
    }

    /**
     * 実績解除通知（便利メソッド）
     */
    public showAchievementUnlocked(achievementName: string): void {
        this.showInfo(`実績解除: ${achievementName}`);
    }

    /**
     * エラー通知（便利メソッド）
     */
    public showInsufficientResources(resourceName: string): void {
        this.showError(`${resourceName}が不足しています`);
    }
}

/**
 * instantiate のヘルパー（Cocos Creator 3.x用）
 */
function instantiate(node: Node): Node {
    // Cocos Creator 3.xではinstantiateがimportが必要
    // ここでは簡易的にcloneを使用
    return node.clone();
}
