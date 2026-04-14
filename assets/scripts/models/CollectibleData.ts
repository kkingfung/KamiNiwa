import { _decorator } from 'cc';
import { Season, Weather } from '../core/TimeManager';
const { ccclass, property } = _decorator;

/**
 * 採集物のカテゴリ
 */
export enum CollectibleCategory {
    FISH = 'fish',          // 魚
    BUG = 'bug',            // 虫
    FLOWER = 'flower',      // 花
    HERB = 'herb',          // 薬草
    FRUIT = 'fruit',        // 果物
    FOSSIL = 'fossil',      // 化石
    ARTIFACT = 'artifact',  // 遺物
}

/**
 * レアリティ
 */
export enum Rarity {
    COMMON = 'common',           // 普通
    UNCOMMON = 'uncommon',       // やや珍しい
    RARE = 'rare',               // レア
    VERY_RARE = 'very_rare',     // 激レア
    LEGENDARY = 'legendary',      // 伝説
}

/**
 * 採集可能アイテムデータ
 */
@ccclass('CollectibleData')
export class CollectibleData {
    @property
    public id: string = '';

    @property
    public name: string = '';          // 英語名

    @property
    public nameJP: string = '';        // 日本語名

    @property
    public description: string = '';   // 説明

    @property
    public category: CollectibleCategory = CollectibleCategory.FISH;

    @property
    public rarity: Rarity = Rarity.COMMON;

    // スプライト
    @property
    public iconPath: string = '';

    @property
    public spritePath: string = '';

    // 出現条件
    @property
    public spawnConditions: {
        seasons: Season[];          // 出現する季節
        timeStart: number;          // 出現開始時刻（時）
        timeEnd: number;            // 出現終了時刻（時）
        weather?: Weather[];        // 特定の天気のみ出現
        locations: string[];        // 出現場所
    } = {
        seasons: [Season.SPRING, Season.SUMMER, Season.AUTUMN, Season.WINTER],
        timeStart: 0,
        timeEnd: 23,
        locations: [],
    };

    // ゲーム設定
    @property
    public gameSettings: {
        spawnChance: number;        // 出現確率 (0-1)
        catchDifficulty: number;    // 捕獲難易度 (1-5)
        size?: string;              // サイズ（魚用）
        speed?: number;             // 移動速度（虫用）
    } = {
        spawnChance: 0.5,
        catchDifficulty: 1,
    };

    // 価値
    @property
    public sellPrice: number = 10;  // 売却価格

    // 神の好み
    @property
    public lovedByGods: string[] = [];  // このアイテムを好む神のID

    /**
     * JSONからCollectibleDataを作成
     */
    public static fromJSON(json: any): CollectibleData {
        const data = new CollectibleData();

        data.id = json.id || '';
        data.name = json.name || '';
        data.nameJP = json.nameJP || '';
        data.description = json.description || '';
        data.category = json.category || CollectibleCategory.FISH;
        data.rarity = json.rarity || Rarity.COMMON;

        data.iconPath = json.iconPath || '';
        data.spritePath = json.spritePath || '';

        if (json.spawnConditions) {
            data.spawnConditions = { ...data.spawnConditions, ...json.spawnConditions };
        }

        if (json.gameSettings) {
            data.gameSettings = { ...data.gameSettings, ...json.gameSettings };
        }

        data.sellPrice = json.sellPrice || 10;
        data.lovedByGods = json.lovedByGods || [];

        return data;
    }

    /**
     * CollectibleDataをJSONに変換
     */
    public toJSON(): any {
        return {
            id: this.id,
            name: this.name,
            nameJP: this.nameJP,
            description: this.description,
            category: this.category,
            rarity: this.rarity,
            iconPath: this.iconPath,
            spritePath: this.spritePath,
            spawnConditions: this.spawnConditions,
            gameSettings: this.gameSettings,
            sellPrice: this.sellPrice,
            lovedByGods: this.lovedByGods,
        };
    }

    /**
     * 現在の条件で出現可能かチェック
     */
    public canSpawnNow(season: Season, hour: number, weather: Weather, location: string): boolean {
        // 季節チェック
        if (!this.spawnConditions.seasons.includes(season)) {
            return false;
        }

        // 時間チェック
        if (hour < this.spawnConditions.timeStart || hour > this.spawnConditions.timeEnd) {
            return false;
        }

        // 天気チェック
        if (this.spawnConditions.weather && !this.spawnConditions.weather.includes(weather)) {
            return false;
        }

        // 場所チェック
        if (!this.spawnConditions.locations.includes(location)) {
            return false;
        }

        return true;
    }
}
