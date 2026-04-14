import { _decorator } from 'cc';
import { GodData, GodType, GodRarity, GodVisitState } from '../models/GodData';
import { EventManager } from '../core/EventManager';
import { DataManager } from '../core/DataManager';
import { TimeManager } from '../core/TimeManager';
const { ccclass } = _decorator;

/**
 * 訪問中の神の情報
 */
interface VisitingGod {
    godId: string;
    arrivalTime: number;      // 到着時刻（Unix timestamp）
    departureTime: number;    // 出発予定時刻
    location: { x: number, y: number };  // 庭園内の位置
}

/**
 * 神コレクションシステム
 * 神の訪問、発見、友好度、報酬を管理
 */
@ccclass('GodCollectionSystem')
export class GodCollectionSystem {
    // 神データベース
    private _godDatabase: Map<string, GodData> = new Map();

    // 現在訪問中の神
    private _visitingGods: Map<string, VisitingGod> = new Map();

    // 最後の訪問チェック時刻
    private _lastVisitCheckTime: number = 0;

    // 訪問チェック間隔（秒）
    private _visitCheckInterval: number = 300;  // 5分ごと

    /**
     * 初期化
     */
    public initialize(): void {
        console.log('[GodCollectionSystem] 初期化しました');

        // サンプル神データを作成
        this.createSampleGods();

        // プレイヤーデータから復元
        this.loadFromPlayerData();

        // イベントをリッスン
        this.registerEventListeners();
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        EventManager.instance.on('offering_presented', this.onOfferingPresented, this);
        EventManager.instance.on('new_day', this.onNewDay, this);
    }

    /**
     * サンプル神データを作成
     */
    private createSampleGods(): void {
        const gods: GodData[] = [];

        // 山神 - 白銀（Shirogane）
        gods.push(GodData.fromJSON({
            id: 'shirogane',
            name: 'Shirogane',
            nameJP: '白銀',
            description: 'Mountain god who appears as a white wolf',
            type: GodType.MOUNTAIN,
            rarity: GodRarity.UNCOMMON,
            iconPath: 'textures/gods/shirogane_icon',
            spritePath: 'textures/gods/shirogane',
            attractionRequirements: {
                minPurityLevel: 10,
                requiredGardenFeatures: [],
                minPlayerLevel: 1,
            },
            favoriteOfferings: ['dango', 'mochi'],
            visitSettings: {
                visitDuration: 600,  // 10分
                visitCooldown: 7200,  // 2時間
                attractionChance: 0.3,
            },
            visitRewards: {
                purificationPoints: 20,
                divineEssence: 2,
                possibleResources: [
                    { resourceId: 'moonstone', amount: 1 },
                ],
            },
            friendshipSettings: {
                maxFriendship: 100,
                friendshipPerVisit: 2,
                friendshipPerOffering: 10,
            },
            storyChapters: ['shirogane_ch1', 'shirogane_ch2'],
        }));

        // 河神 - 瑞希（Mizuki）
        gods.push(GodData.fromJSON({
            id: 'mizuki',
            name: 'Mizuki',
            nameJP: '瑞希',
            description: 'River goddess with a playful nature',
            type: GodType.RIVER,
            rarity: GodRarity.COMMON,
            iconPath: 'textures/gods/mizuki_icon',
            spritePath: 'textures/gods/mizuki',
            attractionRequirements: {
                minPurityLevel: 5,
                requiredGardenFeatures: ['pond'],
                minPlayerLevel: 1,
            },
            favoriteOfferings: ['water', 'cucumber'],
            visitSettings: {
                visitDuration: 480,  // 8分
                visitCooldown: 5400,  // 1.5時間
                attractionChance: 0.4,
            },
            visitRewards: {
                purificationPoints: 15,
                divineEssence: 1,
                possibleResources: [
                    { resourceId: 'water', amount: 5 },
                ],
            },
            friendshipSettings: {
                maxFriendship: 100,
                friendshipPerVisit: 2,
                friendshipPerOffering: 8,
            },
            storyChapters: ['mizuki_ch1'],
        }));

        // 森精霊 - 小さな精霊（Chibi Spirit）
        gods.push(GodData.fromJSON({
            id: 'chibi_spirit',
            name: 'Chibi Spirit',
            nameJP: 'ちび精霊',
            description: 'Small forest spirits that bring joy',
            type: GodType.FOREST,
            rarity: GodRarity.COMMON,
            iconPath: 'textures/gods/chibi_icon',
            spritePath: 'textures/gods/chibi',
            attractionRequirements: {
                minPurityLevel: 0,
                requiredGardenFeatures: [],
                minPlayerLevel: 1,
            },
            favoriteOfferings: ['flowers', 'berries'],
            visitSettings: {
                visitDuration: 300,  // 5分
                visitCooldown: 3600,  // 1時間
                attractionChance: 0.5,
            },
            visitRewards: {
                purificationPoints: 10,
                divineEssence: 1,
                possibleResources: [],
            },
            friendshipSettings: {
                maxFriendship: 100,
                friendshipPerVisit: 1,
                friendshipPerOffering: 5,
            },
            storyChapters: [],
        }));

        // データベースに追加
        gods.forEach(god => {
            this._godDatabase.set(god.id, god);
        });

        console.log(`[GodCollectionSystem] ${gods.length}種類の神を登録しました`);
    }

