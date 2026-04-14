import { _decorator, Component, Node, Label, Sprite, Prefab, instantiate, ScrollView, Layout } from 'cc';
import { DataManager } from '../core/DataManager';
import { EventManager } from '../core/EventManager';
import { CollectibleData, CollectibleCategory } from '../models/CollectibleData';
import { ShopItemData, ShopItemCategory } from '../models/ShopItemData';
const { ccclass, property } = _decorator;

/**
 * インベントリのカテゴリタブ
 */
export enum InventoryTab {
    ALL = 'all',
    FISH = 'fish',
    BUGS = 'bugs',
    MATERIALS = 'materials',
    FURNITURE = 'furniture',
    TOOLS = 'tools',
    MISC = 'misc',
}

/**
 * インベントリアイテムの表示データ
 */
interface InventoryItemDisplay {
    id: string;
    name: string;
    nameJP: string;
    description: string;
    descriptionJP: string;
    iconPath: string;
    count: number;
    category: string;
    sellPrice: number;
}

/**
 * インベントリUIコントローラー
 * プレイヤーの所持アイテムを表示・管理
 */
@ccclass('InventoryController')
export class InventoryController extends Component {
    // UI要素
    @property(ScrollView)
    public itemScrollView: ScrollView = null;

    @property(Node)
    public itemListContent: Node = null;

    @property(Prefab)
    public itemSlotPrefab: Prefab = null;

    // カテゴリタブボタン
    @property(Node)
    public allTabButton: Node = null;

    @property(Node)
    public fishTabButton: Node = null;

    @property(Node)
    public bugsTabButton: Node = null;

    @property(Node)
    public materialsTabButton: Node = null;

    @property(Node)
    public furnitureTabButton: Node = null;

    @property(Node)
    public toolsTabButton: Node = null;

    @property(Node)
    public miscTabButton: Node = null;

    // アイテム詳細パネル
    @property(Node)
    public itemDetailPanel: Node = null;

    @property(Label)
    public detailNameLabel: Label = null;

    @property(Label)
    public detailDescriptionLabel: Label = null;

    @property(Label)
    public detailCountLabel: Label = null;

    @property(Label)
    public detailPriceLabel: Label = null;

    @property(Sprite)
    public detailIconSprite: Sprite = null;

    // 統計情報
    @property(Label)
    public totalItemsLabel: Label = null;

    @property(Label)
    public totalSlotsLabel: Label = null;

    // 現在のタブ
    private _currentTab: InventoryTab = InventoryTab.ALL;

    // 表示中のアイテム
    private _displayedItems: InventoryItemDisplay[] = [];

    // 選択中のアイテム
    private _selectedItem: InventoryItemDisplay | null = null;

    /**
     * 初期化
     */
    onLoad(): void {
        console.log('[InventoryController] 初期化しました');

        // イベントをリッスン
        this.registerEventListeners();

        // アイテム詳細パネルを非表示
        if (this.itemDetailPanel) {
            this.itemDetailPanel.active = false;
        }

        // インベントリを更新
        this.refreshInventory();
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        // インベントリ変更時
        EventManager.instance.on('inventory_changed', this.onInventoryChanged, this);

        // アイテム購入/売却時
        EventManager.instance.on('item_purchased', this.onInventoryChanged, this);
        EventManager.instance.on('item_sold', this.onInventoryChanged, this);
    }

    /**
     * タブを変更
     */
    public switchTab(tab: InventoryTab): void {
        this._currentTab = tab;
        this.refreshInventory();

        // タブボタンの見た目を更新（実装は省略）
        console.log(`[InventoryController] タブ変更: ${tab}`);
    }

    /**
     * インベントリを更新
     */
    public refreshInventory(): void {
        // プレイヤーデータを取得
        const playerData = DataManager.instance.playerData;

        // アイテムリストをクリア
        this._displayedItems = [];

        // インベントリから表示アイテムを作成
        playerData.inventory.forEach((count, itemId) => {
            if (count <= 0) return;

            // アイテムデータを取得
            const collectible = DataManager.instance.getCollectibleById(itemId);
            const shopItem = DataManager.instance.getShopItemById?.(itemId);

            if (collectible) {
                // フィルタリング
                if (!this.matchesCurrentTab(collectible.category)) {
                    return;
                }

                this._displayedItems.push({
                    id: collectible.id,
                    name: collectible.name,
                    nameJP: collectible.nameJP,
                    description: collectible.description,
                    descriptionJP: collectible.descriptionJP,
                    iconPath: collectible.iconPath,
                    count,
                    category: collectible.category,
                    sellPrice: collectible.sellPrice,
                });
            } else if (shopItem) {
                // ショップアイテム
                if (!this.matchesCurrentTab(shopItem.category)) {
                    return;
                }

                this._displayedItems.push({
                    id: shopItem.id,
                    name: shopItem.name,
                    nameJP: shopItem.nameJP,
                    description: shopItem.description,
                    descriptionJP: shopItem.descriptionJP,
                    iconPath: shopItem.iconPath,
                    count,
                    category: shopItem.category,
                    sellPrice: shopItem.sellPrice,
                });
            }
        });

        // アイテムをソート（カテゴリ、名前順）
        this._displayedItems.sort((a, b) => {
            if (a.category !== b.category) {
                return a.category.localeCompare(b.category);
            }
            return a.nameJP.localeCompare(b.nameJP);
        });

        // UIを更新
        this.updateItemList();
        this.updateStatistics();
    }

