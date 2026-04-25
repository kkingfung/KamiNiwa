import { _decorator, Vec3 } from 'cc';
import { DataManager } from '../core/DataManager';
import { TimeManager } from '../core/TimeManager';
import { EventManager } from '../core/EventManager';
import { ForageableData, ForageableCategory } from '../models/ForageableData';

const { ccclass } = _decorator;

/**
 * 採取ポイントインスタンス
 */
interface ForageableInstance {
    id: string;                     // インスタンスID
    forageableId: string;           // 採取物ID
    position: Vec3;                 // 位置
    spawnTime: number;              // 出現時刻
    respawnTime?: number;           // リスポーン予定時刻
    gathered: boolean;              // 採取済みか
}

/**
 * 採取システム
 *
 * フィールド上の採取可能アイテムを管理
 */
@ccclass('ForagingSystem')
export class ForagingSystem {
    private _forageableDatabase: Map<string, ForageableData> = new Map();
    private _activeForageables: Map<string, ForageableInstance> = new Map();
    private _initialized: boolean = false;

    // スポーンタイマー
    private _spawnCheckTimer: number = 0;
    private _spawnCheckInterval: number = 10;  // 10秒ごとにスポーンチェック

    // インスタンスIDカウンター
    private _nextInstanceId: number = 0;

    /**
     * 初期化
     */
    public initialize(): void {
        if (this._initialized) {
            console.warn('[ForagingSystem] Already initialized.');
            return;
        }

        console.log('[ForagingSystem] Initializing...');

        // デフォルト採取物を作成
        this.createDefaultForageables();

        // 保存されたインスタンスをロード
        this.loadForageableInstances();

        // 初期スポーン
        this.spawnInitialForageables();

        this._initialized = true;
        console.log('[ForagingSystem] Initialization complete.');
    }

    /**
     * 更新
     */
    public update(dt: number): void {
        // スポーンチェック
        this._spawnCheckTimer += dt;
        if (this._spawnCheckTimer >= this._spawnCheckInterval) {
            this.checkRespawns();
            this.trySpawnForageables();
            this._spawnCheckTimer = 0;
        }
    }

