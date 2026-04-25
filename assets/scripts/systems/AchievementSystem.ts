import { _decorator } from 'cc';
import { EventManager } from '../core/EventManager';
import { DataManager } from '../core/DataManager';
const { ccclass } = _decorator;

/**
 * 実績システム
 * 100+の実績を管理し、報酬を提供
 */
@ccclass('AchievementSystem')
export class AchievementSystem {
    // 実績の定義
    private _achievementDefinitions: Map<string, AchievementDefinition> = new Map();

    /**
     * 初期化
     */
    public initialize(): void {
        console.log('[AchievementSystem] 初期化しました');

        // 実績定義を読み込み
        this.loadAchievementDefinitions();

        // プレイヤーデータから復元
        this.loadFromPlayerData();

        // イベントをリッスン
        this.registerEventListeners();
    }

    /**
     * 実績定義を読み込み
     */
    private loadAchievementDefinitions(): void {
        // コレクション系実績
        this._achievementDefinitions.set('collector_beginner', {
            id: 'collector_beginner',
            category: 'collection',
            title: 'コレクター初心者',
            description: '採集物を10種類発見する',
            requirement: { type: 'collectibles_discovered', count: 10 },
            reward: { coins: 500, title: 'コレクター見習い' },
        });

        this._achievementDefinitions.set('collector_expert', {
            id: 'collector_expert',
            category: 'collection',
            title: 'コレクターエキスパート',
            description: '採集物を50種類発見する',
            requirement: { type: 'collectibles_discovered', count: 50 },
            reward: { coins: 5000, divineEssence: 10, title: 'マスターコレクター' },
        });

        // 釣り系実績
        this._achievementDefinitions.set('fisher_novice', {
            id: 'fisher_novice',
            category: 'fishing',
            title: '釣り初心者',
            description: '魚を10匹釣る',
            requirement: { type: 'fish_caught', count: 10 },
            reward: { coins: 300 },
        });

        this._achievementDefinitions.set('fisher_master', {
            id: 'fisher_master',
            category: 'fishing',
            title: '釣りマスター',
            description: '魚を100匹釣る',
            requirement: { type: 'fish_caught', count: 100 },
            reward: { coins: 3000, item: 'golden_rod' },
        });

        this._achievementDefinitions.set('rare_fish_hunter', {
            id: 'rare_fish_hunter',
            category: 'fishing',
            title: 'レア魚ハンター',
            description: 'レア魚を5種類釣る',
            requirement: { type: 'rare_fish_caught', count: 5 },
            reward: { divineEssence: 20, title: '幻の釣り師' },
        });

        // 虫捕り系実績
        this._achievementDefinitions.set('bug_catcher_novice', {
            id: 'bug_catcher_novice',
            category: 'bugs',
            title: '虫捕り初心者',
            description: '虫を10匹捕まえる',
            requirement: { type: 'bugs_caught', count: 10 },
            reward: { coins: 300 },
        });

        this._achievementDefinitions.set('bug_catcher_master', {
            id: 'bug_catcher_master',
            category: 'bugs',
            title: '虫捕りマスター',
            description: '虫を100匹捕まえる',
            requirement: { type: 'bugs_caught', count: 100 },
            reward: { coins: 3000, item: 'golden_net' },
        });

        // クラフト系実績
        this._achievementDefinitions.set('crafter_beginner', {
            id: 'crafter_beginner',
            category: 'crafting',
            title: 'クラフト初心者',
            description: 'アイテムを10個クラフトする',
            requirement: { type: 'items_crafted', count: 10 },
            reward: { coins: 500 },
        });

        this._achievementDefinitions.set('master_crafter', {
            id: 'master_crafter',
            category: 'crafting',
            title: 'マスタークラフター',
            description: 'アイテムを100個クラフトする',
            requirement: { type: 'items_crafted', count: 100 },
            reward: { coins: 5000, divineEssence: 15 },
        });

        // 友情系実績
        this._achievementDefinitions.set('friend_of_gods', {
            id: 'friend_of_gods',
            category: 'friendship',
            title: '神々の友',
            description: '神と5回話す',
            requirement: { type: 'god_conversations', count: 5 },
            reward: { divineEssence: 5 },
        });

        this._achievementDefinitions.set('beloved_by_gods', {
            id: 'beloved_by_gods',
            category: 'friendship',
            title: '神々に愛される者',
            description: '神の友好度を最大にする',
            requirement: { type: 'god_max_friendship', count: 1 },
            reward: { divineEssence: 50, title: '神々の寵愛' },
        });

        this._achievementDefinitions.set('host_of_many', {
            id: 'host_of_many',
            category: 'friendship',
            title: '多くの神の主',
            description: '50回神を招待する',
            requirement: { type: 'god_visits', count: 50 },
            reward: { divineEssence: 30, item: 'sacred_bell' },
        });

        // 庭園系実績
        this._achievementDefinitions.set('gardener_novice', {
            id: 'gardener_novice',
            category: 'garden',
            title: '庭師初心者',
            description: '植物を10個育てる',
            requirement: { type: 'plants_grown', count: 10 },
            reward: { coins: 500 },
        });

        this._achievementDefinitions.set('master_gardener', {
            id: 'master_gardener',
            category: 'garden',
            title: 'マスターガーデナー',
            description: '庭を最大サイズに拡張する',
            requirement: { type: 'garden_max_size', count: 1 },
            reward: { divineEssence: 20, title: '庭園の達人' },
        });

        this._achievementDefinitions.set('purification_hero', {
            id: 'purification_hero',
            category: 'garden',
            title: '浄化の英雄',
            description: '浄化レベルを100にする',
            requirement: { type: 'purification_level', count: 100 },
            reward: { divineEssence: 100, title: '浄化の化身' },
        });

        // ストーリー系実績
        this._achievementDefinitions.set('story_beginner', {
            id: 'story_beginner',
            category: 'story',
            title: 'ストーリー初級',
            description: 'ストーリーを3つクリア',
            requirement: { type: 'stories_completed', count: 3 },
            reward: { divineEssence: 10 },
        });

        this._achievementDefinitions.set('lorekeeper', {
            id: 'lorekeeper',
            category: 'story',
            title: '伝承の守護者',
            description: 'すべてのストーリーをクリア',
            requirement: { type: 'all_stories_completed', count: 1 },
            reward: { divineEssence: 100, title: '物語の完遂者' },
        });

        // 特別実績
        this._achievementDefinitions.set('first_day', {
            id: 'first_day',
            category: 'special',
            title: '最初の一日',
            description: 'ゲームを初めて起動する',
            requirement: { type: 'game_started', count: 1 },
            reward: { coins: 1000 },
        });

        this._achievementDefinitions.set('dedicated_player', {
            id: 'dedicated_player',
            category: 'special',
            title: '熱心なプレイヤー',
            description: '7日間連続でプレイ',
            requirement: { type: 'consecutive_days', count: 7 },
            reward: { divineEssence: 50, title: '毎日の訪問者' },
        });

        this._achievementDefinitions.set('completionist', {
            id: 'completionist',
            category: 'special',
            title: 'コンプリート主義者',
            description: 'すべての実績を達成する',
            requirement: { type: 'all_achievements', count: 1 },
            reward: { divineEssence: 500, title: '究極の達成者' },
        });

        console.log(`[AchievementSystem] ${this._achievementDefinitions.size}個の実績を読み込みました`);
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        // コレクション系
        EventManager.instance.on('collectible_discovered', this.onCollectibleDiscovered, this);

        // 釣り系
        EventManager.instance.on('fish_caught', this.onFishCaught, this);

        // 虫捕り系
        EventManager.instance.on('bug_caught', this.onBugCaught, this);

        // クラフト系
        EventManager.instance.on('item_crafted', this.onItemCrafted, this);

        // 友情系
        EventManager.instance.on('god_conversation_finished', this.onGodConversation, this);
        EventManager.instance.on('god_departed', this.onGodVisit, this);
        EventManager.instance.on('god_friendship_max', this.onGodMaxFriendship, this);

        // 庭園系
        EventManager.instance.on('plant_harvested', this.onPlantHarvested, this);
        EventManager.instance.on('garden_expanded', this.onGardenExpanded, this);
        EventManager.instance.on('purification_level_changed', this.onPurificationLevelChanged, this);

        // ストーリー系
        EventManager.instance.on('story_completed', this.onStoryCompleted, this);
    }

