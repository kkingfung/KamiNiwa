import { _decorator, Component, Node } from 'cc';
import { EventManager } from '../core/EventManager';
const { ccclass, property } = _decorator;

/**
 * UI画面の種類
 */
export enum UIScreen {
    NONE = 'none',
    MAIN_MENU = 'main_menu',
    HUD = 'hud',
    INVENTORY = 'inventory',
    MUSEUM = 'museum',
    SHOP = 'shop',
    CRAFTING = 'crafting',
    QUEST_LOG = 'quest_log',
    DIALOGUE = 'dialogue',
    GARDEN_EDITOR = 'garden_editor',
    PAUSE_MENU = 'pause_menu',
    SETTINGS = 'settings',
}

/**
 * UI画面の情報
 */
interface UIScreenInfo {
    node: Node;
    isActive: boolean;
    isPersistent: boolean;  // 他の画面と重ねて表示できるか
}

/**
 * UIマネージャー
 * ゲーム全体のUI画面遷移と状態管理を担当
 */
@ccclass('UIManager')
export class UIManager extends Component {
    private static _instance: UIManager = null;

    // UI画面のマップ
    private _screens: Map<UIScreen, UIScreenInfo> = new Map();

    // 現在アクティブな画面
    private _currentScreen: UIScreen = UIScreen.NONE;

    // 画面履歴（戻るボタン用）
    private _screenHistory: UIScreen[] = [];

    // UI画面のノード参照
    @property(Node)
    public mainMenuNode: Node = null;

    @property(Node)
    public hudNode: Node = null;

    @property(Node)
    public inventoryNode: Node = null;

    @property(Node)
    public museumNode: Node = null;

    @property(Node)
    public shopNode: Node = null;

    @property(Node)
    public craftingNode: Node = null;

    @property(Node)
    public questLogNode: Node = null;

    @property(Node)
    public dialogueNode: Node = null;

    @property(Node)
    public gardenEditorNode: Node = null;

    @property(Node)
    public pauseMenuNode: Node = null;

    @property(Node)
    public settingsNode: Node = null;

    public static get instance(): UIManager {
        return this._instance;
    }

    /**
     * 初期化
     */
    onLoad(): void {
        if (UIManager._instance) {
            console.warn('[UIManager] Instance already exists. Destroying duplicate.');
            this.node.destroy();
            return;
        }

        UIManager._instance = this;

        console.log('[UIManager] 初期化しました');

        // UI画面を登録
        this.registerScreens();

        // イベントをリッスン
        this.registerEventListeners();

        // 初期画面を表示（HUD）
        this.showScreen(UIScreen.HUD, false);
    }

    /**
     * UI画面を登録
     */
    private registerScreens(): void {
        if (this.mainMenuNode) {
            this._screens.set(UIScreen.MAIN_MENU, {
                node: this.mainMenuNode,
                isActive: false,
                isPersistent: false,
            });
            this.mainMenuNode.active = false;
        }

        if (this.hudNode) {
            this._screens.set(UIScreen.HUD, {
                node: this.hudNode,
                isActive: false,
                isPersistent: true,  // HUDは常に表示
            });
            this.hudNode.active = false;
        }

        if (this.inventoryNode) {
            this._screens.set(UIScreen.INVENTORY, {
                node: this.inventoryNode,
                isActive: false,
                isPersistent: false,
            });
            this.inventoryNode.active = false;
        }

        if (this.museumNode) {
            this._screens.set(UIScreen.MUSEUM, {
                node: this.museumNode,
                isActive: false,
                isPersistent: false,
            });
            this.museumNode.active = false;
        }

        if (this.shopNode) {
            this._screens.set(UIScreen.SHOP, {
                node: this.shopNode,
                isActive: false,
                isPersistent: false,
            });
            this.shopNode.active = false;
        }

        if (this.craftingNode) {
            this._screens.set(UIScreen.CRAFTING, {
                node: this.craftingNode,
                isActive: false,
                isPersistent: false,
            });
            this.craftingNode.active = false;
        }

        if (this.questLogNode) {
            this._screens.set(UIScreen.QUEST_LOG, {
                node: this.questLogNode,
                isActive: false,
                isPersistent: false,
            });
            this.questLogNode.active = false;
        }

        if (this.dialogueNode) {
            this._screens.set(UIScreen.DIALOGUE, {
                node: this.dialogueNode,
                isActive: false,
                isPersistent: true,  // ダイアログは他の画面の上に表示
            });
            this.dialogueNode.active = false;
        }

        if (this.gardenEditorNode) {
            this._screens.set(UIScreen.GARDEN_EDITOR, {
                node: this.gardenEditorNode,
                isActive: false,
                isPersistent: false,
            });
            this.gardenEditorNode.active = false;
        }

        if (this.pauseMenuNode) {
            this._screens.set(UIScreen.PAUSE_MENU, {
                node: this.pauseMenuNode,
                isActive: false,
                isPersistent: true,  // ポーズメニューは他の画面の上に表示
            });
            this.pauseMenuNode.active = false;
        }

        if (this.settingsNode) {
            this._screens.set(UIScreen.SETTINGS, {
                node: this.settingsNode,
                isActive: false,
                isPersistent: false,
            });
            this.settingsNode.active = false;
        }

        console.log(`[UIManager] ${this._screens.size}個のUI画面を登録しました`);
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        // ダイアログ開始/終了
        EventManager.instance.on('dialogue_started', this.onDialogueStarted, this);
        EventManager.instance.on('dialogue_ended', this.onDialogueEnded, this);

        // ショップ開店/閉店
        EventManager.instance.on('merchant_arrived', this.onMerchantArrived, this);
        EventManager.instance.on('merchant_departed', this.onMerchantDeparted, this);
    }

