import { _decorator, Component, Node, Label, Sprite, ScrollView, Prefab, instantiate, ProgressBar, Button } from 'cc';
import { GameManager } from '../core/GameManager';
import { EventManager } from '../core/EventManager';
import { CollectibleData, CollectibleCategory, Rarity } from '../models/CollectibleData';
import { GodData } from '../models/GodData';
const { ccclass, property } = _decorator;

/**
 * 博物館のカテゴリタブ
 */
export enum MuseumTab {
    FISH = 'fish',
    BUGS = 'bugs',
    GODS = 'gods',
    STATS = 'stats',
}

/**
 * 博物館UIコントローラー
 * コレクションブック、図鑑、統計を表示
 */
@ccclass('MuseumUIController')
export class MuseumUIController extends Component {
    // カテゴリタブボタン
    @property(Button)
    public fishTabButton: Button = null;

    @property(Button)
    public bugsTabButton: Button = null;

    @property(Button)
    public godsTabButton: Button = null;

    @property(Button)
    public statsTabButton: Button = null;

    // コレクションリスト
    @property(ScrollView)
    public collectionScrollView: ScrollView = null;

    @property(Node)
    public collectionListContent: Node = null;

    @property(Prefab)
    public collectionEntryPrefab: Prefab = null;

    // アイテム詳細パネル
    @property(Node)
    public detailPanel: Node = null;

    @property(Sprite)
    public detailIconSprite: Sprite = null;

    @property(Label)
    public detailNameLabel: Label = null;

    @property(Label)
    public detailDescriptionLabel: Label = null;

    @property(Label)
    public detailCategoryLabel: Label = null;

    @property(Label)
    public detailRarityLabel: Label = null;

    @property(Label)
    public detailLocationLabel: Label = null;

    @property(Label)
    public detailSeasonLabel: Label = null;

    @property(Label)
    public detailCountLabel: Label = null;

    // 統計パネル
    @property(Node)
    public statsPanel: Node = null;

    @property(Label)
    public totalEntriesLabel: Label = null;

    @property(Label)
    public discoveredEntriesLabel: Label = null;

    @property(ProgressBar)
    public completionProgressBar: ProgressBar = null;

    @property(Label)
    public fishStatsLabel: Label = null;

    @property(Label)
    public bugStatsLabel: Label = null;

    @property(Label)
    public godStatsLabel: Label = null;

    // レアリティ別統計
    @property(Label)
    public commonCountLabel: Label = null;

    @property(Label)
    public uncommonCountLabel: Label = null;

    @property(Label)
    public rareCountLabel: Label = null;

    @property(Label)
    public veryRareCountLabel: Label = null;

    @property(Label)
    public legendaryCountLabel: Label = null;

    // 実績リスト
    @property(Node)
    public achievementsListContent: Node = null;

    @property(Prefab)
    public achievementEntryPrefab: Prefab = null;

    // 現在のタブ
    private _currentTab: MuseumTab = MuseumTab.FISH;

    // 選択中のエントリ
    private _selectedEntry: any = null;

    /**
     * 初期化
     */
    onLoad(): void {
        console.log('[MuseumUIController] 初期化しました');

        // イベントをリッスン
        this.registerEventListeners();

        // ボタンイベントを設定
        this.setupButtons();

        // 初期表示
        this.detailPanel.active = false;
        this.statsPanel.active = false;

        // 最初のタブを表示
        this.switchTab(MuseumTab.FISH);
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        EventManager.instance.on('museum_new_entry', this.onNewEntry, this);
        EventManager.instance.on('museum_new_god', this.onNewGod, this);
        EventManager.instance.on('achievement_unlocked', this.onAchievementUnlocked, this);
    }

