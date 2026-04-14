import { _decorator } from 'cc';
import { DataManager } from '../core/DataManager';
import { EventManager } from '../core/EventManager';
import { CollectibleData, CollectibleCategory, Rarity } from '../models/CollectibleData';
import { GodData } from '../models/GodData';
const { ccclass } = _decorator;

/**
 * コレクションの統計情報
 */
interface CollectionStats {
    totalSpecies: number;        // 総種類数
    discoveredSpecies: number;   // 発見済み種類数
    completionRate: number;      // 完成率（0-100）
    byRarity: {
        [key in Rarity]: {
            total: number;
            discovered: number;
        }
    };
}

/**
 * 博物館システム
 * コレクションブック、図鑑、実績を管理
 */
@ccclass('MuseumSystem')
export class MuseumSystem {
    // カテゴリ別の統計
    private _fishStats: CollectionStats | null = null;
    private _bugStats: CollectionStats | null = null;
    private _godStats: CollectionStats | null = null;

    // 新規発見フラグ（UI表示用）
    private _newDiscoveries: Set<string> = new Set();

    /**
     * 初期化
     */
    public initialize(): void {
        console.log('[MuseumSystem] 初期化しました');

        // 統計を計算
        this.calculateStats();

        // イベントをリッスン
        this.registerEventListeners();
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        // 新しい採集物を発見した時
        EventManager.instance.on('collectible_discovered', this.onCollectibleDiscovered, this);

        // 新しい神を発見した時
        EventManager.instance.on('god_discovered', this.onGodDiscovered, this);
    }

    /**
     * 採集物を発見した時
     */
    private onCollectibleDiscovered(data: any): void {
        const collectible = data.collectible as CollectibleData;

        console.log(`[MuseumSystem] 新発見！ ${collectible.nameJP} (${collectible.category})`);

        // 新規発見リストに追加
        this._newDiscoveries.add(collectible.id);

        // 統計を再計算
        this.calculateStats();

        // 実績チェック
        this.checkAchievements();

        // UI通知イベント
        EventManager.instance.emit('museum_new_entry', {
            collectible,
            category: collectible.category,
        });
    }

    /**
     * 神を発見した時
     */
    private onGodDiscovered(god: GodData): void {
        console.log(`[MuseumSystem] 新しい神を発見！ ${god.nameJP}`);

        this._newDiscoveries.add(god.id);
        this.calculateStats();
        this.checkAchievements();

        EventManager.instance.emit('museum_new_god', { god });
    }

    /**
     * 統計を計算
     */
    private calculateStats(): void {
        const playerData = DataManager.instance.playerData;

        // 魚の統計
        this._fishStats = this.calculateCategoryStats(CollectibleCategory.FISH);

        // 虫の統計
        this._bugStats = this.calculateCategoryStats(CollectibleCategory.BUG);

        // 神の統計
        this._godStats = this.calculateGodStats();
    }

    /**
     * カテゴリごとの統計を計算
     */
    private calculateCategoryStats(category: CollectibleCategory): CollectionStats {
        const allCollectibles = DataManager.instance.getAllCollectibles()
            .filter(c => c.category === category);

        const playerData = DataManager.instance.playerData;
        const discovered = allCollectibles.filter(c =>
            playerData.discoveredCollectibles.includes(c.id)
        );

        // レアリティ別の統計
        const byRarity: any = {};

        Object.values(Rarity).forEach(rarity => {
            const total = allCollectibles.filter(c => c.rarity === rarity).length;
            const discoveredCount = discovered.filter(c => c.rarity === rarity).length;

            byRarity[rarity] = {
                total,
                discovered: discoveredCount,
            };
        });

        return {
            totalSpecies: allCollectibles.length,
            discoveredSpecies: discovered.length,
            completionRate: allCollectibles.length > 0
                ? (discovered.length / allCollectibles.length) * 100
                : 0,
            byRarity,
        };
    }

