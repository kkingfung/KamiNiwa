import { _decorator, sys, resources, JsonAsset } from 'cc';
import { PlayerData } from '../models/PlayerData';
import { GodData } from '../models/GodData';
import { OfferingData } from '../models/OfferingData';
import { CollectibleData } from '../models/CollectibleData';
import { EventManager, GameEvents } from './EventManager';
const { ccclass } = _decorator;

/**
 * データマネージャー
 * セーブ/ロード、ゲーム設定データの管理
 */
@ccclass('DataManager')
export class DataManager {
    private static _instance: DataManager = null;

    // プレイヤーデータ
    private _playerData: PlayerData = null;

    // ゲーム設定データ（JSON読み込み）
    private _godDatabase: Map<string, GodData> = new Map();
    private _offeringDatabase: Map<string, OfferingData> = new Map();
    private _collectibleDatabase: Map<string, CollectibleData> = new Map();

    // セーブキー
    private readonly SAVE_KEY = 'kusunoki_garden_save';
    private readonly SETTINGS_KEY = 'kusunoki_garden_settings';

    public static get instance(): DataManager {
        if (!this._instance) {
            this._instance = new DataManager();
        }
        return this._instance;
    }

    private constructor() {
        this._playerData = PlayerData.createDefault();
    }

    /**
     * プレイヤーデータを取得
     */
    public get playerData(): PlayerData {
        return this._playerData;
    }

    /**
     * 神データベースを取得
     */
    public get godDatabase(): Map<string, GodData> {
        return this._godDatabase;
    }

    /**
     * 供物データベースを取得
     */
    public get offeringDatabase(): Map<string, OfferingData> {
        return this._offeringDatabase;
    }

    /**
     * 採集物データベースを取得
     */
    public get collectibleDatabase(): Map<string, CollectibleData> {
        return this._collectibleDatabase;
    }

    /**
     * 初期化: ゲームデータをロード
     */
    public async initialize(): Promise<void> {
        console.log('[DataManager] Initializing...');

        // 設定データをロード
        await this.loadGameConfigs();

        // プレイヤーデータをロード（セーブがあれば）
        this.loadPlayerData();

        console.log('[DataManager] Initialization complete.');
    }

    /**
     * ゲーム設定データをロード（JSONファイルから）
     */
    private async loadGameConfigs(): Promise<void> {
        console.log('[DataManager] Loading game configs from JSON files...');

        try {
            // 採集物データをロード
            await this.loadCollectibles();

            // 神データをロード
            await this.loadGods();

            // 供物データをロード
            await this.loadOfferings();

            console.log('[DataManager] Game configs loaded successfully.');
        } catch (error) {
            console.error('[DataManager] Failed to load game configs:', error);
            console.log('[DataManager] Falling back to creating default data...');

            // フォールバック: デフォルトデータを作成
            this.createDefaultGods();
            this.createDefaultOfferings();
            this.createDefaultCollectibles();
        }
    }

    /**
     * 採集物データをJSON ファイルからロード
     */
    private async loadCollectibles(): Promise<void> {
        return new Promise((resolve, reject) => {
            resources.load('data/collectibles', JsonAsset, (err, jsonAsset) => {
                if (err) {
                    console.error('[DataManager] Failed to load collectibles.json:', err);
                    reject(err);
                    return;
                }

                try {
                    const collectiblesData = jsonAsset.json;
                    if (!Array.isArray(collectiblesData)) {
                        throw new Error('collectibles.json must contain an array');
                    }

                    this._collectibleDatabase.clear();
                    for (const itemJson of collectiblesData) {
                        const collectible = CollectibleData.fromJSON(itemJson);
                        this._collectibleDatabase.set(collectible.id, collectible);
                    }

                    console.log(`[DataManager] Loaded ${this._collectibleDatabase.size} collectibles from JSON.`);
                    resolve();
                } catch (error) {
                    console.error('[DataManager] Error parsing collectibles.json:', error);
                    reject(error);
                }
            });
        });
    }