    /**
     * ボタンイベントを設定
     */
    private setupButtons(): void {
        if (this.fishTabButton) {
            this.fishTabButton.node.on(Button.EventType.CLICK, () => {
                this.switchTab(MuseumTab.FISH);
            }, this);
        }

        if (this.bugsTabButton) {
            this.bugsTabButton.node.on(Button.EventType.CLICK, () => {
                this.switchTab(MuseumTab.BUGS);
            }, this);
        }

        if (this.godsTabButton) {
            this.godsTabButton.node.on(Button.EventType.CLICK, () => {
                this.switchTab(MuseumTab.GODS);
            }, this);
        }

        if (this.statsTabButton) {
            this.statsTabButton.node.on(Button.EventType.CLICK, () => {
                this.switchTab(MuseumTab.STATS);
            }, this);
        }
    }

    /**
     * タブを切り替え
     */
    public switchTab(tab: MuseumTab): void {
        this._currentTab = tab;

        console.log(`[MuseumUIController] タブ切り替え: ${tab}`);

        // パネルの表示/非表示を切り替え
        if (this.statsPanel) {
            this.statsPanel.active = (tab === MuseumTab.STATS);
        }

        if (this.collectionScrollView) {
            this.collectionScrollView.node.active = (tab !== MuseumTab.STATS);
        }

        // タブに応じてコンテンツを更新
        if (tab === MuseumTab.STATS) {
            this.showStats();
        } else {
            this.showCollection(tab);
        }

        // 詳細パネルを閉じる
        this.closeDetailPanel();
    }

    /**
     * コレクションリストを表示
     */
    private showCollection(tab: MuseumTab): void {
        if (!this.collectionListContent) {
            return;
        }

        // 既存のエントリを削除
        this.collectionListContent.removeAllChildren();

        const museumSystem = GameManager.instance.museumSystem;

        if (tab === MuseumTab.FISH) {
            const collection = museumSystem.getCategoryCollection(CollectibleCategory.FISH);
            this.populateCollectionList(collection);
        } else if (tab === MuseumTab.BUGS) {
            const collection = museumSystem.getCategoryCollection(CollectibleCategory.BUG);
            this.populateCollectionList(collection);
        } else if (tab === MuseumTab.GODS) {
            const gods = museumSystem.getGodCollection();
            this.populateGodList(gods);
        }
    }

    /**
     * 採集物リストを生成
     */
    private populateCollectionList(collection: { collectible: CollectibleData, discovered: boolean, count: number }[]): void {
        collection.forEach(entry => {
            this.createCollectionEntry(entry);
        });

        console.log(`[MuseumUIController] ${collection.length}個のエントリを表示しました`);
    }

    /**
     * 神リストを生成
     */
    private populateGodList(gods: { god: GodData, discovered: boolean, friendship: number }[]): void {
        gods.forEach(entry => {
            this.createGodEntry(entry);
        });

        console.log(`[MuseumUIController] ${gods.length}個の神を表示しました`);
    }

    /**
     * 採集物エントリを作成
     */
    private createCollectionEntry(entry: { collectible: CollectibleData, discovered: boolean, count: number }): void {
        if (!this.collectionEntryPrefab || !this.collectionListContent) {
            return;
        }

        const entryNode = instantiate(this.collectionEntryPrefab);

        // エントリ情報を設定
        const nameLabel = entryNode.getChildByName('NameLabel')?.getComponent(Label);
        if (nameLabel) {
            if (entry.discovered) {
                nameLabel.string = entry.collectible.nameJP;
            } else {
                nameLabel.string = '???';
            }
        }

        // アイコン設定（TODO: スプライト読み込み）
        const iconSprite = entryNode.getChildByName('Icon')?.getComponent(Sprite);
        if (iconSprite && !entry.discovered) {
            // 未発見の場合はシルエット表示
            iconSprite.grayscale = true;
        }

        // カウント表示
        const countLabel = entryNode.getChildByName('CountLabel')?.getComponent(Label);
        if (countLabel && entry.discovered) {
            countLabel.string = `x${entry.count}`;
        }

        // クリックイベント
        entryNode.on(Node.EventType.TOUCH_END, () => {
            if (entry.discovered) {
                this.showCollectibleDetail(entry.collectible, entry.count);
            }
        }, this);

        this.collectionListContent.addChild(entryNode);
    }