    /**
     * デフォルト採取物を作成
     */
    private createDefaultForageables(): void {
        // === 薬草 ===
        this.addForageable(ForageableData.fromJSON({
            id: 'healing_herb',
            category: ForageableCategory.HERB,
            name: 'Healing Herb',
            nameJP: '癒しの薬草',
            description: 'A common herb with healing properties',
            descriptionJP: '癒しの効果がある一般的な薬草',
            iconPath: 'textures/forageables/healing_herb',
            modelPath: 'models/forageables/healing_herb',
            sellPrice: 20,
            rarity: 1,
            spawnSettings: {
                spawnChance: 0.7,
                spawnLocations: ['garden', 'forest'],
                minRespawnTime: 120,
                maxRespawnTime: 300,
                seasons: ['spring', 'summer', 'autumn'],
                maxSimultaneous: 15,
            },
            usages: ['crafting', 'cooking'],
            effects: {
                healing: 10,
            },
        }));

        this.addForageable(ForageableData.fromJSON({
            id: 'moonlight_herb',
            category: ForageableCategory.HERB,
            name: 'Moonlight Herb',
            nameJP: '月光草',
            description: 'A rare herb that only grows under moonlight',
            descriptionJP: '月の光の下でのみ育つ希少な薬草',
            iconPath: 'textures/forageables/moonlight_herb',
            modelPath: 'models/forageables/moonlight_herb',
            sellPrice: 150,
            rarity: 4,
            spawnSettings: {
                spawnChance: 0.1,
                spawnLocations: ['garden', 'shrine'],
                minRespawnTime: 600,
                maxRespawnTime: 900,
                seasons: ['spring', 'summer', 'autumn', 'winter'],
                timeOfDay: ['night'],
                maxSimultaneous: 3,
            },
            usages: ['crafting', 'offering'],
            effects: {
                purification: 20,
            },
        }));

        // === 花 ===
        this.addForageable(ForageableData.fromJSON({
            id: 'wildflower',
            category: ForageableCategory.FLOWER,
            name: 'Wildflower',
            nameJP: '野花',
            description: 'Beautiful wildflowers',
            descriptionJP: '美しい野生の花',
            iconPath: 'textures/forageables/wildflower',
            modelPath: 'models/forageables/wildflower',
            sellPrice: 15,
            rarity: 1,
            spawnSettings: {
                spawnChance: 0.8,
                spawnLocations: ['garden', 'forest', 'meadow'],
                minRespawnTime: 90,
                maxRespawnTime: 180,
                seasons: ['spring', 'summer'],
                timeOfDay: ['morning', 'afternoon'],
                maxSimultaneous: 20,
            },
            usages: ['crafting', 'offering'],
        }));

        this.addForageable(ForageableData.fromJSON({
            id: 'sakura_petal',
            category: ForageableCategory.FLOWER,
            name: 'Sakura Petal',
            nameJP: '桜の花びら',
            description: 'Delicate cherry blossom petals',
            descriptionJP: '儚く美しい桜の花びら',
            iconPath: 'textures/forageables/sakura_petal',
            modelPath: 'models/forageables/sakura_petal',
            sellPrice: 30,
            rarity: 2,
            spawnSettings: {
                spawnChance: 0.6,
                spawnLocations: ['garden', 'shrine'],
                minRespawnTime: 180,
                maxRespawnTime: 360,
                seasons: ['spring'],
                maxSimultaneous: 25,
            },
            usages: ['crafting', 'offering', 'cooking'],
        }));

        // === キノコ ===
        this.addForageable(ForageableData.fromJSON({
            id: 'common_mushroom',
            category: ForageableCategory.MUSHROOM,
            name: 'Common Mushroom',
            nameJP: '普通のキノコ',
            description: 'An edible mushroom',
            descriptionJP: '食べられる一般的なキノコ',
            iconPath: 'textures/forageables/common_mushroom',
            modelPath: 'models/forageables/common_mushroom',
            sellPrice: 25,
            rarity: 1,
            spawnSettings: {
                spawnChance: 0.5,
                spawnLocations: ['forest', 'cave'],
                minRespawnTime: 240,
                maxRespawnTime: 480,
                seasons: ['autumn', 'spring'],
                weather: ['rain', 'cloudy'],
                maxSimultaneous: 12,
            },
            usages: ['cooking'],
        }));

        this.addForageable(ForageableData.fromJSON({
            id: 'spirit_mushroom',
            category: ForageableCategory.MUSHROOM,
            name: 'Spirit Mushroom',
            nameJP: '霊芝',
            description: 'A mystical mushroom with spiritual power',
            descriptionJP: '霊的な力を宿す神秘のキノコ',
            iconPath: 'textures/forageables/spirit_mushroom',
            modelPath: 'models/forageables/spirit_mushroom',
            sellPrice: 200,
            rarity: 5,
            spawnSettings: {
                spawnChance: 0.05,
                spawnLocations: ['sacred_grove', 'cave'],
                minRespawnTime: 1800,
                maxRespawnTime: 3600,
                seasons: ['autumn'],
                timeOfDay: ['night'],
                maxSimultaneous: 2,
            },
            usages: ['crafting', 'offering'],
            effects: {
                purification: 50,
                healing: 30,
            },
        }));

        // === ベリー ===
        this.addForageable(ForageableData.fromJSON({
            id: 'wild_berry',
            category: ForageableCategory.BERRY,
            name: 'Wild Berry',
            nameJP: '野生のベリー',
            description: 'Sweet wild berries',
            descriptionJP: '甘い野生のベリー',
            iconPath: 'textures/forageables/wild_berry',
            modelPath: 'models/forageables/wild_berry',
            sellPrice: 18,
            rarity: 1,
            spawnSettings: {
                spawnChance: 0.65,
                spawnLocations: ['forest', 'meadow'],
                minRespawnTime: 150,
                maxRespawnTime: 300,
                seasons: ['summer', 'autumn'],
                timeOfDay: ['morning', 'afternoon'],
                maxSimultaneous: 18,
            },
            usages: ['cooking'],
            effects: {
                energy: 5,
            },
        }));

        // === 木材 ===
        this.addForageable(ForageableData.fromJSON({
            id: 'wood_branch',
            category: ForageableCategory.WOOD,
            name: 'Wood Branch',
            nameJP: '木の枝',
            description: 'A sturdy wooden branch',
            descriptionJP: '丈夫な木の枝',
            iconPath: 'textures/forageables/wood_branch',
            modelPath: 'models/forageables/wood_branch',
            sellPrice: 10,
            rarity: 1,
            spawnSettings: {
                spawnChance: 0.9,
                spawnLocations: ['forest', 'garden'],
                minRespawnTime: 60,
                maxRespawnTime: 120,
                seasons: ['spring', 'summer', 'autumn', 'winter'],
                maxSimultaneous: 30,
            },
            usages: ['crafting'],
        }));

        this.addForageable(ForageableData.fromJSON({
            id: 'sacred_wood',
            category: ForageableCategory.WOOD,
            name: 'Sacred Wood',
            nameJP: '神木の欠片',
            description: 'Wood from a sacred tree',
            descriptionJP: '神聖な木から落ちた欠片',
            iconPath: 'textures/forageables/sacred_wood',
            modelPath: 'models/forageables/sacred_wood',
            sellPrice: 180,
            rarity: 4,
            spawnSettings: {
                spawnChance: 0.08,
                spawnLocations: ['shrine', 'sacred_grove'],
                minRespawnTime: 900,
                maxRespawnTime: 1800,
                seasons: ['spring', 'summer', 'autumn', 'winter'],
                maxSimultaneous: 3,
            },
            usages: ['crafting', 'offering'],
        }));

        // === 石 ===
        this.addForageable(ForageableData.fromJSON({
            id: 'stone',
            category: ForageableCategory.STONE,
            name: 'Stone',
            nameJP: '石',
            description: 'A common stone',
            descriptionJP: 'よくある石',
            iconPath: 'textures/forageables/stone',
            modelPath: 'models/forageables/stone',
            sellPrice: 5,
            rarity: 1,
            spawnSettings: {
                spawnChance: 0.95,
                spawnLocations: ['mountain', 'river', 'cave'],
                minRespawnTime: 30,
                maxRespawnTime: 90,
                seasons: ['spring', 'summer', 'autumn', 'winter'],
                maxSimultaneous: 40,
            },
            usages: ['crafting'],
        }));

        this.addForageable(ForageableData.fromJSON({
            id: 'crystal',
            category: ForageableCategory.MINERAL,
            name: 'Crystal',
            nameJP: '水晶',
            description: 'A beautiful crystal',
            descriptionJP: '美しい水晶',
            iconPath: 'textures/forageables/crystal',
            modelPath: 'models/forageables/crystal',
            sellPrice: 100,
            rarity: 3,
            spawnSettings: {
                spawnChance: 0.15,
                spawnLocations: ['cave', 'mountain'],
                minRespawnTime: 600,
                maxRespawnTime: 1200,
                seasons: ['spring', 'summer', 'autumn', 'winter'],
                maxSimultaneous: 5,
            },
            usages: ['crafting', 'offering'],
        }));

        console.log(`[ForagingSystem] Loaded ${this._forageableDatabase.size} forageable items.`);
    }

