import { _decorator, Node, Label, Button, Sprite, Canvas, UITransform, Widget, Color, Size, Vec3, tween, UIOpacity } from 'cc';

const { ccclass } = _decorator;

/**
 * ランタイムUI構築ヘルパー
 *
 * コードからUIを動的に生成するためのユーティリティクラス。
 * エディタで手動作成する代わりに、プログラムでUIを作成できます。
 *
 * 使い方:
 * const builder = new RuntimeUIBuilder(parentNode);
 * const button = builder.createButton('Start Game', new Vec3(0, 0, 0));
 * const label = builder.createLabel('Title', new Vec3(0, 100, 0));
 */
@ccclass('RuntimeUIBuilder')
export class RuntimeUIBuilder {

    private parent: Node;

    constructor(parent: Node) {
        this.parent = parent;
    }

    /**
     * Canvasを作成
     */
    public static createCanvas(name: string = 'Canvas'): Node {
        const canvasNode = new Node(name);
        const canvas = canvasNode.addComponent(Canvas);

        const transform = canvasNode.addComponent(UITransform);
        transform.setContentSize(1920, 1080); // HD resolution

        console.log(`[RuntimeUIBuilder] Created Canvas: ${name}`);
        return canvasNode;
    }

    /**
     * ラベルを作成
     * @param text テキスト
     * @param position 位置
     * @param fontSize フォントサイズ
     * @param color 色
     */
    public createLabel(
        text: string,
        position: Vec3 = Vec3.ZERO,
        fontSize: number = 24,
        color: Color = Color.WHITE
    ): Node {
        const node = new Node(`${text}Label`);
        node.setParent(this.parent);
        node.setPosition(position);

        const label = node.addComponent(Label);
        label.string = text;
        label.fontSize = fontSize;
        label.color = color;
        label.overflow = Label.Overflow.SHRINK;

        const transform = node.addComponent(UITransform);
        transform.setContentSize(300, fontSize + 10);

        console.log(`[RuntimeUIBuilder] Created Label: ${text}`);
        return node;
    }

    /**
     * ボタンを作成
     * @param text ボタンテキスト
     * @param position 位置
     * @param size サイズ
     */
    public createButton(
        text: string,
        position: Vec3 = Vec3.ZERO,
        size: Size = new Size(200, 60)
    ): Node {
        const buttonNode = new Node(`${text}Button`);
        buttonNode.setParent(this.parent);
        buttonNode.setPosition(position);

        // UITransform
        const transform = buttonNode.addComponent(UITransform);
        transform.setContentSize(size);

        // Sprite (背景)
        const sprite = buttonNode.addComponent(Sprite);
        sprite.color = new Color(50, 150, 250, 255); // Blue

        // Button コンポーネント
        const button = buttonNode.addComponent(Button);

        // ラベル (子ノード)
        const labelNode = new Node('Label');
        labelNode.setParent(buttonNode);

        const label = labelNode.addComponent(Label);
        label.string = text;
        label.fontSize = 24;
        label.color = Color.WHITE;
        label.overflow = Label.Overflow.SHRINK;

        const labelTransform = labelNode.addComponent(UITransform);
        labelTransform.setContentSize(size.width - 20, size.height - 10);

        console.log(`[RuntimeUIBuilder] Created Button: ${text}`);
        return buttonNode;
    }

    /**
     * パネルを作成
     * @param name パネル名
     * @param size サイズ
     * @param color 背景色
     */
    public createPanel(
        name: string,
        size: Size = new Size(400, 300),
        color: Color = new Color(40, 40, 40, 200)
    ): Node {
        const panelNode = new Node(`${name}Panel`);
        panelNode.setParent(this.parent);

        const transform = panelNode.addComponent(UITransform);
        transform.setContentSize(size);

        const sprite = panelNode.addComponent(Sprite);
        sprite.color = color;

        console.log(`[RuntimeUIBuilder] Created Panel: ${name}`);
        return panelNode;
    }

    /**
     * 垂直レイアウトを作成
     * @param name ノード名
     * @param items アイテムの配列
     * @param spacing アイテム間のスペース
     */
    public createVerticalLayout(
        name: string,
        items: Node[],
        spacing: number = 10
    ): Node {
        const layoutNode = new Node(`${name}Layout`);
        layoutNode.setParent(this.parent);

        let yOffset = 0;
        items.forEach((item, index) => {
            item.setParent(layoutNode);
            item.setPosition(0, yOffset, 0);

            const transform = item.getComponent(UITransform);
            if (transform) {
                yOffset -= transform.height + spacing;
            } else {
                yOffset -= 50 + spacing; // default
            }
        });

        const layoutTransform = layoutNode.addComponent(UITransform);
        layoutTransform.setContentSize(400, Math.abs(yOffset));

        console.log(`[RuntimeUIBuilder] Created Vertical Layout: ${name} (${items.length} items)`);
        return layoutNode;
    }