    /**
     * 神の統計を計算
     */
    private calculateGodStats(): CollectionStats {
        const allGods = DataManager.instance.getAllGods();
        const playerData = DataManager.instance.playerData;
        const discovered = allGods.filter(g => playerData.discoveredGods.includes(g.id));

        // 神はレアリティで分類
        const byRarity: any = {};

        Object.values(Rarity).forEach(rarity => {
            const total = allGods.filter(g => g.rarity === rarity).length;
            const discoveredCount = discovered.filter(g => g.rarity === rarity).length;

            byRarity[rarity] = {
                total,
                discovered: discoveredCount,
            };
        });

        return {
            totalSpecies: allGods.length,
            discoveredSpecies: discovered.length,
            completionRate: allGods.length > 0
                ? (discovered.length / allGods.length) * 100
                : 0,
            byRarity,
        };
    }

    /**
     * 実績をチェック
     */
    private checkAchievements(): void {
        // 魚コンプリート
        if (this._fishStats && this._fishStats.completionRate === 100) {
            this.unlockAchievement('fish_master', '魚類マスター');
        }

        // 虫コンプリート
        if (this._bugStats && this._bugStats.completionRate === 100) {
            this.unlockAchievement('bug_master', '虫類マスター');
        }

        // 神コンプリート
        if (this._godStats && this._godStats.completionRate === 100) {
            this.unlockAchievement('god_collector', '神様コレクター');
        }

        // すべてコンプリート
        if (this._fishStats?.completionRate === 100 &&
            this._bugStats?.completionRate === 100 &&
            this._godStats?.completionRate === 100) {
            this.unlockAchievement('complete_collection', 'コンプリートコレクター');
        }

        // 伝説の採集物を発見
        const playerData = DataManager.instance.playerData;
        const legendaryCollectibles = DataManager.instance.getAllCollectibles()
            .filter(c => c.rarity === Rarity.LEGENDARY &&
                playerData.discoveredCollectibles.includes(c.id));

        if (legendaryCollectibles.length >= 1) {
            this.unlockAchievement('first_legendary', '伝説の発見者');
        }

        if (legendaryCollectibles.length >= 5) {
            this.unlockAchievement('legendary_hunter', '伝説のハンター');
        }
    }

    /**
     * 実績をアンロック
     */
    private unlockAchievement(achievementId: string, achievementName: string): void {
        const playerData = DataManager.instance.playerData;

        // すでにアンロック済みかチェック
        if (playerData.achievements.includes(achievementId)) {
            return;
        }

        playerData.achievements.push(achievementId);

        console.log(`[MuseumSystem] 実績アンロック: ${achievementName}`);

        EventManager.instance.emit('achievement_unlocked', {
            id: achievementId,
            name: achievementName,
        });
    }

    /**
     * 採集物の詳細情報を取得
     */
    public getCollectibleInfo(collectibleId: string): {
        data: CollectibleData | null;
        discovered: boolean;
        count: number;
    } {
        const collectible = DataManager.instance.getCollectibleById(collectibleId);
        const playerData = DataManager.instance.playerData;

        return {
            data: collectible,
            discovered: collectible ? playerData.discoveredCollectibles.includes(collectible.id) : false,
            count: playerData.getInventoryCount(collectibleId),
        };
    }

    /**
     * 神の詳細情報を取得
     */
    public getGodInfo(godId: string): {
        data: GodData | null;
        discovered: boolean;
        friendship: number;
    } {
        const god = DataManager.instance.getGodById(godId);
        const playerData = DataManager.instance.playerData;

        return {
            data: god,
            discovered: god ? playerData.discoveredGods.includes(god.id) : false,
            friendship: playerData.godFriendship.get(godId) || 0,
        };
    }

