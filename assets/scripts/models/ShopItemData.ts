import { _decorator } from 'cc';
import { Season } from '../core/TimeManager';
const { ccclass, property } = _decorator;

/**
 * ショップアイテムのカテゴリ
 */
export enum ShopItemCategory {
    FURNITURE = 'furniture',     // 家具
    DECORATION = 'decoration',   // 装飾
    TOOL = 'tool',               // 道具
    SEED = 'seed',               // 種
    MATERIAL = 'material',       // 素材
    RECIPE = 'recipe',           // レシピ
    SPECIAL = 'special',         // 特別アイテム
}

/**
 * ショップアイテムデータ
 */
@ccclass('ShopItemData')
export class ShopItemData {
    @property
    public id: string = '';

    @property
    public name: string = '';

    @property
    public nameJP: string = '';

    @property
    public description: string = '';

    @property
    public descriptionJP: string = '';

    @property
    public category: ShopItemCategory = ShopItemCategory.MATERIAL;

    // スプライト
    @property
    public iconPath: string = '';

    // 価格
    @property
    public buyPrice: number = 100;      // 購入価格

    @property
    public sellPrice: number = 25;      // 売却価格（通常は購入価格の1/4）

    // 在庫
    @property
    public stock: number = -1;          // -1 = 無制限

    // 出現条件
    @property
    public availabilityConditions: {
        seasons?: Season[];             // 特定の季節のみ
        minLevel?: number;              // 最小プレイヤーレベル
        requiredQuest?: string;         // 特定のクエスト完了後
        rarity?: number;                // レア度（0-1、0が一般的）
    } = {};

    /**
     * JSONからShopItemDataを作成
     */
    public static fromJSON(json: any): ShopItemData {
        const data = new ShopItemData();

        data.id = json.id || '';
        data.name = json.name || '';
        data.nameJP = json.nameJP || '';
        data.description = json.description || '';
        data.descriptionJP = json.descriptionJP || '';
        data.category = json.category || ShopItemCategory.MATERIAL;
        data.iconPath = json.iconPath || '';
        data.buyPrice = json.buyPrice || 100;
        data.sellPrice = json.sellPrice || 25;
        data.stock = json.stock !== undefined ? json.stock : -1;

        if (json.availabilityConditions) {
            data.availabilityConditions = { ...json.availabilityConditions };
        }

        return data;
    }

    /**
     * ShopItemDataをJSONに変換
     */
    public toJSON(): any {
        return {
            id: this.id,
            name: this.name,
            nameJP: this.nameJP,
            description: this.description,
            descriptionJP: this.descriptionJP,
            category: this.category,
            iconPath: this.iconPath,
            buyPrice: this.buyPrice,
            sellPrice: this.sellPrice,
            stock: this.stock,
            availabilityConditions: this.availabilityConditions,
        };
    }
}