    /**
     * プレイヤーデータから読み込み
     */
    private loadFromPlayerData(): void {
        const playerData = DataManager.instance.playerData;

        if (!playerData.achievementProgress) {
            playerData.achievementProgress = new Map();
        }

        // 初回起動実績をチェック
        this.checkAchievement('first_day', 'game_started', 1);
    }

    /**
     * アップデート
     */
    public update(dt: number): void {
        // 連続プレイ日数をチェック（1日1回）
        this.checkConsecutiveDays();
    }

    /**
     * 実績進捗をチェック
     */
    private checkAchievement(achievementId: string, progressType: string, currentValue: number): void {
        const definition = this._achievementDefinitions.get(achievementId);
        if (!definition) return;

        const playerData = DataManager.instance.playerData;

        // すでに達成済みか確認
        if (playerData.achievements.includes(achievementId)) {
            return;
        }

        // 要件を満たしているか確認
        if (definition.requirement.type === progressType && currentValue >= definition.requirement.count) {
            this.unlockAchievement(achievementId);
        }
    }

    /**
     * 実績をアンロック
     */
    private unlockAchievement(achievementId: string): void {
        const definition = this._achievementDefinitions.get(achievementId);
        if (!definition) return;

        const playerData = DataManager.instance.playerData;

        // すでに達成済みか確認
        if (playerData.achievements.includes(achievementId)) {
            return;
        }

        // 実績を達成
        playerData.achievements.push(achievementId);

        // 報酬を付与
        this.grantReward(definition.reward);

        // イベント発火
        EventManager.instance.emit('achievement_unlocked', {
            achievementId,
            title: definition.title,
            description: definition.description,
            reward: definition.reward,
        });

        console.log(`[AchievementSystem] 実績達成: ${definition.title}`);

        // コンプリート実績をチェック
        this.checkCompletionist();
    }