    /**
     * 神データをJSONファイルからロード
     */
    private async loadGods(): Promise<void> {
        return new Promise((resolve, reject) => {
            resources.load('data/gods', JsonAsset, (err, jsonAsset) => {
                if (err) {
                    console.error('[DataManager] Failed to load gods.json:', err);
                    reject(err);
                    return;
                }

                try {
                    const godsData = jsonAsset.json;
                    if (!Array.isArray(godsData)) {
                        throw new Error('gods.json must contain an array');
                    }

                    this._godDatabase.clear();
                    for (const godJson of godsData) {
                        const god = GodData.fromJSON(godJson);
                        this._godDatabase.set(god.id, god);
                    }

                    console.log(`[DataManager] Loaded ${this._godDatabase.size} gods from JSON.`);
                    resolve();
                } catch (error) {
                    console.error('[DataManager] Error parsing gods.json:', error);
                    reject(error);
                }
            });
        });
    }

    /**
     * 供物データをJSONファイルからロード
     */
    private async loadOfferings(): Promise<void> {
        return new Promise((resolve, reject) => {
            resources.load('data/offerings', JsonAsset, (err, jsonAsset) => {
                if (err) {
                    console.error('[DataManager] Failed to load offerings.json:', err);
                    reject(err);
                    return;
                }

                try {
                    const offeringsData = jsonAsset.json;
                    if (!Array.isArray(offeringsData)) {
                        throw new Error('offerings.json must contain an array');
                    }

                    this._offeringDatabase.clear();
                    for (const offeringJson of offeringsData) {
                        const offering = OfferingData.fromJSON(offeringJson);
                        this._offeringDatabase.set(offering.id, offering);
                    }

                    console.log(`[DataManager] Loaded ${this._offeringDatabase.size} offerings from JSON.`);
                    resolve();
                } catch (error) {
                    console.error('[DataManager] Error parsing offerings.json:', error);
                    reject(error);
                }
            });
        });
    }

    /**
     * デフォルト神データを作成
     */
    private createDefaultGods(): void {
        // 山神（白狼） - メインキャラクター
        const mountainGod = GodData.fromJSON({
            id: 'mountain_god',
            name: 'Mountain God',
            nameJP: '山神',
            description: 'A great white wolf deity who protects the mountain. Loves Japanese sweets.',
            type: 'mountain',
            rarity: 'legendary',
            iconPath: 'textures/gods/mountain_god_icon',
            spritePath: 'textures/gods/mountain_god_sprite',
            attractionRequirements: {
                minPurityLevel: 10,
                requiredGardenFeatures: ['shrine'],
                minPlayerLevel: 1,
            },
            favoriteOfferings: ['dango', 'mochi', 'dorayaki'],
            visitSettings: {
                visitDuration: 600,
                visitCooldown: 1800,
                attractionChance: 0.5,
            },
            visitRewards: {
                purificationPoints: 50,
                divineEssence: 5,
                possibleResources: [
                    { resourceId: 'rice', amount: 10 },
                    { resourceId: 'flowers', amount: 5 },
                ],
            },
            friendshipSettings: {
                maxFriendship: 100,
                friendshipPerVisit: 2,
                friendshipPerOffering: 10,
            },
            storyChapters: ['mountain_god_ch1', 'mountain_god_ch2', 'mountain_god_ch3'],
        });

        // 森精霊（小動物）
        const forestSpirit = GodData.fromJSON({
            id: 'forest_spirit',
            name: 'Forest Spirit',
            nameJP: '森精霊',
            description: 'A small forest creature that loves nature offerings.',
            type: 'forest',
            rarity: 'common',
            iconPath: 'textures/gods/forest_spirit_icon',
            spritePath: 'textures/gods/forest_spirit_sprite',
            attractionRequirements: {
                minPurityLevel: 5,
                requiredGardenFeatures: ['tree'],
            },
            favoriteOfferings: ['flowers', 'water'],
            visitSettings: {
                visitDuration: 300,
                visitCooldown: 900,
                attractionChance: 0.7,
            },
            visitRewards: {
                purificationPoints: 20,
                divineEssence: 2,
                possibleResources: [
                    { resourceId: 'flowers', amount: 3 },
                ],
            },
            storyChapters: ['forest_spirit_ch1'],
        });

        // 河神
        const riverGod = GodData.fromJSON({
            id: 'river_god',
            name: 'River God',
            nameJP: '河神',
            description: 'A water deity that dwells in pure streams.',
            type: 'river',
            rarity: 'rare',
            iconPath: 'textures/gods/river_god_icon',
            spritePath: 'textures/gods/river_god_sprite',
            attractionRequirements: {
                minPurityLevel: 20,
                requiredGardenFeatures: ['pond'],
                minPlayerLevel: 3,
            },
            favoriteOfferings: ['water', 'sake'],
            visitSettings: {
                visitDuration: 450,
                visitCooldown: 1200,
                attractionChance: 0.4,
            },
            visitRewards: {
                purificationPoints: 35,
                divineEssence: 3,
                possibleResources: [
                    { resourceId: 'water', amount: 20 },
                    { resourceId: 'rice', amount: 5 },
                ],
            },
            storyChapters: ['river_god_ch1', 'river_god_ch2'],
        });

        this._godDatabase.set(mountainGod.id, mountainGod);
        this._godDatabase.set(forestSpirit.id, forestSpirit);
        this._godDatabase.set(riverGod.id, riverGod);

        console.log(`[DataManager] Loaded ${this._godDatabase.size} gods.`);
    }

