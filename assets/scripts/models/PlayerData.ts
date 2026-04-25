import { _decorator } from 'cc';
const { ccclass, property } = _decorator;

/**
 * プレイヤーデータモデル
 * ゲーム進行状況、リソース、アンロックなどを管理
 */
@ccclass('PlayerData')
export class PlayerData {
    // プレイヤー情報
    @property
    public playerName: string = 'Minato';

    @property
    public level: number = 1;

    @property
    public experience: number = 0;

    // 通貨
    @property
    public purificationPoints: number = 0;  // 浄化ポイント（PP）

    @property
    public divineEssence: number = 0;  // 神聖エッセンス（DE）

    // リソース
    @property
    public resources: Map<string, number> = new Map([
        ['rice', 10],
        ['sugar', 10],
        ['water', 20],
        ['flowers', 5],
    ]);

    // 庭園データ
    @property
    public gardenSize: { width: number, height: number } = { width: 5, height: 5 };

    @property
    public gardenTiles: any[] = [];  // GardenTileDataの配列（後で実装）

    // 神コレクション
    @property
    public discoveredGods: string[] = [];  // 発見済み神ID

    @property
    public godFriendship: Map<string, number> = new Map();  // 神ID -> 友好度

    // ストーリー進行
    @property
    public unlockedStories: string[] = [];  // アンロック済みストーリーID

    @property
    public completedStories: string[] = [];  // 完了済みストーリーID

    // 実績
    @property
    public achievements: string[] = [];  // 獲得済み実績ID

    // アップグレード
    @property
    public upgrades: Map<string, number> = new Map([
        ['purificationRate', 1],  // 浄化速度
        ['idlePurification', 1],  // アイドル浄化
        ['gardenCapacity', 1],    // 庭園容量
    ]);

    // インベントリ（アイテムID -> 数量）
    @property
    public inventory: Map<string, number> = new Map();

    // 発見済み採集物
    @property
    public discoveredCollectibles: string[] = [];

    // 統計
    @property
    public statistics: {
        totalGodVisits: number;
        totalOfferingsServed: number;
        totalStoriesCompleted: number;
        totalFishCaught: number;
        totalBugsCaught: number;
        totalItemsCrafted: number;
        playTime: number;  // 秒単位
    } = {
        totalGodVisits: 0,
        totalOfferingsServed: 0,
        totalStoriesCompleted: 0,
        totalFishCaught: 0,
        totalBugsCaught: 0,
        totalItemsCrafted: 0,
        playTime: 0,
    };

    // クエストシステムデータ
    @property
    public activeQuests: any[] = [];  // QuestDataの配列

    @property
    public completedQuests: string[] = [];  // 完了したクエストID

    @property
    public lastDailyQuestDay: number = 0;

    // 装飾配置データ
    @property
    public placedDecorations: any[] = [];  // PlacedDecorationの配列

    // 会話システムデータ
    @property
    public talkedToday: string[] = [];  // 今日話した神のID

    @property
    public completedDialogues: string[] = [];  // 完了した会話ID

    // ショップシステムデータ
    @property
    public merchantVisit: {
        isVisiting: boolean;
        arrivalTime: number;
        departureTime: number;
        lastVisitDay: number;
    } = {
        isVisiting: false,
        arrivalTime: 0,
        departureTime: 0,
        lastVisitDay: 0,
    };

    // クラフトキュー（供物システム）
    @property
    public craftingQueue: any[] = [];  // CraftingTaskの配列

    // チュートリアルシステムデータ
    @property
    public completedTutorials: string[] = [];  // 完了したチュートリアルID

    @property
    public tutorialSkipped: boolean = false;  // すべてのチュートリアルをスキップしたか

    // プレイヤーカスタマイズデータ
    @property
    public playerCustomization: any = null;  // PlayerCustomizationSystemで初期化

    // 家カスタマイズデータ
    @property
    public houseCustomization: any = null;  // HouseCustomizationSystemで初期化

    // 実績システムデータ
    @property
    public achievementProgress: Map<string, number> = new Map();  // 実績ID -> 進捗値

    @property
    public consecutiveDays: number = 1;  // 連続プレイ日数

    @property
    public lastPlayDate: number = Date.now();  // 最後のプレイ日

    @property
    public plantsGrown: number = 0;  // 育てた植物の数

    // タイムスタンプ
    @property
    public lastSaveTime: number = Date.now();

    @property
    public firstPlayTime: number = Date.now();

    /**
     * デフォルト値で初期化
     */
    public static createDefault(): PlayerData {
        return new PlayerData();
    }