    /**
     * カテゴリの図鑑リストを取得
     */
    public getCategoryCollection(category: CollectibleCategory): {
        collectible: CollectibleData;
        discovered: boolean;
        count: number;
    }[] {
        const allCollectibles = DataManager.instance.getAllCollectibles()
            .filter(c => c.category === category);

        const playerData = DataManager.instance.playerData;

        return allCollectibles.map(collectible => ({
            collectible,
            discovered: playerData.discoveredCollectibles.includes(collectible.id),
            count: playerData.getInventoryCount(collectible.id),
        }));
    }

    /**
     * 神のリストを取得
     */
    public getGodCollection(): {
        god: GodData;
        discovered: boolean;
        friendship: number;
    }[] {
        const allGods = DataManager.instance.getAllGods();
        const playerData = DataManager.instance.playerData;

        return allGods.map(god => ({
            god,
            discovered: playerData.discoveredGods.includes(god.id),
            friendship: playerData.godFriendship.get(god.id) || 0,
        }));
    }

    /**
     * 統計を取得
     */
    public getFishStats(): CollectionStats | null {
        return this._fishStats;
    }

    public getBugStats(): CollectionStats | null {
        return this._bugStats;
    }

    public getGodStats(): CollectionStats | null {
        return this._godStats;
    }

    /**
     * 全体の統計を取得
     */
    public getOverallStats(): {
        totalEntries: number;
        discoveredEntries: number;
        completionRate: number;
    } {
        const totalEntries =
            (this._fishStats?.totalSpecies || 0) +
            (this._bugStats?.totalSpecies || 0) +
            (this._godStats?.totalSpecies || 0);

        const discoveredEntries =
            (this._fishStats?.discoveredSpecies || 0) +
            (this._bugStats?.discoveredSpecies || 0) +
            (this._godStats?.discoveredSpecies || 0);

        return {
            totalEntries,
            discoveredEntries,
            completionRate: totalEntries > 0
                ? (discoveredEntries / totalEntries) * 100
                : 0,
        };
    }

    /**
     * 新規発見をクリア（UI表示後に呼ぶ）
     */
    public clearNewDiscoveries(): void {
        this._newDiscoveries.clear();
    }

    /**
     * 新規発見があるかチェック
     */
    public hasNewDiscoveries(): boolean {
        return this._newDiscoveries.size > 0;
    }

    /**
     * 寄贈可能なアイテムを取得
     */
    public getDonateableItems(): CollectibleData[] {
        const playerData = DataManager.instance.playerData;
        const discovered = playerData.discoveredCollectibles;

        // 発見済みで、インベントリにあるアイテム
        return Array.from(playerData.inventory.keys())
            .filter(itemId => discovered.includes(itemId))
            .map(itemId => DataManager.instance.getCollectibleById(itemId))
            .filter(c => c !== null) as CollectibleData[];
    }

    /**
     * アイテムを寄贈（売却）
     */
    public donateItem(collectibleId: string, amount: number = 1): boolean {
        const playerData = DataManager.instance.playerData;
        const collectible = DataManager.instance.getCollectibleById(collectibleId);

        if (!collectible) {
            console.warn('[MuseumSystem] 採集物が見つかりません');
            return false;
        }

        // インベントリから消費
        if (!playerData.consumeFromInventory(collectibleId, amount)) {
            console.warn('[MuseumSystem] アイテムが不足しています');
            return false;
        }

        // 売却価格を付与
        const totalPrice = collectible.sellPrice * amount;
        playerData.purificationPoints += totalPrice;

        console.log(`[MuseumSystem] ${collectible.nameJP} x${amount} を寄贈しました（+${totalPrice}コイン）`);

        EventManager.instance.emit('item_donated', {
            collectible,
            amount,
            price: totalPrice,
        });

        return true;
    }

    /**
     * クリーンアップ
     */
    public dispose(): void {
        EventManager.instance.off('collectible_discovered', this.onCollectibleDiscovered);
        EventManager.instance.off('god_discovered', this.onGodDiscovered);

        this._newDiscoveries.clear();

        console.log('[MuseumSystem] 破棄しました');
    }
}