    /**
     * 水平レイアウトを作成
     * @param name ノード名
     * @param items アイテムの配列
     * @param spacing アイテム間のスペース
     */
    public createHorizontalLayout(
        name: string,
        items: Node[],
        spacing: number = 10
    ): Node {
        const layoutNode = new Node(`${name}Layout`);
        layoutNode.setParent(this.parent);

        let xOffset = 0;
        items.forEach((item, index) => {
            item.setParent(layoutNode);
            item.setPosition(xOffset, 0, 0);

            const transform = item.getComponent(UITransform);
            if (transform) {
                xOffset += transform.width + spacing;
            } else {
                xOffset += 100 + spacing; // default
            }
        });

        const layoutTransform = layoutNode.addComponent(UITransform);
        layoutTransform.setContentSize(xOffset, 100);

        console.log(`[RuntimeUIBuilder] Created Horizontal Layout: ${name} (${items.length} items)`);
        return layoutNode;
    }

    /**
     * フルスクリーンWidgetを追加
     */
    public static addFullscreenWidget(node: Node): Widget {
        const widget = node.addComponent(Widget);
        widget.isAlignTop = true;
        widget.isAlignBottom = true;
        widget.isAlignLeft = true;
        widget.isAlignRight = true;
        widget.top = 0;
        widget.bottom = 0;
        widget.left = 0;
        widget.right = 0;

        return widget;
    }

    /**
     * リソースカウンターUIを作成
     * @param name リソース名
     * @param position 位置
     */
    public createResourceCounter(
        name: string,
        position: Vec3 = Vec3.ZERO
    ): Node {
        const container = new Node(`${name}Counter`);
        container.setParent(this.parent);
        container.setPosition(position);

        // 名前ラベル
        const nameLabel = new Node('NameLabel');
        nameLabel.setParent(container);
        nameLabel.setPosition(-80, 0, 0);

        const nameLabelComponent = nameLabel.addComponent(Label);
        nameLabelComponent.string = `${name}:`;
        nameLabelComponent.fontSize = 20;
        nameLabelComponent.color = Color.WHITE;

        const nameTransform = nameLabel.addComponent(UITransform);
        nameTransform.setContentSize(100, 30);

        // 値ラベル
        const valueLabel = new Node('CountLabel');
        valueLabel.setParent(container);
        valueLabel.setPosition(40, 0, 0);

        const valueLabelComponent = valueLabel.addComponent(Label);
        valueLabelComponent.string = '0';
        valueLabelComponent.fontSize = 24;
        valueLabelComponent.color = new Color(255, 255, 0, 255); // Yellow

        const valueTransform = valueLabel.addComponent(UITransform);
        valueTransform.setContentSize(120, 30);

        const containerTransform = container.addComponent(UITransform);
        containerTransform.setContentSize(250, 30);

        console.log(`[RuntimeUIBuilder] Created Resource Counter: ${name}`);
        return container;
    }

    /**
     * シンプルなHUDを作成
     */
    public createSimpleHUD(): {
        timeLabel: Node,
        resourcesLabel: Node,
        statusLabel: Node
    } {
        // Time Label (上部中央)
        const timeLabel = this.createLabel(
            'Time: 06:00',
            new Vec3(0, 500, 0),
            20,
            Color.WHITE
        );
        timeLabel.name = 'TimeLabel';

        // Resources Label (上部左)
        const resourcesLabel = this.createLabel(
            'PP: 0 | DE: 0 | Coins: 0',
            new Vec3(-400, 500, 0),
            18,
            new Color(255, 255, 0, 255)
        );
        resourcesLabel.name = 'ResourcesLabel';

        // Status Label (上部右)
        const statusLabel = this.createLabel(
            'Lv 1 | Exp: 0',
            new Vec3(400, 500, 0),
            18,
            new Color(0, 255, 255, 255)
        );
        statusLabel.name = 'StatusLabel';

        console.log('[RuntimeUIBuilder] Created Simple HUD');

        return {
            timeLabel,
            resourcesLabel,
            statusLabel
        };
    }