    /**
     * 神エントリを作成
     */
    private createGodEntry(entry: { god: GodData, discovered: boolean, friendship: number }): void {
        if (!this.collectionEntryPrefab || !this.collectionListContent) {
            return;
        }

        const entryNode = instantiate(this.collectionEntryPrefab);

        // 神情報を設定
        const nameLabel = entryNode.getChildByName('NameLabel')?.getComponent(Label);
        if (nameLabel) {
            if (entry.discovered) {
                nameLabel.string = entry.god.nameJP;
            } else {
                nameLabel.string = '???';
            }
        }

        // 友好度表示
        const friendshipLabel = entryNode.getChildByName('FriendshipLabel')?.getComponent(Label);
        if (friendshipLabel && entry.discovered) {
            friendshipLabel.string = `友好度: ${entry.friendship}`;
        }

        // クリックイベント
        entryNode.on(Node.EventType.TOUCH_END, () => {
            if (entry.discovered) {
                this.showGodDetail(entry.god, entry.friendship);
            }
        }, this);

        this.collectionListContent.addChild(entryNode);
    }

    /**
     * 採集物詳細を表示
     */
    private showCollectibleDetail(collectible: CollectibleData, count: number): void {
        if (!this.detailPanel) {
            return;
        }

        this.detailPanel.active = true;

        if (this.detailNameLabel) {
            this.detailNameLabel.string = collectible.nameJP;
        }

        if (this.detailDescriptionLabel) {
            this.detailDescriptionLabel.string = collectible.descriptionJP;
        }

        if (this.detailCategoryLabel) {
            const categoryNames = {
                [CollectibleCategory.FISH]: '魚',
                [CollectibleCategory.BUG]: '虫',
            };
            this.detailCategoryLabel.string = `種類: ${categoryNames[collectible.category]}`;
        }

        if (this.detailRarityLabel) {
            const rarityNames = {
                [Rarity.COMMON]: 'よくある',
                [Rarity.UNCOMMON]: 'めずらしい',
                [Rarity.RARE]: 'レア',
                [Rarity.VERY_RARE]: '超レア',
                [Rarity.LEGENDARY]: '伝説',
            };
            this.detailRarityLabel.string = `レア度: ${rarityNames[collectible.rarity]}`;
        }

        if (this.detailCountLabel) {
            this.detailCountLabel.string = `捕獲数: ${count}`;
        }

        // 出現条件情報
        const conditions = collectible.spawnConditions;
        if (this.detailSeasonLabel && conditions.seasons) {
            const seasonNames = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' };
            const seasons = conditions.seasons.map(s => seasonNames[s] || s).join('、');
            this.detailSeasonLabel.string = `季節: ${seasons}`;
        }

        if (this.detailLocationLabel && conditions.locations) {
            this.detailLocationLabel.string = `場所: ${conditions.locations.join('、')}`;
        }

        console.log(`[MuseumUIController] 詳細表示: ${collectible.nameJP}`);
    }

    /**
     * 神詳細を表示
     */
    private showGodDetail(god: GodData, friendship: number): void {
        if (!this.detailPanel) {
            return;
        }

        this.detailPanel.active = true;

        if (this.detailNameLabel) {
            this.detailNameLabel.string = god.nameJP;
        }

        if (this.detailDescriptionLabel) {
            this.detailDescriptionLabel.string = god.descriptionJP;
        }

        if (this.detailCategoryLabel) {
            this.detailCategoryLabel.string = `属性: ${god.domain}`;
        }

        if (this.detailCountLabel) {
            this.detailCountLabel.string = `友好度: ${friendship}`;
        }

        console.log(`[MuseumUIController] 神詳細表示: ${god.nameJP}`);
    }