    /**
     * アップデート
     */
    public update(dt: number): void {
        const currentTime = Date.now();

        // 訪問チェック
        if (currentTime - this._lastVisitCheckTime >= this._visitCheckInterval * 1000) {
            this.checkForNewVisits();
            this._lastVisitCheckTime = currentTime;
        }

        // 訪問中の神の出発チェック
        this.checkGodDepartures();
    }

    /**
     * 新しい訪問をチェック
     */
    private checkForNewVisits(): void {
        const playerData = DataManager.instance.playerData;
        const timeManager = TimeManager.instance;

        // すでに訪問中の神は除外
        const availableGods = Array.from(this._godDatabase.values()).filter(god => {
            return !this._visitingGods.has(god.id);
        });

        for (const god of availableGods) {
            // 訪問条件チェック
            if (!this.meetsAttractionRequirements(god)) {
                continue;
            }

            // ランダムで訪問判定
            if (Math.random() < god.visitSettings.attractionChance) {
                this.spawnGod(god.id);
            }
        }
    }

    /**
     * 召喚条件を満たしているかチェック
     */
    private meetsAttractionRequirements(god: GodData): boolean {
        const playerData = DataManager.instance.playerData;

        // プレイヤーレベル
        if (god.attractionRequirements.minPlayerLevel &&
            playerData.level < god.attractionRequirements.minPlayerLevel) {
            return false;
        }

        // TODO: 浄化レベル（PurificationSystem実装後）
        // TODO: 必要な庭園要素（GardenSystem実装後）

        return true;
    }

    /**
     * 神を出現させる
     */
    public spawnGod(godId: string): boolean {
        const god = this._godDatabase.get(godId);
        if (!god) {
            console.warn(`[GodCollectionSystem] 神が見つかりません: ${godId}`);
            return false;
        }

        // すでに訪問中の場合
        if (this._visitingGods.has(godId)) {
            console.log(`[GodCollectionSystem] ${god.nameJP}はすでに訪問中です`);
            return false;
        }

        const currentTime = Date.now();
        const visitingGod: VisitingGod = {
            godId: godId,
            arrivalTime: currentTime,
            departureTime: currentTime + (god.visitSettings.visitDuration * 1000),
            location: this.getRandomGardenLocation(),
        };

        this._visitingGods.set(godId, visitingGod);

        // 初回発見の場合
        const playerData = DataManager.instance.playerData;
        if (!playerData.discoveredGods.includes(godId)) {
            this.discoverGod(godId);
        }

        // 友好度を増加
        this.increaseFriendship(godId, god.friendshipSettings.friendshipPerVisit);

        // イベント発火
        EventManager.instance.emit('god_arrived', {
            godId: godId,
            god: god,
            location: visitingGod.location,
        });

        console.log(`[GodCollectionSystem] ${god.nameJP}が訪れました`);

        return true;
    }

    /**
     * 神を発見
     */
    private discoverGod(godId: string): void {
        const playerData = DataManager.instance.playerData;
        if (playerData.discoveredGods.includes(godId)) {
            return;
        }

        playerData.discoveredGods.push(godId);
        playerData.statistics.totalGodVisits++;

        const god = this._godDatabase.get(godId);
        if (god) {
            god.state = GodVisitState.DISCOVERED;
        }

        EventManager.instance.emit('god_discovered', { godId: godId });
        console.log(`[GodCollectionSystem] 新しい神を発見しました: ${godId}`);
    }

    /**
     * 友好度を増加
     */
    public increaseFriendship(godId: string, amount: number): void {
        const playerData = DataManager.instance.playerData;
        const currentFriendship = playerData.godFriendship.get(godId) || 0;
        const newFriendship = Math.min(100, currentFriendship + amount);

        playerData.godFriendship.set(godId, newFriendship);

        EventManager.instance.emit('god_friendship_changed', {
            godId: godId,
            oldFriendship: currentFriendship,
            newFriendship: newFriendship,
        });

        // 最大友好度到達
        if (currentFriendship < 100 && newFriendship >= 100) {
            this.onMaxFriendshipReached(godId);
        }

        console.log(`[GodCollectionSystem] ${godId}の友好度: ${currentFriendship} → ${newFriendship}`);
    }

    /**
     * 最大友好度到達時の処理
     */
    private onMaxFriendshipReached(godId: string): void {
        const god = this._godDatabase.get(godId);
        if (!god) return;

        console.log(`[GodCollectionSystem] ${god.nameJP}と最高の友好度に達しました！`);

        // TODO: 報酬を付与
        EventManager.instance.emit('god_max_friendship', { godId: godId, god: god });
    }