    /**
     * デフォルト供物データを作成
     */
    private createDefaultOfferings(): void {
        // 団子
        const dango = OfferingData.fromJSON({
            id: 'dango',
            name: 'Dango',
            nameJP: '団子',
            description: 'Sweet rice dumplings on a stick.',
            category: 'japanese_sweets',
            iconPath: 'textures/offerings/dango',
            craftingRecipe: {
                resources: [
                    { resourceId: 'rice', amount: 3 },
                    { resourceId: 'sugar', amount: 2 },
                ],
                craftTime: 60,
                unlockedAtLevel: 1,
            },
            effects: {
                friendshipBonus: 10,
                attractionBoost: 0.1,
            },
            lovedByGods: ['mountain_god'],
        });

        // 餅
        const mochi = OfferingData.fromJSON({
            id: 'mochi',
            name: 'Mochi',
            nameJP: '餅',
            description: 'Soft and chewy rice cake.',
            category: 'japanese_sweets',
            iconPath: 'textures/offerings/mochi',
            craftingRecipe: {
                resources: [
                    { resourceId: 'rice', amount: 5 },
                ],
                craftTime: 90,
                unlockedAtLevel: 2,
            },
            effects: {
                friendshipBonus: 15,
                attractionBoost: 0.15,
                purificationBonus: 10,
            },
            lovedByGods: ['mountain_god'],
        });

        // 清水
        const water = OfferingData.fromJSON({
            id: 'water',
            name: 'Fresh Water',
            nameJP: '清水',
            description: 'Pure, fresh water from the mountain spring.',
            category: 'nature',
            iconPath: 'textures/offerings/water',
            craftingRecipe: {
                resources: [
                    { resourceId: 'water', amount: 5 },
                ],
                craftTime: 10,
                unlockedAtLevel: 1,
            },
            effects: {
                friendshipBonus: 5,
                attractionBoost: 0.05,
            },
            lovedByGods: ['river_god', 'forest_spirit'],
        });

        // 花
        const flowers = OfferingData.fromJSON({
            id: 'flowers',
            name: 'Flowers',
            nameJP: '花',
            description: 'Beautiful seasonal flowers.',
            category: 'nature',
            iconPath: 'textures/offerings/flowers',
            craftingRecipe: {
                resources: [
                    { resourceId: 'flowers', amount: 3 },
                ],
                craftTime: 30,
                unlockedAtLevel: 1,
            },
            effects: {
                friendshipBonus: 8,
                attractionBoost: 0.08,
            },
            lovedByGods: ['forest_spirit'],
        });

        this._offeringDatabase.set(dango.id, dango);
        this._offeringDatabase.set(mochi.id, mochi);
        this._offeringDatabase.set(water.id, water);
        this._offeringDatabase.set(flowers.id, flowers);

        console.log(`[DataManager] Loaded ${this._offeringDatabase.size} offerings.`);
    }

