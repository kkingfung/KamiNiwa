import { _decorator } from 'cc';
const { ccclass, property } = _decorator;

/**
 * 神のタイプ
 */
export enum GodType {
    MOUNTAIN = 'mountain',     // 山神
    RIVER = 'river',           // 河神
    SKY = 'sky',               // 天神
    FOREST = 'forest',         // 森精霊
    EARTH = 'earth',           // 土神
    CELESTIAL = 'celestial',   // 天界
}

/**
 * 神のレアリティ
 */
export enum GodRarity {
    COMMON = 'common',         // 普通
    UNCOMMON = 'uncommon',     // 珍しい
    RARE = 'rare',             // レア
    EPIC = 'epic',             // エピック
    LEGENDARY = 'legendary',   // 伝説
}

/**
 * 神の訪問状態
 */
export enum GodVisitState {
    NOT_DISCOVERED = 'not_discovered',  // 未発見
    DISCOVERED = 'discovered',          // 発見済み
    VISITING = 'visiting',              // 訪問中
    RESIDENT = 'resident',              // 常駐（高友好度）
}

/**
 * 神データ定義
 */
@ccclass('GodData')
export class GodData {
    @property
    public id: string = '';

    @property
    public name: string = '';

    @property
    public nameJP: string = '';  // 日本語名

    @property
    public description: string = '';

    @property
    public type: GodType = GodType.FOREST;

    @property
    public rarity: GodRarity = GodRarity.COMMON;

    @property
    public state: GodVisitState = GodVisitState.NOT_DISCOVERED;

    // アイコン/スプライト
    @property
    public iconPath: string = '';

    @property
    public spritePath: string = '';

    // 召喚条件
    @property
    public attractionRequirements: {
        minPurityLevel: number;         // 最小浄化レベル
        requiredGardenFeatures: string[];  // 必要な庭園要素
        requiredOffering?: string;      // 必要な供物（オプション）
        minPlayerLevel?: number;        // 最小プレイヤーレベル
    } = {
        minPurityLevel: 0,
        requiredGardenFeatures: [],
    };

    // 好みの供物
    @property
    public favoriteOfferings: string[] = [];  // 供物ID配列

    // 訪問設定
    @property
    public visitSettings: {
        visitDuration: number;          // 滞在時間（秒）
        visitCooldown: number;          // 再訪問までのクールダウン（秒）
        attractionChance: number;       // 訪問確率（0-1）
    } = {
        visitDuration: 300,  // 5分
        visitCooldown: 3600,  // 1時間
        attractionChance: 0.1,
    };

    // 報酬
    @property
    public visitRewards: {
        purificationPoints: number;
        divineEssence: number;
        possibleResources: { resourceId: string, amount: number }[];
    } = {
        purificationPoints: 10,
        divineEssence: 1,
        possibleResources: [],
    };

    // 友好度設定
    @property
    public friendshipSettings: {
        maxFriendship: number;          // 最大友好度
        friendshipPerVisit: number;     // 訪問ごとの友好度増加
        friendshipPerOffering: number;  // 供物提供ごとの友好度増加
    } = {
        maxFriendship: 100,
        friendshipPerVisit: 1,
        friendshipPerOffering: 5,
    };

    // ストーリーチャプター
    @property
    public storyChapters: string[] = [];  // ストーリーID配列

    /**
     * JSONから GodData を作成
     */
    public static fromJSON(json: any): GodData {
        const data = new GodData();

        data.id = json.id || '';
        data.name = json.name || '';
        data.nameJP = json.nameJP || '';
        data.description = json.description || '';
        data.type = json.type || GodType.FOREST;
        data.rarity = json.rarity || GodRarity.COMMON;
        data.state = json.state || GodVisitState.NOT_DISCOVERED;

        data.iconPath = json.iconPath || '';
        data.spritePath = json.spritePath || '';

        if (json.attractionRequirements) {
            data.attractionRequirements = { ...data.attractionRequirements, ...json.attractionRequirements };
        }

        data.favoriteOfferings = json.favoriteOfferings || [];

        if (json.visitSettings) {
            data.visitSettings = { ...data.visitSettings, ...json.visitSettings };
        }

        if (json.visitRewards) {
            data.visitRewards = { ...data.visitRewards, ...json.visitRewards };
        }

        if (json.friendshipSettings) {
            data.friendshipSettings = { ...data.friendshipSettings, ...json.friendshipSettings };
        }

        data.storyChapters = json.storyChapters || [];

        return data;
    }

    /**
     * GodData を JSON に変換
     */
    public toJSON(): any {
        return {
            id: this.id,
            name: this.name,
            nameJP: this.nameJP,
            description: this.description,
            type: this.type,
            rarity: this.rarity,
            state: this.state,
            iconPath: this.iconPath,
            spritePath: this.spritePath,
            attractionRequirements: this.attractionRequirements,
            favoriteOfferings: this.favoriteOfferings,
            visitSettings: this.visitSettings,
            visitRewards: this.visitRewards,
            friendshipSettings: this.friendshipSettings,
            storyChapters: this.storyChapters,
        };
    }
}