    /**
     * 神の出発をチェック
     */
    private checkGodDepartures(): void {
        const currentTime = Date.now();
        const departing: string[] = [];

        this._visitingGods.forEach((visitingGod, godId) => {
            if (currentTime >= visitingGod.departureTime) {
                departing.push(godId);
            }
        });

        // 出発処理
        for (const godId of departing) {
            this.departGod(godId);
        }
    }

    /**
     * 神を出発させる
     */
    private departGod(godId: string): void {
        const visitingGod = this._visitingGods.get(godId);
        if (!visitingGod) return;

        const god = this._godDatabase.get(godId);
        if (god) {
            // 訪問報酬を付与
            this.grantVisitRewards(god);

            EventManager.instance.emit('god_departed', {
                godId: godId,
                god: god,
            });

            console.log(`[GodCollectionSystem] ${god.nameJP}が帰りました`);
        }

        this._visitingGods.delete(godId);
    }

    /**
     * 訪問報酬を付与
     */
    private grantVisitRewards(god: GodData): void {
        const playerData = DataManager.instance.playerData;

        // 浄化ポイント
        playerData.purificationPoints += god.visitRewards.purificationPoints;

        // 神聖エッセンス
        playerData.divineEssence += god.visitRewards.divineEssence;

        // 可能性のあるリソース
        for (const resource of god.visitRewards.possibleResources) {
            if (Math.random() < 0.5) {  // 50%の確率
                playerData.addResource(resource.resourceId, resource.amount);
            }
        }

        console.log(`[GodCollectionSystem] 訪問報酬を付与しました: PP+${god.visitRewards.purificationPoints}, DE+${god.visitRewards.divineEssence}`);
    }

    /**
     * ランダムな庭園位置を取得
     */
    private getRandomGardenLocation(): { x: number, y: number } {
        // TODO: GardenSystemと連携して実際の庭園サイズから位置を決定
        return {
            x: Math.random() * 10,
            y: Math.random() * 10,
        };
    }

    /**
     * 供物が提供された時
     */
    private onOfferingPresented(data: any): void {
        const { godId, offeringId } = data;

        const god = this._godDatabase.get(godId);
        if (!god) return;

        // 好みの供物かチェック
        const isFavorite = god.favoriteOfferings.includes(offeringId);
        const friendshipGain = isFavorite ?
            god.friendshipSettings.friendshipPerOffering * 2 :
            god.friendshipSettings.friendshipPerOffering;

        this.increaseFriendship(godId, friendshipGain);

        EventManager.instance.emit('offering_accepted', {
            godId: godId,
            offeringId: offeringId,
            isFavorite: isFavorite,
            friendshipGain: friendshipGain,
        });
    }

    /**
     * 新しい日が始まった時
     */
    private onNewDay(data: any): void {
        console.log('[GodCollectionSystem] 新しい日が始まりました');
        // 訪問確率をリセットなど
    }

    /**
     * 神のデータを取得
     */
    public getGodData(godId: string): GodData | null {
        return this._godDatabase.get(godId) || null;
    }

    /**
     * すべての神データを取得
     */
    public getAllGods(): GodData[] {
        return Array.from(this._godDatabase.values());
    }

    /**
     * 訪問中の神を取得
     */
    public getVisitingGods(): VisitingGod[] {
        return Array.from(this._visitingGods.values());
    }

    /**
     * 発見済みの神を取得
     */
    public getDiscoveredGods(): GodData[] {
        const playerData = DataManager.instance.playerData;
        return playerData.discoveredGods
            .map(godId => this._godDatabase.get(godId))
            .filter(god => god !== undefined) as GodData[];
    }

    /**
     * 友好度を取得
     */
    public getFriendship(godId: string): number {
        const playerData = DataManager.instance.playerData;
        return playerData.godFriendship.get(godId) || 0;
    }

    /**
     * セーブデータを取得
     */
    public getSaveData(): any {
        return {
            visitingGods: Array.from(this._visitingGods.entries()),
        };
    }

    /**
     * PlayerDataに保存
     */
    public saveToPlayerData(): void {
        // 発見済み神と友好度はPlayerDataに直接保存されている
        // 訪問中の神は一時的なのでセッションごとにリセット
    }

    /**
     * PlayerDataから読み込み
     */
    private loadFromPlayerData(): void {
        const playerData = DataManager.instance.playerData;

        // 発見済みの神の状態を更新
        for (const godId of playerData.discoveredGods) {
            const god = this._godDatabase.get(godId);
            if (god) {
                god.state = GodVisitState.DISCOVERED;
            }
        }

        console.log(`[GodCollectionSystem] ${playerData.discoveredGods.length}種類の神が発見済みです`);
    }

    /**
     * クリーンアップ
     */
    public dispose(): void {
        EventManager.instance.off('offering_presented', this.onOfferingPresented);
        EventManager.instance.off('new_day', this.onNewDay);

        this._godDatabase.clear();
        this._visitingGods.clear();

        console.log('[GodCollectionSystem] 破棄しました');
    }
}