    /**
     * デバッグパネルを作成
     */
    public createDebugPanel(): Node {
        const panel = this.createPanel('Debug', new Size(300, 400));
        panel.setPosition(600, 0, 0);

        const builder = new RuntimeUIBuilder(panel);

        // タイトル
        builder.createLabel('Debug Menu', new Vec3(0, 170, 0), 24, Color.YELLOW);

        // ボタン群
        const buttons = [
            builder.createButton('+100 PP', new Vec3(0, 100, 0), new Size(240, 50)),
            builder.createButton('+10 DE', new Vec3(0, 40, 0), new Size(240, 50)),
            builder.createButton('Spawn God', new Vec3(0, -20, 0), new Size(240, 50)),
            builder.createButton('Skip 1 Hour', new Vec3(0, -80, 0), new Size(240, 50)),
            builder.createButton('Save', new Vec3(0, -140, 0), new Size(240, 50))
        ];

        console.log('[RuntimeUIBuilder] Created Debug Panel');
        return panel;
    }

    /**
     * 通知テンプレートを作成
     */
    public createNotificationTemplate(): Node {
        const notification = new Node('NotificationTemplate');
        notification.setParent(this.parent);
        notification.active = false; // テンプレートは非表示

        const transform = notification.addComponent(UITransform);
        transform.setContentSize(400, 60);

        // 背景
        const sprite = notification.addComponent(Sprite);
        sprite.color = new Color(0, 150, 255, 230); // Blue

        // メッセージラベル
        const label = new Node('MessageLabel');
        label.setParent(notification);

        const labelComponent = label.addComponent(Label);
        labelComponent.string = 'Notification';
        labelComponent.fontSize = 20;
        labelComponent.color = Color.WHITE;

        const labelTransform = label.addComponent(UITransform);
        labelTransform.setContentSize(380, 50);

        console.log('[RuntimeUIBuilder] Created Notification Template');
        return notification;
    }

    /**
     * プログレスバーを作成
     */
    public createProgressBar(
        name: string,
        position: Vec3 = Vec3.ZERO,
        size: Size = new Size(300, 30)
    ): { container: Node, background: Node, fill: Node, label: Node } {
        const container = new Node(`${name}ProgressBar`);
        container.setParent(this.parent);
        container.setPosition(position);

        const containerTransform = container.addComponent(UITransform);
        containerTransform.setContentSize(size);

        // 背景
        const background = new Node('Background');
        background.setParent(container);

        const bgTransform = background.addComponent(UITransform);
        bgTransform.setContentSize(size);

        const bgSprite = background.addComponent(Sprite);
        bgSprite.color = new Color(50, 50, 50, 255);

        // フィル
        const fill = new Node('Fill');
        fill.setParent(container);
        fill.setPosition(-size.width / 2, 0, 0);

        const fillTransform = fill.addComponent(UITransform);
        fillTransform.setContentSize(0, size.height - 4);
        fillTransform.setAnchorPoint(0, 0.5);

        const fillSprite = fill.addComponent(Sprite);
        fillSprite.color = new Color(0, 255, 0, 255); // Green

        // ラベル
        const label = new Node('Label');
        label.setParent(container);

        const labelComponent = label.addComponent(Label);
        labelComponent.string = '0%';
        labelComponent.fontSize = 18;
        labelComponent.color = Color.WHITE;

        const labelTransform = label.addComponent(UITransform);
        labelTransform.setContentSize(size.width, size.height);

        console.log(`[RuntimeUIBuilder] Created Progress Bar: ${name}`);
        return { container, background, fill, label };
    }

    /**
     * フェードインアニメーション
     */
    public static fadeIn(node: Node, duration: number = 0.3): void {
        if (!node) return;

        const opacity = node.getComponent(UIOpacity) || node.addComponent(UIOpacity);
        opacity.opacity = 0;

        tween(opacity)
            .to(duration, { opacity: 255 }, { easing: 'quadOut' })
            .start();
    }

    /**
     * フェードアウトアニメーション
     */
    public static fadeOut(node: Node, duration: number = 0.3, destroyAfter: boolean = false): void {
        if (!node) return;

        const opacity = node.getComponent(UIOpacity) || node.addComponent(UIOpacity);

        tween(opacity)
            .to(duration, { opacity: 0 }, { easing: 'quadIn' })
            .call(() => {
                if (destroyAfter) {
                    node.destroy();
                }
            })
            .start();
    }

    /**
     * スケールポップアニメーション
     */
    public static scalePop(node: Node, targetScale: number = 1.0, duration: number = 0.2): void {
        if (!node) return;

        const originalScale = node.scale.clone();
        node.setScale(0.8, 0.8, 0.8);

        tween(node)
            .to(duration * 0.6, { scale: new Vec3(targetScale * 1.1, targetScale * 1.1, targetScale * 1.1) }, { easing: 'backOut' })
            .to(duration * 0.4, { scale: new Vec3(targetScale, targetScale, targetScale) }, { easing: 'quadInOut' })
            .start();
    }