    /**
     * アイテムが現在のタブに一致するかチェック
     */
    private matchesCurrentTab(category: string): boolean {
        if (this._currentTab === InventoryTab.ALL) {
            return true;
        }

        switch (this._currentTab) {
            case InventoryTab.FISH:
                return category === CollectibleCategory.FISH;
            case InventoryTab.BUGS:
                return category === CollectibleCategory.BUG;
            case InventoryTab.MATERIALS:
                return category === ShopItemCategory.MATERIAL;
            case InventoryTab.FURNITURE:
                return category === ShopItemCategory.FURNITURE || category === ShopItemCategory.DECORATION;
            case InventoryTab.TOOLS:
                return category === ShopItemCategory.TOOL;
            case InventoryTab.MISC:
                return category === ShopItemCategory.SPECIAL || category === ShopItemCategory.RECIPE;
            default:
                return true;
        }
    }

    /**
     * アイテムリストUIを更新
     */
    private updateItemList(): void {
        if (!this.itemListContent) {
            return;
        }

        // 既存のアイテムスロットを削除
        this.itemListContent.removeAllChildren();

        // アイテムスロットを作成
        this._displayedItems.forEach(item => {
            this.createItemSlot(item);
        });

        console.log(`[InventoryController] ${this._displayedItems.length}個のアイテムを表示しました`);
    }

    /**
     * アイテムスロットを作成
     */
    private createItemSlot(item: InventoryItemDisplay): void {
        if (!this.itemSlotPrefab || !this.itemListContent) {
            return;
        }

        const slotNode = instantiate(this.itemSlotPrefab);

        // アイテム情報を設定（子ノードのLabelを探して設定）
        const nameLabel = slotNode.getComponentInChildren(Label);
        if (nameLabel) {
            nameLabel.string = `${item.nameJP} x${item.count}`;
        }

        // クリックイベントを設定
        slotNode.on(Node.EventType.TOUCH_END, () => {
            this.onItemClicked(item);
        }, this);

        // リストに追加
        this.itemListContent.addChild(slotNode);
    }

    /**
     * アイテムがクリックされた時
     */
    private onItemClicked(item: InventoryItemDisplay): void {
        this._selectedItem = item;
        this.showItemDetail(item);
    }

    /**
     * アイテム詳細を表示
     */
    private showItemDetail(item: InventoryItemDisplay): void {
        if (!this.itemDetailPanel) {
            return;
        }

        this.itemDetailPanel.active = true;

        if (this.detailNameLabel) {
            this.detailNameLabel.string = item.nameJP;
        }

        if (this.detailDescriptionLabel) {
            this.detailDescriptionLabel.string = item.descriptionJP;
        }

        if (this.detailCountLabel) {
            this.detailCountLabel.string = `所持数: ${item.count}`;
        }

        if (this.detailPriceLabel) {
            this.detailPriceLabel.string = `売却価格: ${item.sellPrice}`;
        }

        // TODO: アイコン画像を読み込んで設定

        console.log(`[InventoryController] アイテム詳細を表示: ${item.nameJP}`);
    }

    /**
     * アイテム詳細パネルを閉じる
     */
    public closeItemDetail(): void {
        if (this.itemDetailPanel) {
            this.itemDetailPanel.active = false;
        }

        this._selectedItem = null;
    }

    /**
     * 統計情報を更新
     */
    private updateStatistics(): void {
        const playerData = DataManager.instance.playerData;

        // アイテム総数
        let totalItems = 0;
        playerData.inventory.forEach(count => {
            totalItems += count;
        });

        if (this.totalItemsLabel) {
            this.totalItemsLabel.string = `${totalItems}`;
        }

        // スロット数
        const usedSlots = playerData.inventory.size;
        const maxSlots = 500;  // 最大スロット数（仮）

        if (this.totalSlotsLabel) {
            this.totalSlotsLabel.string = `${usedSlots}/${maxSlots}`;
        }
    }

    /**
     * 選択中のアイテムを使用
     */
    public useSelectedItem(): void {
        if (!this._selectedItem) {
            console.warn('[InventoryController] アイテムが選択されていません');
            return;
        }

        // TODO: アイテムの種類に応じた処理
        console.log(`[InventoryController] アイテムを使用: ${this._selectedItem.nameJP}`);
    }

    /**
     * 選択中のアイテムを売却
     */
    public sellSelectedItem(): void {
        if (!this._selectedItem) {
            console.warn('[InventoryController] アイテムが選択されていません');
            return;
        }

        // TODO: ShopSystemと連携して売却
        console.log(`[InventoryController] アイテムを売却: ${this._selectedItem.nameJP}`);

        // 詳細パネルを閉じる
        this.closeItemDetail();
    }

    /**
     * インベントリ変更時
     */
    private onInventoryChanged(data: any): void {
        this.refreshInventory();
    }

    /**
     * クリーンアップ
     */
    onDestroy(): void {
        EventManager.instance.off('inventory_changed', this.onInventoryChanged);
        EventManager.instance.off('item_purchased', this.onInventoryChanged);
        EventManager.instance.off('item_sold', this.onInventoryChanged);

        console.log('[InventoryController] 破棄しました');
    }
}