    /**
     * 採取物をデータベースに追加
     */
    private addForageable(forageable: ForageableData): void {
        this._forageableDatabase.set(forageable.id, forageable);
    }

    /**
     * 初期スポーン
     */
    private spawnInitialForageables(): void {
        this._forageableDatabase.forEach(forageable => {
            const currentCount = this.countActiveByType(forageable.id);
            const targetCount = Math.floor(forageable.spawnSettings.maxSimultaneous * 0.5);

            for (let i = currentCount; i < targetCount; i++) {
                this.spawnForageable(forageable);
            }
        });

        console.log(`[ForagingSystem] Spawned initial forageables. Total: ${this._activeForageables.size}`);
    }

    /**
     * 採取物をスポーン
     */
    private spawnForageable(forageable: ForageableData): boolean {
        const timeManager = TimeManager.instance;
        const season = timeManager.getSeason();
        const hour = timeManager.getHour();
        const weather = timeManager.getWeather();

        // スポーン可能かチェック
        const locations = forageable.spawnSettings.spawnLocations;
        if (locations.length === 0) return false;

        const location = locations[Math.floor(Math.random() * locations.length)];

        if (!forageable.canSpawnNow(season, hour, weather, location)) {
            return false;
        }

        // 最大数チェック
        const currentCount = this.countActiveByType(forageable.id);
        if (currentCount >= forageable.spawnSettings.maxSimultaneous) {
            return false;
        }

        // 確率チェック
        if (Math.random() > forageable.spawnSettings.spawnChance) {
            return false;
        }

        // インスタンス作成
        const instanceId = `forageable_${this._nextInstanceId++}`;
        const position = this.getRandomSpawnPosition(location);

        const instance: ForageableInstance = {
            id: instanceId,
            forageableId: forageable.id,
            position: position,
            spawnTime: Date.now(),
            gathered: false,
        };

        this._activeForageables.set(instanceId, instance);

        EventManager.instance.emit('forageable_spawned', {
            instanceId: instanceId,
            forageable: forageable,
            position: position,
        });

        return true;
    }