    /**
     * スライドインアニメーション（下から）
     */
    public static slideInFromBottom(node: Node, duration: number = 0.4): void {
        if (!node) return;

        const originalPos = node.position.clone();
        node.setPosition(originalPos.x, originalPos.y - 100, originalPos.z);

        tween(node)
            .to(duration, { position: originalPos }, { easing: 'backOut' })
            .start();
    }

    /**
     * スライドインアニメーション（上から）
     */
    public static slideInFromTop(node: Node, duration: number = 0.4): void {
        if (!node) return;

        const originalPos = node.position.clone();
        node.setPosition(originalPos.x, originalPos.y + 100, originalPos.z);

        tween(node)
            .to(duration, { position: originalPos }, { easing: 'backOut' })
            .start();
    }

    /**
     * シェイクアニメーション
     */
    public static shake(node: Node, intensity: number = 10, duration: number = 0.5): void {
        if (!node) return;

        const originalPos = node.position.clone();
        const shakeCount = 8;
        const shakeDuration = duration / shakeCount;

        let shakeTween = tween(node);

        for (let i = 0; i < shakeCount; i++) {
            const offsetX = (Math.random() - 0.5) * intensity * (1 - i / shakeCount);
            const offsetY = (Math.random() - 0.5) * intensity * (1 - i / shakeCount);

            shakeTween = shakeTween.to(shakeDuration, {
                position: new Vec3(originalPos.x + offsetX, originalPos.y + offsetY, originalPos.z)
            });
        }

        shakeTween
            .to(shakeDuration, { position: originalPos })
            .start();
    }

    /**
     * プログレスバーを更新
     */
    public static updateProgressBar(
        progressBar: { container: Node, background: Node, fill: Node, label: Node },
        progress: number,
        animated: boolean = true
    ): void {
        if (!progressBar || !progressBar.fill || !progressBar.label) return;

        // 進捗を0-1にクランプ
        const clampedProgress = Math.max(0, Math.min(1, progress));

        // フィルのサイズを更新
        const fillTransform = progressBar.fill.getComponent(UITransform);
        const backgroundTransform = progressBar.background.getComponent(UITransform);

        if (fillTransform && backgroundTransform) {
            const targetWidth = backgroundTransform.width * clampedProgress;

            if (animated) {
                tween(fillTransform)
                    .to(0.3, { width: targetWidth }, { easing: 'quadOut' })
                    .start();
            } else {
                fillTransform.width = targetWidth;
            }
        }

        // ラベルを更新
        const labelComponent = progressBar.label.getComponent(Label);
        if (labelComponent) {
            labelComponent.string = `${Math.floor(clampedProgress * 100)}%`;
        }
    }

    /**
     * ボタンにホバーエフェクトを追加
     */
    public static addButtonHoverEffect(buttonNode: Node): void {
        if (!buttonNode) return;

        const { Button } = require('cc');
        const button = buttonNode.getComponent(Button);

        if (!button) return;

        // ホバー時のスケールアップ
        buttonNode.on(Node.EventType.MOUSE_ENTER, () => {
            tween(buttonNode)
                .to(0.1, { scale: new Vec3(1.05, 1.05, 1.05) }, { easing: 'quadOut' })
                .start();
        });

        // ホバー終了時
        buttonNode.on(Node.EventType.MOUSE_LEAVE, () => {
            tween(buttonNode)
                .to(0.1, { scale: new Vec3(1, 1, 1) }, { easing: 'quadOut' })
                .start();
        });

        // クリック時のスケールダウン
        buttonNode.on(Button.EventType.CLICK, () => {
            tween(buttonNode)
                .to(0.05, { scale: new Vec3(0.95, 0.95, 0.95) }, { easing: 'quadIn' })
                .to(0.05, { scale: new Vec3(1, 1, 1) }, { easing: 'quadOut' })
                .start();
        });
    }
}

/**
 * 使用例:
 *
 * // Canvas作成
 * const canvas = RuntimeUIBuilder.createCanvas('MainCanvas');
 * director.getScene()!.addChild(canvas);
 *
 * // Builder作成
 * const builder = new RuntimeUIBuilder(canvas);
 *
 * // UI要素を作成
 * const titleLabel = builder.createLabel('Kusunoki Garden', new Vec3(0, 400, 0), 48);
 * const startButton = builder.createButton('Start Game', new Vec3(0, 0, 0));
 * const debugPanel = builder.createDebugPanel();
 *
 * // HUD作成
 * const hud = builder.createSimpleHUD();
 */