    /**
     * JSONからPlayerDataを復元
     */
    public static fromJSON(json: any): PlayerData {
        const data = new PlayerData();

        if (!json) return data;

        // 基本情報
        data.playerName = json.playerName || data.playerName;
        data.level = json.level || data.level;
        data.experience = json.experience || data.experience;

        // 通貨
        data.purificationPoints = json.purificationPoints || data.purificationPoints;
        data.divineEssence = json.divineEssence || data.divineEssence;

        // リソース
        if (json.resources) {
            data.resources = new Map(Object.entries(json.resources));
        }

        // インベントリ
        if (json.inventory) {
            data.inventory = new Map(Object.entries(json.inventory));
        }

        // 発見済み採集物
        data.discoveredCollectibles = json.discoveredCollectibles || [];

        // 庭園
        if (json.gardenSize) {
            data.gardenSize = json.gardenSize;
        }
        data.gardenTiles = json.gardenTiles || [];

        // 神コレクション
        data.discoveredGods = json.discoveredGods || [];
        if (json.godFriendship) {
            data.godFriendship = new Map(Object.entries(json.godFriendship));
        }

        // ストーリー
        data.unlockedStories = json.unlockedStories || [];
        data.completedStories = json.completedStories || [];

        // 実績
        data.achievements = json.achievements || [];

        // アップグレード
        if (json.upgrades) {
            data.upgrades = new Map(Object.entries(json.upgrades));
        }

        // 統計
        if (json.statistics) {
            data.statistics = { ...data.statistics, ...json.statistics };
        }

        // クエストシステムデータ
        data.activeQuests = json.activeQuests || [];
        data.completedQuests = json.completedQuests || [];
        data.lastDailyQuestDay = json.lastDailyQuestDay || 0;

        // 装飾配置データ
        data.placedDecorations = json.placedDecorations || [];

        // 会話システムデータ
        data.talkedToday = json.talkedToday || [];
        data.completedDialogues = json.completedDialogues || [];

        // ショップシステムデータ
        if (json.merchantVisit) {
            data.merchantVisit = { ...data.merchantVisit, ...json.merchantVisit };
        }

        // クラフトキュー
        data.craftingQueue = json.craftingQueue || [];

        // チュートリアルシステムデータ
        data.completedTutorials = json.completedTutorials || [];
        data.tutorialSkipped = json.tutorialSkipped || false;

        // プレイヤーカスタマイズデータ
        data.playerCustomization = json.playerCustomization || null;

        // 家カスタマイズデータ
        data.houseCustomization = json.houseCustomization || null;

        // 実績システムデータ
        if (json.achievementProgress) {
            data.achievementProgress = new Map(Object.entries(json.achievementProgress));
        }
        data.consecutiveDays = json.consecutiveDays || 1;
        data.lastPlayDate = json.lastPlayDate || Date.now();
        data.plantsGrown = json.plantsGrown || 0;

        // タイムスタンプ
        data.lastSaveTime = json.lastSaveTime || data.lastSaveTime;
        data.firstPlayTime = json.firstPlayTime || data.firstPlayTime;

        return data;
    }

    /**
     * PlayerDataをJSONに変換
     */
    public toJSON(): any {
        return {
            playerName: this.playerName,
            level: this.level,
            experience: this.experience,
            purificationPoints: this.purificationPoints,
            divineEssence: this.divineEssence,
            resources: Object.fromEntries(this.resources),
            inventory: Object.fromEntries(this.inventory),
            discoveredCollectibles: this.discoveredCollectibles,
            gardenSize: this.gardenSize,
            gardenTiles: this.gardenTiles,
            discoveredGods: this.discoveredGods,
            godFriendship: Object.fromEntries(this.godFriendship),
            unlockedStories: this.unlockedStories,
            completedStories: this.completedStories,
            achievements: this.achievements,
            upgrades: Object.fromEntries(this.upgrades),
            statistics: this.statistics,
            activeQuests: this.activeQuests,
            completedQuests: this.completedQuests,
            lastDailyQuestDay: this.lastDailyQuestDay,
            placedDecorations: this.placedDecorations,
            talkedToday: this.talkedToday,
            completedDialogues: this.completedDialogues,
            merchantVisit: this.merchantVisit,
            craftingQueue: this.craftingQueue,
            completedTutorials: this.completedTutorials,
            tutorialSkipped: this.tutorialSkipped,
            playerCustomization: this.playerCustomization,
            houseCustomization: this.houseCustomization,
            achievementProgress: Object.fromEntries(this.achievementProgress),
            consecutiveDays: this.consecutiveDays,
            lastPlayDate: this.lastPlayDate,
            plantsGrown: this.plantsGrown,
            lastSaveTime: this.lastSaveTime,
            firstPlayTime: this.firstPlayTime,
        };
    }

    /**
     * リソースを追加
     */
    public addResource(resourceId: string, amount: number): void {
        const current = this.resources.get(resourceId) || 0;
        this.resources.set(resourceId, current + amount);
    }

    /**
     * リソースを消費
     * @returns 成功した場合true
     */
    public consumeResource(resourceId: string, amount: number): boolean {
        const current = this.resources.get(resourceId) || 0;
        if (current < amount) {
            return false;
        }
        this.resources.set(resourceId, current - amount);
        return true;
    }

    /**
     * リソースの所持量を取得
     */
    public getResource(resourceId: string): number {
        return this.resources.get(resourceId) || 0;
    }

    /**
     * 経験値を追加してレベルアップチェック
     * @returns レベルアップした場合true
     */
    public addExperience(amount: number): boolean {
        this.experience += amount;
        const requiredXP = this.getRequiredExperience();

        if (this.experience >= requiredXP) {
            this.level++;
            this.experience -= requiredXP;
            return true;
        }
        return false;
    }

    /**
     * 次のレベルに必要な経験値を計算
     */
    public getRequiredExperience(): number {
        // 簡単な経験値計算式: level * 100
        return this.level * 100;
    }

    /**
     * インベントリにアイテムを追加
     */
    public addToInventory(itemId: string, amount: number): void {
        const current = this.inventory.get(itemId) || 0;
        this.inventory.set(itemId, current + amount);
    }

    /**
     * インベントリからアイテムを消費
     * @returns 成功した場合true
     */
    public consumeFromInventory(itemId: string, amount: number): boolean {
        const current = this.inventory.get(itemId) || 0;
        if (current < amount) {
            return false;
        }
        this.inventory.set(itemId, current - amount);
        return true;
    }

    /**
     * インベントリのアイテム数を取得
     */
    public getInventoryCount(itemId: string): number {
        return this.inventory.get(itemId) || 0;
    }
}