    /**
     * ランダムなスポーン位置を取得
     */
    private getRandomSpawnPosition(location: string): Vec3 {
        // 場所に応じたスポーン範囲を設定
        const ranges: { [key: string]: { x: number, z: number } } = {
            garden: { x: 20, z: 20 },
            forest: { x: 40, z: 40 },
            mountain: { x: 30, z: 30 },
            cave: { x: 15, z: 15 },
            shrine: { x: 10, z: 10 },
            river: { x: 50, z: 10 },
            meadow: { x: 35, z: 35 },
            sacred_grove: { x: 15, z: 15 },
        };

        const range = ranges[location] || { x: 20, z: 20 };

        return new Vec3(
            (Math.random() - 0.5) * range.x * 2,
            0,
            (Math.random() - 0.5) * range.z * 2
        );
    }

    /**
     * 採取物を採取
     */
    public gatherForageable(instanceId: string): boolean {
        // 入力検証
        if (!instanceId || typeof instanceId !== 'string') {
            console.error('[ForagingSystem] Invalid instanceId provided to gatherForageable');
            return false;
        }

        const instance = this._activeForageables.get(instanceId);
        if (!instance) {
            console.warn(`[ForagingSystem] Instance not found: ${instanceId}`);
            return false;
        }

        if (instance.gathered) {
            console.warn(`[ForagingSystem] Instance already gathered: ${instanceId}`);
            return false;
        }

        const forageable = this._forageableDatabase.get(instance.forageableId);
        if (!forageable) {
            console.error(`[ForagingSystem] Forageable data not found for ID: ${instance.forageableId}`);
            return false;
        }

        try {
            // インベントリに追加
            const playerData = DataManager.instance.playerData;
            if (!playerData) {
                console.error('[ForagingSystem] PlayerData not available');
                return false;
            }

            playerData.addToInventory(forageable.id, 1);

            // 統計を更新
            if (!playerData.statistics.foragedItems) {
                playerData.statistics.foragedItems = {};
            }
            playerData.statistics.foragedItems[forageable.id] =
                (playerData.statistics.foragedItems[forageable.id] || 0) + 1;

            // 採取済みにする
            instance.gathered = true;

            // リスポーン時刻を設定（負の値を防ぐ）
            const minTime = Math.max(0, forageable.spawnSettings.minRespawnTime);
            const maxTime = Math.max(minTime, forageable.spawnSettings.maxRespawnTime);
            const respawnDelay = minTime + Math.random() * (maxTime - minTime);
            instance.respawnTime = Date.now() + (respawnDelay * 1000);

            console.log(`[ForagingSystem] Gathered: ${forageable.nameJP} (respawn in ${respawnDelay.toFixed(1)}s)`);

            EventManager.instance.emit('forageable_gathered', {
                forageable: forageable,
                instanceId: instanceId,
            });

            return true;
        } catch (error) {
            console.error('[ForagingSystem] Error gathering forageable:', error);
            return false;
        }
    }

    /**
     * リスポーンをチェック
     */
    private checkRespawns(): void {
        const now = Date.now();
        const toRemove: string[] = [];

        this._activeForageables.forEach((instance, id) => {
            if (instance.gathered && instance.respawnTime && now >= instance.respawnTime) {
                toRemove.push(id);
            }
        });

        toRemove.forEach(id => {
            this._activeForageables.delete(id);
        });
    }

