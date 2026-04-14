import { _decorator } from 'cc';
const { ccclass, property } = _decorator;

/**
 * 庭園タイルのタイプ
 */
export enum TileType {
    EMPTY = 'empty',           // 空き
    GRASS = 'grass',           // 草地
    SHRINE = 'shrine',         // 祠
    POND = 'pond',             // 池
    TREE = 'tree',             // 木
    FLOWER_BED = 'flower_bed', // 花壇
    STONE_LANTERN = 'stone_lantern',  // 石灯籠
    ROCK = 'rock',             // 岩
    BAMBOO = 'bamboo',         // 竹
    BRIDGE = 'bridge',         // 橋
}

/**
 * 汚染レベル
 */
export enum CorruptionLevel {
    CLEAN = 0,                 // 清浄
    SLIGHTLY_CORRUPTED = 1,    // 軽度の汚染
    CORRUPTED = 2,             // 汚染
    HEAVILY_CORRUPTED = 3,     // 重度の汚染
}

/**
 * 庭園タイルデータ
 */
@ccclass('GardenTileData')
export class GardenTileData {
    @property
    public x: number = 0;  // グリッド X座標

    @property
    public y: number = 0;  // グリッド Y座標

    @property
    public tileType: TileType = TileType.EMPTY;

    @property
    public corruptionLevel: CorruptionLevel = CorruptionLevel.CLEAN;

    @property
    public upgradeLevel: number = 0;  // アップグレードレベル（0-3）

    @property
    public isUnlocked: boolean = false;  // アンロック済みか

    @property
    public lastPurificationTime: number = 0;  // 最後に浄化した時刻

    // タイル固有のプロパティ
    @property
    public properties: {
        resourceType?: string;         // 生成するリソース（花壇など）
        resourceAmount?: number;        // リソース量
        harvestCooldown?: number;       // 収穫クールダウン（秒）
        attractionBonus?: number;       // 召喚ボーナス
        godTypeBonus?: string;          // 特定神タイプへのボーナス
    } = {};

    /**
     * コンストラクタ
     */
    constructor(x: number = 0, y: number = 0) {
        this.x = x;
        this.y = y;
    }

    /**
     * JSONから GardenTileData を作成
     */
    public static fromJSON(json: any): GardenTileData {
        const data = new GardenTileData();

        data.x = json.x || 0;
        data.y = json.y || 0;
        data.tileType = json.tileType || TileType.EMPTY;
        data.corruptionLevel = json.corruptionLevel || CorruptionLevel.CLEAN;
        data.upgradeLevel = json.upgradeLevel || 0;
        data.isUnlocked = json.isUnlocked || false;
        data.lastPurificationTime = json.lastPurificationTime || 0;

        if (json.properties) {
            data.properties = { ...json.properties };
        }

        return data;
    }

    /**
     * GardenTileData を JSON に変換
     */
    public toJSON(): any {
        return {
            x: this.x,
            y: this.y,
            tileType: this.tileType,
            corruptionLevel: this.corruptionLevel,
            upgradeLevel: this.upgradeLevel,
            isUnlocked: this.isUnlocked,
            lastPurificationTime: this.lastPurificationTime,
            properties: this.properties,
        };
    }

    /**
     * タイルを浄化
     */
    public purify(): number {
        const previousLevel = this.corruptionLevel;
        this.corruptionLevel = CorruptionLevel.CLEAN;
        this.lastPurificationTime = Date.now();

        // 汚染レベルに応じたポイントを返す
        return (previousLevel + 1) * 10;
    }

    /**
     * タイルを汚染
     */
    public corrupt(amount: number = 1): void {
        this.corruptionLevel = Math.min(
            CorruptionLevel.HEAVILY_CORRUPTED,
            this.corruptionLevel + amount
        ) as CorruptionLevel;
    }

    /**
     * タイルをアップグレード
     */
    public upgrade(): boolean {
        if (this.upgradeLevel >= 3) {
            return false;
        }
        this.upgradeLevel++;
        return true;
    }

    /**
     * 浄化が必要かチェック
     */
    public needsPurification(): boolean {
        return this.corruptionLevel > CorruptionLevel.CLEAN;
    }

    /**
     * リソース生成可能かチェック
     */
    public canHarvest(): boolean {
        if (!this.properties.resourceType || !this.properties.harvestCooldown) {
            return false;
        }

        const timeSinceLastHarvest = (Date.now() - this.lastPurificationTime) / 1000;
        return timeSinceLastHarvest >= this.properties.harvestCooldown;
    }
}