    /**
     * 統計を表示
     */
    private showStats(): void {
        const museumSystem = GameManager.instance.museumSystem;
        const overallStats = museumSystem.getOverallStats();

        // 全体統計
        if (this.totalEntriesLabel) {
            this.totalEntriesLabel.string = `${overallStats.totalEntries}`;
        }

        if (this.discoveredEntriesLabel) {
            this.discoveredEntriesLabel.string = `${overallStats.discoveredEntries}`;
        }

        if (this.completionProgressBar) {
            this.completionProgressBar.progress = overallStats.completionRate / 100;
        }

        // カテゴリ別統計
        const fishStats = museumSystem.getFishStats();
        const bugStats = museumSystem.getBugStats();
        const godStats = museumSystem.getGodStats();

        if (this.fishStatsLabel && fishStats) {
            this.fishStatsLabel.string = `魚: ${fishStats.discoveredSpecies}/${fishStats.totalSpecies} (${fishStats.completionRate.toFixed(1)}%)`;
        }

        if (this.bugStatsLabel && bugStats) {
            this.bugStatsLabel.string = `虫: ${bugStats.discoveredSpecies}/${bugStats.totalSpecies} (${bugStats.completionRate.toFixed(1)}%)`;
        }

        if (this.godStatsLabel && godStats) {
            this.godStatsLabel.string = `神: ${godStats.discoveredSpecies}/${godStats.totalSpecies} (${godStats.completionRate.toFixed(1)}%)`;
        }

        // レアリティ別統計（魚と虫を合算）
        if (fishStats && bugStats) {
            const combinedRarity = {
                [Rarity.COMMON]: { total: 0, discovered: 0 },
                [Rarity.UNCOMMON]: { total: 0, discovered: 0 },
                [Rarity.RARE]: { total: 0, discovered: 0 },
                [Rarity.VERY_RARE]: { total: 0, discovered: 0 },
                [Rarity.LEGENDARY]: { total: 0, discovered: 0 },
            };

            Object.keys(combinedRarity).forEach(rarity => {
                combinedRarity[rarity].total =
                    (fishStats.byRarity[rarity]?.total || 0) +
                    (bugStats.byRarity[rarity]?.total || 0);
                combinedRarity[rarity].discovered =
                    (fishStats.byRarity[rarity]?.discovered || 0) +
                    (bugStats.byRarity[rarity]?.discovered || 0);
            });

            if (this.commonCountLabel) {
                const data = combinedRarity[Rarity.COMMON];
                this.commonCountLabel.string = `${data.discovered}/${data.total}`;
            }

            if (this.uncommonCountLabel) {
                const data = combinedRarity[Rarity.UNCOMMON];
                this.uncommonCountLabel.string = `${data.discovered}/${data.total}`;
            }

            if (this.rareCountLabel) {
                const data = combinedRarity[Rarity.RARE];
                this.rareCountLabel.string = `${data.discovered}/${data.total}`;
            }

            if (this.veryRareCountLabel) {
                const data = combinedRarity[Rarity.VERY_RARE];
                this.veryRareCountLabel.string = `${data.discovered}/${data.total}`;
            }

            if (this.legendaryCountLabel) {
                const data = combinedRarity[Rarity.LEGENDARY];
                this.legendaryCountLabel.string = `${data.discovered}/${data.total}`;
            }
        }

        console.log('[MuseumUIController] 統計を表示しました');
    }

    /**
     * 詳細パネルを閉じる
     */
    public closeDetailPanel(): void {
        if (this.detailPanel) {
            this.detailPanel.active = false;
        }

        this._selectedEntry = null;
    }

    /**
     * 新規エントリ追加時
     */
    private onNewEntry(data: any): void {
        // 現在のタブを再描画
        this.showCollection(this._currentTab);
    }

    /**
     * 新規神発見時
     */
    private onNewGod(data: any): void {
        // 現在のタブを再描画
        if (this._currentTab === MuseumTab.GODS) {
            this.showCollection(this._currentTab);
        }
    }

    /**
     * 実績アンロック時
     */
    private onAchievementUnlocked(data: any): void {
        // 統計タブを再描画
        if (this._currentTab === MuseumTab.STATS) {
            this.showStats();
        }
    }

    /**
     * クリーンアップ
     */
    onDestroy(): void {
        EventManager.instance.off('museum_new_entry', this.onNewEntry);
        EventManager.instance.off('museum_new_god', this.onNewGod);
        EventManager.instance.off('achievement_unlocked', this.onAchievementUnlocked);

        console.log('[MuseumUIController] 破棄しました');
    }
}