    /**
     * プレイヤーデータをロード
     */
    public loadPlayerData(): boolean {
        const saveData = sys.localStorage.getItem(this.SAVE_KEY);

        if (!saveData) {
            console.log('[DataManager] No save data found. Creating new player data.');
            this._playerData = PlayerData.createDefault();
            return false;
        }

        try {
            const json = JSON.parse(saveData);
            this._playerData = PlayerData.fromJSON(json);
            console.log('[DataManager] Player data loaded successfully.');

            EventManager.instance.emit(GameEvents.GAME_LOADED);
            return true;
        } catch (error) {
            console.error('[DataManager] Failed to load player data:', error);
            this._playerData = PlayerData.createDefault();
            return false;
        }
    }

    /**
     * プレイヤーデータをセーブ
     */
    public savePlayerData(): boolean {
        try {
            this._playerData.lastSaveTime = Date.now();
            const json = JSON.stringify(this._playerData.toJSON());
            sys.localStorage.setItem(this.SAVE_KEY, json);

            console.log('[DataManager] Player data saved successfully.');
            EventManager.instance.emit(GameEvents.GAME_SAVED);
            return true;
        } catch (error) {
            console.error('[DataManager] Failed to save player data:', error);
            return false;
        }
    }

    /**
     * セーブデータをクリア
     */
    public clearSaveData(): void {
        sys.localStorage.removeItem(this.SAVE_KEY);
        this._playerData = PlayerData.createDefault();
        console.log('[DataManager] Save data cleared.');
    }

    /**
     * IDで神データを取得
     */
    public getGodById(id: string): GodData | null {
        return this._godDatabase.get(id) || null;
    }

    /**
     * IDで供物データを取得
     */
    public getOfferingById(id: string): OfferingData | null {
        return this._offeringDatabase.get(id) || null;
    }

    /**
     * すべての神データを取得
     */
    public getAllGods(): GodData[] {
        return Array.from(this._godDatabase.values());
    }

    /**
     * すべての供物データを取得
     */
    public getAllOfferings(): OfferingData[] {
        return Array.from(this._offeringDatabase.values());
    }

    /**
     * IDで採集物データを取得
     */
    public getCollectibleById(id: string): CollectibleData | null {
        return this._collectibleDatabase.get(id) || null;
    }

    /**
     * すべての採集物データを取得
     */
    public getAllCollectibles(): CollectibleData[] {
        return Array.from(this._collectibleDatabase.values());
    }

    /**
     * デフォルト採集物データを作成
     */
    private createDefaultCollectibles(): void {
        // 魚データを作成
        this.createDefaultFish();

        // 虫データを作成
        this.createDefaultBugs();

        console.log(`[DataManager] Loaded ${this._collectibleDatabase.size} collectibles.`);
    }

    /**
     * デフォルト魚データを作成
     */
    private createDefaultFish(): void {
        const { fromJSON } = CollectibleData;

        // 錦鯉の霊
        const koiSpirit = fromJSON({
            id: 'koi_spirit',
            name: 'Koi Spirit',
            nameJP: '錦鯉の霊',
            description: '池に住む美しい錦鯉の霊。穏やかで縁起が良いとされる。',
            category: 'fish',
            rarity: 'common',
            iconPath: 'textures/fish/koi_spirit',
            spritePath: 'textures/fish/koi_spirit_3d',
            spawnConditions: {
                seasons: ['spring', 'summer', 'autumn', 'winter'],
                timeStart: 6,
                timeEnd: 20,
                locations: ['pond'],
            },
            gameSettings: {
                spawnChance: 0.7,
                catchDifficulty: 1,
                size: 'medium',
            },
            sellPrice: 50,
            lovedByGods: ['shirogane'],
        });

        // 金鯉
        const goldenCarp = fromJSON({
            id: 'golden_carp',
            name: 'Golden Carp',
            nameJP: '金鯉',
            description: '黄金に輝く伝説の鯉。見つけると幸運が訪れるという。',
            category: 'fish',
            rarity: 'rare',
            iconPath: 'textures/fish/golden_carp',
            spritePath: 'textures/fish/golden_carp_3d',
            spawnConditions: {
                seasons: ['spring', 'autumn'],
                timeStart: 10,
                timeEnd: 16,
                weather: ['sunny'],
                locations: ['pond'],
            },
            gameSettings: {
                spawnChance: 0.15,
                catchDifficulty: 3,
                size: 'large',
            },
            sellPrice: 500,
            lovedByGods: ['mizuki'],
        });

        // 龍魚
        const dragonFish = fromJSON({
            id: 'dragon_fish',
            name: 'Dragon Fish',
            nameJP: '龍魚',
            description: '龍の血を引く伝説の魚。非常に珍しく、強力な力を秘める。',
            category: 'fish',
            rarity: 'legendary',
            iconPath: 'textures/fish/dragon_fish',
            spritePath: 'textures/fish/dragon_fish_3d',
            spawnConditions: {
                seasons: ['summer'],
                timeStart: 18,
                timeEnd: 22,
                weather: ['rain'],
                locations: ['pond'],
            },
            gameSettings: {
                spawnChance: 0.05,
                catchDifficulty: 5,
                size: 'very_large',
            },
            sellPrice: 2000,
            lovedByGods: ['kuro'],
        });

        this._collectibleDatabase.set(koiSpirit.id, koiSpirit);
        this._collectibleDatabase.set(goldenCarp.id, goldenCarp);
        this._collectibleDatabase.set(dragonFish.id, dragonFish);
    }

