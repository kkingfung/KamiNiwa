import { _decorator } from 'cc';
const { ccclass, property } = _decorator;

/**
 * 供物のカテゴリ
 */
export enum OfferingCategory {
    JAPANESE_SWEETS = 'japanese_sweets',  // 和菓子
    DRINKS = 'drinks',                    // 飲み物
    NATURE = 'nature',                    // 自然物
    INCENSE = 'incense',                  // 香
    SEASONAL = 'seasonal',                // 季節物
}

/**
 * 供物データ定義
 */
@ccclass('OfferingData')
export class OfferingData {
    @property
    public id: string = '';

    @property
    public name: string = '';

    @property
    public nameJP: string = '';  // 日本語名

    @property
    public description: string = '';

    @property
    public category: OfferingCategory = OfferingCategory.JAPANESE_SWEETS;

    // スプライト
    @property
    public iconPath: string = '';

    // クラフト設定
    @property
    public craftingRecipe: {
        resources: { resourceId: string, amount: number }[];
        craftTime: number;  // クラフト時間（秒）
        unlockedAtLevel: number;  // アンロックレベル
    } = {
        resources: [],
        craftTime: 0,
        unlockedAtLevel: 1,
    };

    // 効果
    @property
    public effects: {
        friendshipBonus: number;        // 友好度ボーナス
        attractionBoost: number;        // 召喚確率ブースト（0-1）
        purificationBonus?: number;     // 浄化ポイントボーナス
    } = {
        friendshipBonus: 5,
        attractionBoost: 0,
    };

    // どの神が好むか
    @property
    public lovedByGods: string[] = [];  // 神ID配列

    /**
     * JSONから OfferingData を作成
     */
    public static fromJSON(json: any): OfferingData {
        const data = new OfferingData();

        data.id = json.id || '';
        data.name = json.name || '';
        data.nameJP = json.nameJP || '';
        data.description = json.description || '';
        data.category = json.category || OfferingCategory.JAPANESE_SWEETS;

        data.iconPath = json.iconPath || '';

        if (json.craftingRecipe) {
            data.craftingRecipe = { ...data.craftingRecipe, ...json.craftingRecipe };
        }

        if (json.effects) {
            data.effects = { ...data.effects, ...json.effects };
        }

        data.lovedByGods = json.lovedByGods || [];

        return data;
    }

    /**
     * OfferingData を JSON に変換
     */
    public toJSON(): any {
        return {
            id: this.id,
            name: this.name,
            nameJP: this.nameJP,
            description: this.description,
            category: this.category,
            iconPath: this.iconPath,
            craftingRecipe: this.craftingRecipe,
            effects: this.effects,
            lovedByGods: this.lovedByGods,
        };
    }
}