    /**
     * UI画面を表示
     * @param screen 表示する画面
     * @param addToHistory 履歴に追加するか
     */
    public showScreen(screen: UIScreen, addToHistory: boolean = true): void {
        const screenInfo = this._screens.get(screen);

        if (!screenInfo) {
            console.warn(`[UIManager] 画面が見つかりません: ${screen}`);
            return;
        }

        // 履歴に追加
        if (addToHistory && this._currentScreen !== UIScreen.NONE) {
            this._screenHistory.push(this._currentScreen);
        }

        // 非永続的な画面を非表示
        if (!screenInfo.isPersistent) {
            this._screens.forEach((info, key) => {
                if (!info.isPersistent && info.isActive) {
                    info.node.active = false;
                    info.isActive = false;
                }
            });
        }

        // 新しい画面を表示
        screenInfo.node.active = true;
        screenInfo.isActive = true;
        this._currentScreen = screen;

        console.log(`[UIManager] 画面を表示: ${screen}`);

        EventManager.instance.emit('screen_changed', screen);
    }

    /**
     * 現在の画面を非表示にして前の画面に戻る
     */
    public goBack(): void {
        if (this._screenHistory.length === 0) {
            console.warn('[UIManager] 戻る画面がありません');
            return;
        }

        const previousScreen = this._screenHistory.pop();
        this.showScreen(previousScreen, false);
    }

    /**
     * UI画面を非表示
     */
    public hideScreen(screen: UIScreen): void {
        const screenInfo = this._screens.get(screen);

        if (!screenInfo) {
            console.warn(`[UIManager] 画面が見つかりません: ${screen}`);
            return;
        }

        screenInfo.node.active = false;
        screenInfo.isActive = false;

        console.log(`[UIManager] 画面を非表示: ${screen}`);
    }

    /**
     * すべてのUI画面を非表示
     */
    public hideAllScreens(): void {
        this._screens.forEach(info => {
            info.node.active = false;
            info.isActive = false;
        });

        this._currentScreen = UIScreen.NONE;
        this._screenHistory = [];

        console.log('[UIManager] すべての画面を非表示にしました');
    }

    /**
     * 現在の画面を取得
     */
    public getCurrentScreen(): UIScreen {
        return this._currentScreen;
    }

    /**
     * 画面がアクティブかチェック
     */
    public isScreenActive(screen: UIScreen): boolean {
        const screenInfo = this._screens.get(screen);
        return screenInfo ? screenInfo.isActive : false;
    }

    /**
     * インベントリを開く
     */
    public openInventory(): void {
        this.showScreen(UIScreen.INVENTORY);
    }

    /**
     * 博物館を開く
     */
    public openMuseum(): void {
        this.showScreen(UIScreen.MUSEUM);
    }

    /**
     * ショップを開く
     */
    public openShop(): void {
        this.showScreen(UIScreen.SHOP);
    }

    /**
     * クラフトメニューを開く
     */
    public openCrafting(): void {
        this.showScreen(UIScreen.CRAFTING);
    }

    /**
     * クエストログを開く
     */
    public openQuestLog(): void {
        this.showScreen(UIScreen.QUEST_LOG);
    }

    /**
     * 庭園編集モードを開く
     */
    public openGardenEditor(): void {
        this.showScreen(UIScreen.GARDEN_EDITOR);
    }

    /**
     * ポーズメニューを開く
     */
    public openPauseMenu(): void {
        this.showScreen(UIScreen.PAUSE_MENU);
    }

    /**
     * 設定画面を開く
     */
    public openSettings(): void {
        this.showScreen(UIScreen.SETTINGS);
    }

    /**
     * ダイアログが開始された時
     */
    private onDialogueStarted(data: any): void {
        this.showScreen(UIScreen.DIALOGUE, false);
    }

    /**
     * ダイアログが終了した時
     */
    private onDialogueEnded(data: any): void {
        this.hideScreen(UIScreen.DIALOGUE);
    }

    /**
     * 行商人が到着した時
     */
    private onMerchantArrived(data: any): void {
        // 通知を表示（今は簡易実装）
        console.log('[UIManager] 行商人が到着しました！');
    }

    /**
     * 行商人が出発した時
     */
    private onMerchantDeparted(): void {
        // ショップ画面が開いていたら閉じる
        if (this.isScreenActive(UIScreen.SHOP)) {
            this.goBack();
        }
    }

    /**
     * クリーンアップ
     */
    onDestroy(): void {
        EventManager.instance.off('dialogue_started', this.onDialogueStarted);
        EventManager.instance.off('dialogue_ended', this.onDialogueEnded);
        EventManager.instance.off('merchant_arrived', this.onMerchantArrived);
        EventManager.instance.off('merchant_departed', this.onMerchantDeparted);

        if (UIManager._instance === this) {
            UIManager._instance = null;
        }

        console.log('[UIManager] 破棄しました');
    }
}