    /**
     * デフォルト虫データを作成
     */
    private createDefaultBugs(): void {
        const { fromJSON } = CollectibleData;

        // 月光蝶
        const moonlightButterfly = fromJSON({
            id: 'moonlight_butterfly',
            name: 'Moonlight Butterfly',
            nameJP: '月光蝶',
            description: '月の光を纏う美しい蝶。夜にだけ姿を現す。',
            category: 'bug',
            rarity: 'uncommon',
            iconPath: 'textures/bugs/moonlight_butterfly',
            spritePath: 'textures/bugs/moonlight_butterfly_3d',
            spawnConditions: {
                seasons: ['spring', 'summer'],
                timeStart: 19,
                timeEnd: 23,
                locations: ['garden'],
            },
            gameSettings: {
                spawnChance: 0.4,
                catchDifficulty: 2,
                speed: 1.5,
            },
            sellPrice: 100,
            lovedByGods: ['hanabi'],
        });

        // 聖甲虫
        const sacredBeetle = fromJSON({
            id: 'sacred_beetle',
            name: 'Sacred Beetle',
            nameJP: '聖甲虫',
            description: '神聖な力を持つカブトムシ。夏の夜に現れる。',
            category: 'bug',
            rarity: 'rare',
            iconPath: 'textures/bugs/sacred_beetle',
            spritePath: 'textures/bugs/sacred_beetle_3d',
            spawnConditions: {
                seasons: ['summer'],
                timeStart: 20,
                timeEnd: 5,
                locations: ['garden'],
            },
            gameSettings: {
                spawnChance: 0.2,
                catchDifficulty: 3,
                speed: 0.8,
            },
            sellPrice: 300,
            lovedByGods: [],
        });

        // 蛍の霊
        const fireflySpirit = fromJSON({
            id: 'firefly_spirit',
            name: 'Firefly Spirit',
            nameJP: '蛍の霊',
            description: '幻想的な光を放つ蛍の霊。雨の夜に多く現れる。',
            category: 'bug',
            rarity: 'common',
            iconPath: 'textures/bugs/firefly_spirit',
            spritePath: 'textures/bugs/firefly_spirit_3d',
            spawnConditions: {
                seasons: ['summer'],
                timeStart: 19,
                timeEnd: 23,
                weather: ['rain'],
                locations: ['garden'],
            },
            gameSettings: {
                spawnChance: 0.6,
                catchDifficulty: 1,
                speed: 1.0,
            },
            sellPrice: 80,
            lovedByGods: ['hanabi'],
        });

        this._collectibleDatabase.set(moonlightButterfly.id, moonlightButterfly);
        this._collectibleDatabase.set(sacredBeetle.id, sacredBeetle);
        this._collectibleDatabase.set(fireflySpirit.id, fireflySpirit);
    }
}
