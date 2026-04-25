import { _decorator } from 'cc';

const { ccclass } = _decorator;

/**
 * ツールタイプ
 */
export enum ToolType {
    FISHING_ROD = 'fishing_rod',
    BUG_NET = 'bug_net',
    SHOVEL = 'shovel',
    WATERING_CAN = 'watering_can',
    AXE = 'axe',
}

/**
 * ツールティア（アップグレードレベル）
 */
export enum ToolTier {
    TIER_1 = 1,  // 基本
    TIER_2 = 2,  // 改良
    TIER_3 = 3,  // 高級
    TIER_4 = 4,  // 最高級
}

/**
 * ツールアップグレードコスト
 */
export interface ToolUpgradeCost {
    coins: number;
    materials: Array<{
        resourceId: string;
        amount: number;
    }>;
}

/**
 * ツール統計（効果）
 */
export interface ToolStats {
    // 釣り竿専用
    catchRateBonus?: number;      // 釣れる確率ボーナス (0.0 - 1.0)
    rareFishChance?: number;       // レア魚確率 (0.0 - 1.0)

    // 虫取り網専用
    catchSpeedBonus?: number;      // 捕獲速度ボーナス (1.0 = 通常, 1.5 = 50%速い)
    catchRangeBonus?: number;      // 捕獲範囲ボーナス (ピクセル)

    // シャベル専用
    digSpeedBonus?: number;        // 掘る速度ボーナス
    rareFindChance?: number;       // レアアイテム発見確率

    // じょうろ専用
    waterCapacity?: number;        // 水容量（一度に水やりできる数）
    growthSpeedBonus?: number;     // 成長速度ボーナス

    // 斧専用
    chopSpeedBonus?: number;       // 伐採速度ボーナス
    woodYieldBonus?: number;       // 木材収量ボーナス

    // 共通
    durabilityBonus?: number;      // 耐久度ボーナス
}

/**
 * ツールデータ
 */
export class ToolData {
    public id: string;
    public type: ToolType;
    public tier: ToolTier;
    public name: string;
    public nameJP: string;
    public description: string;
    public iconPath: string;
    public spritePath: string;

    // ステータス
    public stats: ToolStats;

    // アップグレード情報
    public upgradeCost?: ToolUpgradeCost;
    public nextTierId?: string;  // 次のティアのツールID

    // アンロック条件
    public unlockedAtLevel: number;

    constructor(data: Partial<ToolData>) {
        Object.assign(this, data);
    }

    /**
     * JSONからToolDataを作成
     */
    public static fromJSON(json: any): ToolData {
        return new ToolData({
            id: json.id,
            type: json.type as ToolType,
            tier: json.tier as ToolTier,
            name: json.name,
            nameJP: json.nameJP,
            description: json.description,
            iconPath: json.iconPath,
            spritePath: json.spritePath,
            stats: json.stats || {},
            upgradeCost: json.upgradeCost,
            nextTierId: json.nextTierId,
            unlockedAtLevel: json.unlockedAtLevel || 1,
        });
    }

    /**
     * JSONに変換
     */
    public toJSON(): any {
        return {
            id: this.id,
            type: this.type,
            tier: this.tier,
            name: this.name,
            nameJP: this.nameJP,
            description: this.description,
            iconPath: this.iconPath,
            spritePath: this.spritePath,
            stats: this.stats,
            upgradeCost: this.upgradeCost,
            nextTierId: this.nextTierId,
            unlockedAtLevel: this.unlockedAtLevel,
        };
    }

    /**
     * このツールはアップグレード可能か
     */
    public canUpgrade(): boolean {
        return !!this.nextTierId && !!this.upgradeCost;
    }

    /**
     * ツールティア名を取得
     */
    public getTierName(): string {
        const tierNames: { [key: number]: string } = {
            [ToolTier.TIER_1]: '基本',
            [ToolTier.TIER_2]: '改良',
            [ToolTier.TIER_3]: '高級',
            [ToolTier.TIER_4]: '最高級',
        };
        return tierNames[this.tier] || '不明';
    }

    /**
     * ツールタイプ名を取得
     */
    public getTypeName(): string {
        const typeNames: { [key: string]: string } = {
            [ToolType.FISHING_ROD]: '釣り竿',
            [ToolType.BUG_NET]: '虫取り網',
            [ToolType.SHOVEL]: 'シャベル',
            [ToolType.WATERING_CAN]: 'じょうろ',
            [ToolType.AXE]: '斧',
        };
        return typeNames[this.type] || '不明';
    }

    /**
     * ツールの完全な表示名を取得
     */
    public getFullName(): string {
        return `${this.nameJP} (${this.getTierName()})`;
    }
}