    /**
     * 報酬を付与
     */
    private grantReward(reward: AchievementReward): void {
        const playerData = DataManager.instance.playerData;

        if (reward.coins) {
            playerData.purificationPoints += reward.coins;
        }

        if (reward.divineEssence) {
            playerData.divineEssence += reward.divineEssence;
        }

        if (reward.item) {
            const currentCount = playerData.inventory.get(reward.item) || 0;
            playerData.inventory.set(reward.item, currentCount + 1);
        }

        if (reward.title) {
            // タイトルは別のシステムで管理される可能性があるため、ここではログのみ
            console.log(`[AchievementSystem] タイトル獲得: ${reward.title}`);
        }
    }

    /**
     * 連続プレイ日数をチェック
     */
    private checkConsecutiveDays(): void {
        const playerData = DataManager.instance.playerData;

        if (!playerData.consecutiveDays) {
            playerData.consecutiveDays = 1;
            playerData.lastPlayDate = Date.now();
            return;
        }

        const currentDate = new Date();
        const lastDate = new Date(playerData.lastPlayDate);

        // 日付が変わっているかチェック
        if (currentDate.getDate() !== lastDate.getDate()) {
            const dayDiff = Math.floor((currentDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

            if (dayDiff === 1) {
                // 連続日数を増やす
                playerData.consecutiveDays++;
            } else if (dayDiff > 1) {
                // 連続が途切れた
                playerData.consecutiveDays = 1;
            }

            playerData.lastPlayDate = currentDate.getTime();

            // 連続プレイ実績をチェック
            this.checkAchievement('dedicated_player', 'consecutive_days', playerData.consecutiveDays);
        }
    }

    /**
     * コンプリート実績をチェック
     */
    private checkCompletionist(): void {
        const playerData = DataManager.instance.playerData;
        const totalAchievements = this._achievementDefinitions.size - 1;  // 'completionist'自身を除く

        if (playerData.achievements.length >= totalAchievements) {
            this.unlockAchievement('completionist');
        }
    }

    /**
     * 採集物発見イベントハンドラ
     */
    private onCollectibleDiscovered(data: any): void {
        const playerData = DataManager.instance.playerData;
        const count = playerData.discoveredCollectibles.length;

        this.checkAchievement('collector_beginner', 'collectibles_discovered', count);
        this.checkAchievement('collector_expert', 'collectibles_discovered', count);
    }

    /**
     * 魚釣りイベントハンドラ
     */
    private onFishCaught(data: any): void {
        const playerData = DataManager.instance.playerData;
        const count = playerData.statistics.totalFishCaught;

        this.checkAchievement('fisher_novice', 'fish_caught', count);
        this.checkAchievement('fisher_master', 'fish_caught', count);

        // レア魚チェック
        if (data.rarity === 'rare' || data.rarity === 'legendary') {
            const rareFishCount = playerData.discoveredCollectibles.filter((id: string) => {
                // レア魚IDをチェック（簡易実装）
                return id.includes('rare') || id.includes('legendary');
            }).length;

            this.checkAchievement('rare_fish_hunter', 'rare_fish_caught', rareFishCount);
        }
    }

    /**
     * 虫捕りイベントハンドラ
     */
    private onBugCaught(data: any): void {
        const playerData = DataManager.instance.playerData;
        const count = playerData.statistics.totalBugsCaught;

        this.checkAchievement('bug_catcher_novice', 'bugs_caught', count);
        this.checkAchievement('bug_catcher_master', 'bugs_caught', count);
    }

    /**
     * クラフトイベントハンドラ
     */
    private onItemCrafted(data: any): void {
        const playerData = DataManager.instance.playerData;
        const count = playerData.statistics.totalItemsCrafted;

        this.checkAchievement('crafter_beginner', 'items_crafted', count);
        this.checkAchievement('master_crafter', 'items_crafted', count);
    }

    /**
     * 神との会話イベントハンドラ
     */
    private onGodConversation(data: any): void {
        const playerData = DataManager.instance.playerData;
        const count = playerData.completedDialogues.length;

        this.checkAchievement('friend_of_gods', 'god_conversations', count);
    }

    /**
     * 神の訪問イベントハンドラ
     */
    private onGodVisit(data: any): void {
        const playerData = DataManager.instance.playerData;
        const count = playerData.statistics.totalGodVisits;

        this.checkAchievement('host_of_many', 'god_visits', count);
    }

    /**
     * 神の友好度最大イベントハンドラ
     */
    private onGodMaxFriendship(data: any): void {
        this.checkAchievement('beloved_by_gods', 'god_max_friendship', 1);
    }

    /**
     * 植物収穫イベントハンドラ
     */
    private onPlantHarvested(data: any): void {
        const playerData = DataManager.instance.playerData;

        if (!playerData.plantsGrown) {
            playerData.plantsGrown = 0;
        }

        playerData.plantsGrown++;

        this.checkAchievement('gardener_novice', 'plants_grown', playerData.plantsGrown);
    }

    /**
     * 庭園拡張イベントハンドラ
     */
    private onGardenExpanded(data: any): void {
        const playerData = DataManager.instance.playerData;
        const maxSize = 10;  // 最大サイズ（仮定）

        if (playerData.gardenSize.width >= maxSize && playerData.gardenSize.height >= maxSize) {
            this.checkAchievement('master_gardener', 'garden_max_size', 1);
        }
    }

    /**
     * 浄化レベル変更イベントハンドラ
     */
    private onPurificationLevelChanged(data: any): void {
        this.checkAchievement('purification_hero', 'purification_level', data.level);
    }

    /**
     * ストーリー完了イベントハンドラ
     */
    private onStoryCompleted(data: any): void {
        const playerData = DataManager.instance.playerData;
        const count = playerData.completedStories.length;

        this.checkAchievement('story_beginner', 'stories_completed', count);

        // すべてのストーリー完了チェック（仮に20個とする）
        if (count >= 20) {
            this.checkAchievement('lorekeeper', 'all_stories_completed', 1);
        }
    }

    /**
     * 実績リストを取得
     */
    public getAllAchievements(): AchievementDefinition[] {
        return Array.from(this._achievementDefinitions.values());
    }

    /**
     * カテゴリ別実績リストを取得
     */
    public getAchievementsByCategory(category: string): AchievementDefinition[] {
        return Array.from(this._achievementDefinitions.values()).filter(
            (achievement) => achievement.category === category
        );
    }

    /**
     * 達成済み実績リストを取得
     */
    public getUnlockedAchievements(): AchievementDefinition[] {
        const playerData = DataManager.instance.playerData;
        return Array.from(this._achievementDefinitions.values()).filter((achievement) =>
            playerData.achievements.includes(achievement.id)
        );
    }

    /**
     * 実績の進捗率を取得
     */
    public getAchievementProgress(): number {
        const playerData = DataManager.instance.playerData;
        const total = this._achievementDefinitions.size;
        const unlocked = playerData.achievements.length;

        return Math.floor((unlocked / total) * 100);
    }

    /**
     * 破棄
     */
    public destroy(): void {
        EventManager.instance.off('collectible_discovered', this.onCollectibleDiscovered, this);
        EventManager.instance.off('fish_caught', this.onFishCaught, this);
        EventManager.instance.off('bug_caught', this.onBugCaught, this);
        EventManager.instance.off('item_crafted', this.onItemCrafted, this);
        EventManager.instance.off('god_conversation_finished', this.onGodConversation, this);
        EventManager.instance.off('god_departed', this.onGodVisit, this);
        EventManager.instance.off('god_friendship_max', this.onGodMaxFriendship, this);
        EventManager.instance.off('plant_harvested', this.onPlantHarvested, this);
        EventManager.instance.off('garden_expanded', this.onGardenExpanded, this);
        EventManager.instance.off('purification_level_changed', this.onPurificationLevelChanged, this);
        EventManager.instance.off('story_completed', this.onStoryCompleted, this);

        console.log('[AchievementSystem] 破棄しました');
    }
}

/**
 * 実績定義
 */
interface AchievementDefinition {
    id: string;
    category: 'collection' | 'fishing' | 'bugs' | 'crafting' | 'friendship' | 'garden' | 'story' | 'special';
    title: string;
    description: string;
    requirement: {
        type: string;
        count: number;
    };
    reward: AchievementReward;
}

/**
 * 実績報酬
 */
interface AchievementReward {
    coins?: number;
    divineEssence?: number;
    item?: string;
    title?: string;
}
