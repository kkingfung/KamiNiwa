import { _decorator, Component, Node, Label, Button, Sprite, EditBox, ScrollView } from 'cc';

const { ccclass } = _decorator;

/**
 * 自動参照接続ヘルパー
 *
 * 命名規則に従ってノード階層から自動的にコンポーネント参照を検索・接続します。
 * これにより、Inspector で手動で参照をドラッグ&ドロップする手間を省けます。
 *
 * 使い方:
 * 1. ノードに命名規則を適用:
 *    - Label: "xxxLabel" (例: "TitleLabel", "ScoreLabel")
 *    - Button: "xxxButton" (例: "StartButton", "QuitButton")
 *    - Sprite: "xxxSprite" (例: "IconSprite", "BackgroundSprite")
 *    - EditBox: "xxxInput" (例: "NameInput", "CommandInput")
 *    - ScrollView: "xxxScrollView" (例: "LogScrollView")
 *    - Node: "xxxNode" または "xxxPanel" (例: "MenuPanel")
 *
 * 2. コンポーネント内で使用:
 *    onLoad() {
 *        AutoReferenceConnector.connect(this, this.node);
 *    }
 *
 * 3. 自動的に this.xxxLabel, this.xxxButton などに接続されます
 */
@ccclass('AutoReferenceConnector')
export class AutoReferenceConnector {

    /**
     * コンポーネントのプロパティを自動接続
     * @param component 接続先のコンポーネント
     * @param rootNode 検索を開始するルートノード
     */
    public static connect(component: any, rootNode: Node): void {
        console.log(`[AutoReferenceConnector] Connecting references for ${component.constructor.name}...`);

        // ノード階層を再帰的に検索
        this.searchAndConnect(component, rootNode);

        console.log(`[AutoReferenceConnector] Connection complete.`);
    }

    /**
     * ノードを再帰的に検索して接続
     */
    private static searchAndConnect(component: any, node: Node): void {
        // 現在のノードをチェック
        this.tryConnect(component, node);

        // 子ノードを再帰的に検索
        node.children.forEach(child => {
            this.searchAndConnect(component, child);
        });
    }

    /**
     * ノード名から適切なコンポーネントを取得して接続
     */
    private static tryConnect(component: any, node: Node): void {
        const nodeName = node.name;

        // Label を検索
        if (nodeName.endsWith('Label')) {
            const propertyName = this.toCamelCase(nodeName);
            const labelComponent = node.getComponent(Label);
            if (labelComponent && !component[propertyName]) {
                component[propertyName] = labelComponent;
                console.log(`  ✓ Connected ${propertyName}: Label`);
            }
        }

        // Button を検索
        else if (nodeName.endsWith('Button')) {
            const propertyName = this.toCamelCase(nodeName);
            const buttonComponent = node.getComponent(Button);
            if (buttonComponent && !component[propertyName]) {
                component[propertyName] = buttonComponent;
                console.log(`  ✓ Connected ${propertyName}: Button`);
            }
        }

        // Sprite を検索
        else if (nodeName.endsWith('Sprite')) {
            const propertyName = this.toCamelCase(nodeName);
            const spriteComponent = node.getComponent(Sprite);
            if (spriteComponent && !component[propertyName]) {
                component[propertyName] = spriteComponent;
                console.log(`  ✓ Connected ${propertyName}: Sprite`);
            }
        }

        // EditBox を検索
        else if (nodeName.endsWith('Input')) {
            const propertyName = this.toCamelCase(nodeName);
            const editBoxComponent = node.getComponent(EditBox);
            if (editBoxComponent && !component[propertyName]) {
                component[propertyName] = editBoxComponent;
                console.log(`  ✓ Connected ${propertyName}: EditBox`);
            }
        }

        // ScrollView を検索
        else if (nodeName.endsWith('ScrollView')) {
            const propertyName = this.toCamelCase(nodeName);
            const scrollViewComponent = node.getComponent(ScrollView);
            if (scrollViewComponent && !component[propertyName]) {
                component[propertyName] = scrollViewComponent;
                console.log(`  ✓ Connected ${propertyName}: ScrollView`);
            }
        }

        // Node/Panel を検索
        else if (nodeName.endsWith('Node') || nodeName.endsWith('Panel')) {
            const propertyName = this.toCamelCase(nodeName);
            if (!component[propertyName]) {
                component[propertyName] = node;
                console.log(`  ✓ Connected ${propertyName}: Node`);
            }
        }
    }

    /**
     * ノード名をキャメルケースのプロパティ名に変換
     * 例: "TitleLabel" -> "titleLabel"
     */
    private static toCamelCase(str: string): string {
        return str.charAt(0).toLowerCase() + str.slice(1);
    }

    /**
     * 必須参照のバリデーション
     * @param component コンポーネント
     * @param requiredRefs 必須参照の配列
     * @returns すべて接続されていれば true
     */
    public static validate(component: any, requiredRefs: string[]): boolean {
        let allConnected = true;

        requiredRefs.forEach(ref => {
            if (!component[ref]) {
                console.error(`[AutoReferenceConnector] Missing required reference: ${ref}`);
                allConnected = false;
            }
        });

        if (allConnected) {
            console.log(`[AutoReferenceConnector] All required references connected ✓`);
        }

        return allConnected;
    }

    /**
     * デバッグ: コンポーネントの接続状態を表示
     */
    public static debug(component: any): void {
        console.log(`[AutoReferenceConnector] Debug for ${component.constructor.name}:`);

        for (const key in component) {
            const value = component[key];
            if (value && typeof value === 'object') {
                if (value.constructor) {
                    console.log(`  ${key}: ${value.constructor.name}`);
                }
            }
        }
    }
}

/**
 * 使用例:
 *
 * @ccclass('MyComponent')
 * export class MyComponent extends Component {
 *     // これらのプロパティは自動的に接続される
 *     private titleLabel?: Label;
 *     private startButton?: Button;
 *     private iconSprite?: Sprite;
 *     private menuPanel?: Node;
 *
 *     onLoad() {
 *         // 自動接続
 *         AutoReferenceConnector.connect(this, this.node);
 *
 *         // バリデーション (オプション)
 *         AutoReferenceConnector.validate(this, [
 *             'titleLabel',
 *             'startButton'
 *         ]);
 *     }
 *
 *     start() {
 *         // 接続された参照を使用
 *         if (this.titleLabel) {
 *             this.titleLabel.string = 'Hello World';
 *         }
 *
 *         if (this.startButton) {
 *             this.startButton.node.on(Button.EventType.CLICK, this.onStartClicked, this);
 *         }
 *     }
 * }
 */
