import { _decorator } from 'cc';

const { ccclass } = _decorator;

/**
 * 採取物カテゴリ
 */
export enum ForageableCategory {
    HERB = 'herb',           // 薬草
    FLOWER = 'flower',       // 花
    MUSHROOM = 'mushroom',   // キノコ
    BERRY = 'berry',         // ベリー
    WOOD = 'wood',           // 木材
    STONE = 'stone',         // 石
    MINERAL = 'mineral',     // 鉱物
}

/**
 * 採取物の出現設定
 */
export interface ForageableSpawnSettings {
    spawnChance: number;      // 出現確率 (0.0 - 1.0)
    spawnLocations: string[]; // 出現場所 (garden, forest, mountain, etc.)
    minRespawnTime: number;   // 最小リスポーン時間（秒）
    maxRespawnTime: number;   // 最大リスポーン時間（秒）
    seasons: string[];        // 出現する季節
    timeOfDay?: string[];     // 出現する時間帯 (morning, afternoon, evening, night)
    weather?: string[];       // 出現する天候
    maxSimultaneous: number;  // 同時出現最大数
}

/**
 * 採取物データ
 */
export class ForageableData {
    public id: string;
    public category: ForageableCategory;
    public name: string;
    public nameJP: string;
    public description: string;
    public descriptionJP: string;

    // ビジュアル
    public iconPath: string;
    public modelPath: string;

    // 価値
    public sellPrice: number;
    public rarity: number;        // 1-5 (1=common, 5=legendary)

    // 出現設定
    public spawnSettings: ForageableSpawnSettings;

    // 用途
    public usages: string[];      // crafting, cooking, offering, etc.

    // 効果（オプション）
    public effects?: {
        healing?: number;         // 体力回復
        energy?: number;          // エネルギー回復
        purification?: number;    // 浄化効果
    };

    constructor(data: Partial<ForageableData>) {
        Object.assign(this, data);
    }

    /**
     * JSONからForageableDataを作成
     */
    public static fromJSON(json: any): ForageableData {
        return new ForageableData({
            id: json.id,
            category: json.category as ForageableCategory,
            name: json.name,
            nameJP: json.nameJP,
            description: json.description,
            descriptionJP: json.descriptionJP,
            iconPath: json.iconPath,
            modelPath: json.modelPath,
            sellPrice: json.sellPrice || 10,
            rarity: json.rarity || 1,
            spawnSettings: json.spawnSettings,
            usages: json.usages || [],
            effects: json.effects,
        });
    }

    /**
     * JSONに変換
     */
    public toJSON(): any {
        return {
            id: this.id,
            category: this.category,
            name: this.name,
            nameJP: this.nameJP,
            description: this.description,
            descriptionJP: this.descriptionJP,
            iconPath: this.iconPath,
            modelPath: this.modelPath,
            sellPrice: this.sellPrice,
            rarity: this.rarity,
            spawnSettings: this.spawnSettings,
            usages: this.usages,
            effects: this.effects,
        };
    }

    /**
     * 現在出現可能かチェック
     */
    public canSpawnNow(
        season: string,
        hour: number,
        weather: string,
        location: string
    ): boolean {
        const settings = this.spawnSettings;

        // 季節チェック
        if (settings.seasons && settings.seasons.length > 0) {
            if (!settings.seasons.includes(season)) {
                return false;
            }
        }

        // 場所チェック
        if (settings.spawnLocations && settings.spawnLocations.length > 0) {
            if (!settings.spawnLocations.includes(location)) {
                return false;
            }
        }

        // 時間帯チェック
        if (settings.timeOfDay && settings.timeOfDay.length > 0) {
            const timeOfDay = this.getTimeOfDay(hour);
            if (!settings.timeOfDay.includes(timeOfDay)) {
                return false;
            }
        }

        // 天候チェック
        if (settings.weather && settings.weather.length > 0) {
            if (!settings.weather.includes(weather)) {
                return false;
            }
        }

        return true;
    }

    /**
     * 時刻から時間帯を取得
     */
    private getTimeOfDay(hour: number): string {
        if (hour >= 6 && hour < 12) return 'morning';
        if (hour >= 12 && hour < 17) return 'afternoon';
        if (hour >= 17 && hour < 21) return 'evening';
        return 'night';
    }

    /**
     * レアリティ名を取得
     */
    public getRarityName(): string {
        const rarityNames = ['', 'コモン', 'アンコモン', 'レア', 'エピック', 'レジェンダリー'];
        return rarityNames[this.rarity] || '不明';
    }

    /**
     * カテゴリ名を取得
     */
    public getCategoryName(): string {
        const categoryNames: { [key: string]: string } = {
            [ForageableCategory.HERB]: '薬草',
            [ForageableCategory.FLOWER]: '花',
            [ForageableCategory.MUSHROOM]: 'キノコ',
            [ForageableCategory.BERRY]: 'ベリー',
            [ForageableCategory.WOOD]: '木材',
            [ForageableCategory.STONE]: '石',
            [ForageableCategory.MINERAL]: '鉱物',
        };
        return categoryNames[this.category] || '不明';
    }
}