    /**
     * 採取物のスポーンを試みる
     */
    private trySpawnForageables(): void {
        this._forageableDatabase.forEach(forageable => {
            const currentCount = this.countActiveByType(forageable.id);
            if (currentCount < forageable.spawnSettings.maxSimultaneous) {
                this.spawnForageable(forageable);
            }
        });
    }

    /**
     * 特定タイプのアクティブ数をカウント
     */
    private countActiveByType(forageableId: string): number {
        let count = 0;
        this._activeForageables.forEach(instance => {
            if (instance.forageableId === forageableId && !instance.gathered) {
                count++;
            }
        });
        return count;
    }

    /**
     * 採取物をIDで取得
     */
    public getForageableById(forageableId: string): ForageableData | null {
        return this._forageableDatabase.get(forageableId) || null;
    }

    /**
     * 全採取物を取得
     */
    public getAllForageables(): ForageableData[] {
        return Array.from(this._forageableDatabase.values());
    }

    /**
     * カテゴリ別採取物を取得
     */
    public getForageablesByCategory(category: ForageableCategory): ForageableData[] {
        return this.getAllForageables().filter(f => f.category === category);
    }

    /**
     * アクティブな採取物を取得
     */
    public getActiveForageables(): ForageableInstance[] {
        return Array.from(this._activeForageables.values()).filter(f => !f.gathered);
    }

    /**
     * 近くの採取物を取得
     */
    public getNearbyForageables(position: Vec3, radius: number): ForageableInstance[] {
        // 入力検証
        if (!position) {
            console.error('[ForagingSystem] Invalid position provided to getNearbyForageables');
            return [];
        }

        if (typeof radius !== 'number' || radius < 0) {
            console.error('[ForagingSystem] Invalid radius provided to getNearbyForageables');
            return [];
        }

        const nearby: ForageableInstance[] = [];

        try {
            this._activeForageables.forEach(instance => {
                if (instance.gathered) return;

                if (!instance.position) {
                    console.warn(`[ForagingSystem] Instance ${instance.id} has no position`);
                    return;
                }

                const distance = Vec3.distance(instance.position, position);
                if (distance <= radius) {
                    nearby.push(instance);
                }
            });
        } catch (error) {
            console.error('[ForagingSystem] Error getting nearby forageables:', error);
        }

        return nearby;
    }

    /**
     * インスタンスをロード
     */
    private loadForageableInstances(): void {
        const playerData = DataManager.instance.playerData;
        if (!playerData.forageableInstances) {
            playerData.forageableInstances = [];
            return;
        }

        // 保存されたインスタンスを復元
        playerData.forageableInstances.forEach((data: any) => {
            const instance: ForageableInstance = {
                id: data.id,
                forageableId: data.forageableId,
                position: new Vec3(data.position.x, data.position.y, data.position.z),
                spawnTime: data.spawnTime,
                respawnTime: data.respawnTime,
                gathered: data.gathered || false,
            };

            this._activeForageables.set(instance.id, instance);

            if (instance.id.includes('_')) {
                const idNum = parseInt(instance.id.split('_')[1]);
                if (!isNaN(idNum) && idNum >= this._nextInstanceId) {
                    this._nextInstanceId = idNum + 1;
                }
            }
        });

        console.log(`[ForagingSystem] Loaded ${this._activeForageables.size} instances from save.`);
    }

    /**
     * セーブデータに保存
     */
    public saveToPlayerData(): void {
        const playerData = DataManager.instance.playerData;

        // インスタンスを配列に変換
        const instances: any[] = [];
        this._activeForageables.forEach(instance => {
            instances.push({
                id: instance.id,
                forageableId: instance.forageableId,
                position: {
                    x: instance.position.x,
                    y: instance.position.y,
                    z: instance.position.z,
                },
                spawnTime: instance.spawnTime,
                respawnTime: instance.respawnTime,
                gathered: instance.gathered,
            });
        });

        playerData.forageableInstances = instances;
    }

    /**
     * クリーンアップ
     */
    public dispose(): void {
        this._forageableDatabase.clear();
        this._activeForageables.clear();
        this._initialized = false;
        console.log('[ForagingSystem] Disposed.');
    }
}
