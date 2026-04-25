import { _decorator } from 'cc';
import { DataManager } from '../core/DataManager';
import { TimeManager } from '../core/TimeManager';
import { EventManager } from '../core/EventManager';
import { EventData, EventType, EventReward } from '../models/EventData';

const { ccclass } = _decorator;

/**
 * イベント進捗データ
 */
interface EventProgress {
    eventId: string;
    activityProgress: Map<string, number>;  // activityId -> progress
    completed: boolean;
    rewardClaimed: boolean;
    completedAt?: number;
}

/**
 * 季節イベントシステム
 *
 * 季節やタイミングに応じたイベントを管理
 */
@ccclass('SeasonalEventSystem')
export class SeasonalEventSystem {
    private _eventDatabase: Map<string, EventData> = new Map();
    private _activeEvents: string[] = [];
    private _initialized: boolean = false;

    /**
     * 初期化
     */
    public initialize(): void {
        if (this._initialized) {
            console.warn('[SeasonalEventSystem] Already initialized.');
            return;
        }

        console.log('[SeasonalEventSystem] Initializing...');

        // デフォルトイベントを作成
        this.createDefaultEvents();

        // プレイヤーデータからイベント進捗を読み込み
        this.loadEventProgress();

        // TimeManagerのイベントをリッスン
        this.registerTimeEvents();

        // アクティブイベントをチェック
        this.checkActiveEvents();

        this._initialized = true;
        console.log('[SeasonalEventSystem] Initialization complete.');
    }

    /**
     * TimeManagerのイベントを登録
     */
    private registerTimeEvents(): void {
        // 新しい日が始まったらアクティブイベントを再チェック
        EventManager.instance.on('time_new_day', this.onNewDay, this);

        // 季節が変わったらアクティブイベントを再チェック
        EventManager.instance.on('time_season_changed', this.onSeasonChanged, this);

        // 天気が変わったらアクティブイベントを再チェック
        EventManager.instance.on('time_weather_changed', this.onWeatherChanged, this);

        // 1時間ごとにチェック（時間限定イベント用）
        EventManager.instance.on('time_morning', this.checkActiveEvents.bind(this));
        EventManager.instance.on('time_noon', this.checkActiveEvents.bind(this));
        EventManager.instance.on('time_evening', this.checkActiveEvents.bind(this));
        EventManager.instance.on('time_night', this.checkActiveEvents.bind(this));
    }

    /**
     * 新しい日のイベントハンドラ
     */
    private onNewDay(data: any): void {
        console.log(`[SeasonalEventSystem] New day: ${data.day}`);
        this.checkActiveEvents();
    }

    /**
     * 季節変更のイベントハンドラ
     */
    private onSeasonChanged(season: string): void {
        console.log(`[SeasonalEventSystem] Season changed: ${season}`);
        this.checkActiveEvents();
    }

    /**
     * 天気変更のイベントハンドラ
     */
    private onWeatherChanged(weather: string): void {
        console.log(`[SeasonalEventSystem] Weather changed: ${weather}`);
        this.checkActiveEvents();
    }

    /**
     * 更新
     */
    public update(dt: number): void {
        // TimeManagerのイベントに反応するため、ここでは何もしない
    }

    /**
     * デフォルトイベントを作成
     */
    private createDefaultEvents(): void {
        // === 春のお花見イベント ===
        this.addEvent(EventData.fromJSON({
            id: 'spring_hanami',
            type: EventType.FESTIVAL,
            name: 'Cherry Blossom Festival',
            nameJP: '桜のお花見祭り',
            description: 'Celebrate spring with cherry blossoms!',
            descriptionJP: '満開の桜の下でお花見を楽しもう！',
            iconPath: 'textures/events/hanami_icon',
            bannerPath: 'textures/events/hanami_banner',
            conditions: {
                season: 'spring',
                monthStart: 3,
                monthEnd: 4,
            },
            activities: [
                {
                    id: 'catch_spring_fish',
                    name: 'Catch Spring Fish',
                    nameJP: '春の魚を釣る',
                    description: 'Catch 10 spring fish',
                    type: 'fishing',
                    goal: {
                        type: 'catch',
                        target: 'spring_fish',
                        quantity: 10,
                    },
                    reward: {
                        coins: 500,
                        experience: 100,
                    },
                },
                {
                    id: 'offer_sakura_petals',
                    name: 'Offer Sakura Petals',
                    nameJP: '桜の花びらを奉納',
                    description: 'Donate 20 sakura petals to the shrine',
                    type: 'offering',
                    goal: {
                        type: 'donate',
                        target: 'sakura_petal',
                        quantity: 20,
                    },
                    reward: {
                        divineEssence: 10,
                        purificationPoints: 50,
                    },
                },
            ],
            completionReward: {
                coins: 1000,
                experience: 500,
                items: [
                    { id: 'sakura_decoration', quantity: 1 },
                ],
            },
            isRepeating: true,
            showNotification: true,
        }));

        // === 夏祭りイベント ===
        this.addEvent(EventData.fromJSON({
            id: 'summer_festival',
            type: EventType.FESTIVAL,
            name: 'Summer Night Festival',
            nameJP: '夏の夜祭り',
            description: 'Enjoy the summer festival at night!',
            descriptionJP: '夏の夜を彩る祭りを楽しもう！',
            iconPath: 'textures/events/summer_festival_icon',
            bannerPath: 'textures/events/summer_festival_banner',
            conditions: {
                season: 'summer',
                monthStart: 7,
                monthEnd: 8,
                hourStart: 18,
                hourEnd: 23,
            },
            activities: [
                {
                    id: 'catch_fireflies',
                    name: 'Catch Fireflies',
                    nameJP: 'ホタルを捕まえる',
                    description: 'Catch 15 fireflies',
                    type: 'bug_catching',
                    goal: {
                        type: 'catch',
                        target: 'firefly',
                        quantity: 15,
                    },
                    reward: {
                        coins: 600,
                        experience: 120,
                    },
                },
                {
                    id: 'play_festival_games',
                    name: 'Play Festival Games',
                    nameJP: '屋台ゲームで遊ぶ',
                    description: 'Win 5 festival games',
                    type: 'minigame',
                    goal: {
                        type: 'complete',
                        target: 'festival_game',
                        quantity: 5,
                    },
                    reward: {
                        coins: 400,
                        items: [
                            { id: 'festival_prize', quantity: 3 },
                        ],
                    },
                },
            ],
            completionReward: {
                coins: 1500,
                experience: 600,
                items: [
                    { id: 'yukata_outfit', quantity: 1 },
                    { id: 'firework_decoration', quantity: 5 },
                ],
            },
            isRepeating: true,
            showNotification: true,
        }));

        // === 秋の収穫祭 ===
        this.addEvent(EventData.fromJSON({
            id: 'autumn_harvest',
            type: EventType.FESTIVAL,
            name: 'Autumn Harvest Festival',
            nameJP: '秋の収穫祭',
            description: 'Celebrate the autumn harvest!',
            descriptionJP: '実りの秋を祝う収穫祭！',
            iconPath: 'textures/events/harvest_icon',
            bannerPath: 'textures/events/harvest_banner',
            conditions: {
                season: 'autumn',
                monthStart: 9,
                monthEnd: 10,
            },
            activities: [
                {
                    id: 'harvest_crops',
                    name: 'Harvest Crops',
                    nameJP: '作物を収穫',
                    description: 'Harvest 30 crops',
                    type: 'farming',
                    goal: {
                        type: 'harvest',
                        target: 'any_crop',
                        quantity: 30,
                    },
                    reward: {
                        coins: 800,
                        experience: 150,
                    },
                },
                {
                    id: 'collect_mushrooms',
                    name: 'Collect Mushrooms',
                    nameJP: 'キノコを集める',
                    description: 'Collect 20 autumn mushrooms',
                    type: 'foraging',
                    goal: {
                        type: 'collect',
                        target: 'autumn_mushroom',
                        quantity: 20,
                    },
                    reward: {
                        coins: 500,
                        experience: 100,
                    },
                },
            ],
            completionReward: {
                coins: 2000,
                experience: 700,
                items: [
                    { id: 'harvest_basket', quantity: 1 },
                    { id: 'cornucopia_decoration', quantity: 1 },
                ],
            },
            isRepeating: true,
            showNotification: true,
        }));

        // === 冬至イベント ===
        this.addEvent(EventData.fromJSON({
            id: 'winter_solstice',
            type: EventType.HOLIDAY,
            name: 'Winter Solstice Celebration',
            nameJP: '冬至の祭典',
            description: 'Celebrate the longest night of the year!',
            descriptionJP: '一年で最も長い夜を祝おう！',
            iconPath: 'textures/events/winter_solstice_icon',
            bannerPath: 'textures/events/winter_solstice_banner',
            conditions: {
                season: 'winter',
                monthStart: 12,
                monthEnd: 12,
                dayStart: 20,
                dayEnd: 25,
            },
            activities: [
                {
                    id: 'light_lanterns',
                    name: 'Light Lanterns',
                    nameJP: '灯籠に灯りをともす',
                    description: 'Light 10 lanterns around the shrine',
                    type: 'ritual',
                    goal: {
                        type: 'interact',
                        target: 'lantern',
                        quantity: 10,
                    },
                    reward: {
                        purificationPoints: 100,
                        divineEssence: 20,
                    },
                },
                {
                    id: 'offer_winter_goods',
                    name: 'Offer Winter Goods',
                    nameJP: '冬の恵みを奉納',
                    description: 'Donate winter offerings',
                    type: 'offering',
                    goal: {
                        type: 'donate',
                        target: 'winter_offering',
                        quantity: 15,
                    },
                    reward: {
                        coins: 700,
                        experience: 150,
                    },
                },
            ],
            completionReward: {
                coins: 1800,
                experience: 800,
                items: [
                    { id: 'winter_charm', quantity: 1 },
                    { id: 'snowflake_decoration', quantity: 10 },
                ],
                divineEssence: 30,
            },
            isRepeating: true,
            showNotification: true,
        }));

        console.log(`[SeasonalEventSystem] Loaded ${this._eventDatabase.size} events.`);
    }

    /**
     * イベントをデータベースに追加
     */
    private addEvent(event: EventData): void {
        this._eventDatabase.set(event.id, event);
    }

    /**
     * アクティブイベントをチェック
     */
    public checkActiveEvents(): void {
        try {
            const timeManager = TimeManager.instance;
            const playerData = DataManager.instance.playerData;

            if (!timeManager || !playerData) {
                console.error('[SeasonalEventSystem] TimeManager or PlayerData not available');
                return;
            }

            const season = timeManager.getSeason();
            const month = timeManager.getMonth();
            const day = timeManager.getDay();
            const hour = timeManager.getHour();
            const weather = timeManager.getWeather();
            const playerLevel = playerData.level;
            const completedQuests = playerData.completedQuests || [];

            const previousActive = [...this._activeEvents];
            this._activeEvents = [];

            // 全イベントをチェック
            this._eventDatabase.forEach(event => {
                try {
                    if (event.isActiveNow(season, month, day, hour, weather, playerLevel, completedQuests)) {
                        this._activeEvents.push(event.id);

                        // 新しくアクティブになったイベントを通知
                        if (!previousActive.includes(event.id) && event.showNotification) {
                            this.onEventStarted(event);
                        }
                    }
                } catch (error) {
                    console.error(`[SeasonalEventSystem] Error checking event ${event.id}:`, error);
                }
            });

            // 終了したイベントを通知
            previousActive.forEach(eventId => {
                if (!this._activeEvents.includes(eventId)) {
                    const event = this._eventDatabase.get(eventId);
                    if (event && event.showNotification) {
                        this.onEventEnded(event);
                    }
                }
            });
        } catch (error) {
            console.error('[SeasonalEventSystem] Error in checkActiveEvents:', error);
        }
    }

    /**
     * イベント開始時の処理
     */
    private onEventStarted(event: EventData): void {
        console.log(`[SeasonalEventSystem] Event started: ${event.nameJP}`);

        EventManager.instance.emit('seasonal_event_started', {
            event: event,
        });
    }

    /**
     * イベント終了時の処理
     */
    private onEventEnded(event: EventData): void {
        console.log(`[SeasonalEventSystem] Event ended: ${event.nameJP}`);

        EventManager.instance.emit('seasonal_event_ended', {
            event: event,
        });
    }

    /**
     * アクティブイベントを取得
     */
    public getActiveEvents(): EventData[] {
        return this._activeEvents
            .map(id => this._eventDatabase.get(id))
            .filter(e => e !== undefined) as EventData[];
    }

    /**
     * イベントをIDで取得
     */
    public getEventById(eventId: string): EventData | null {
        return this._eventDatabase.get(eventId) || null;
    }

    /**
     * 全イベントを取得
     */
    public getAllEvents(): EventData[] {
        return Array.from(this._eventDatabase.values());
    }

    /**
     * イベント進捗を取得
     */
    public getEventProgress(eventId: string): EventProgress | null {
        const playerData = DataManager.instance.playerData;
        if (!playerData.eventProgress) {
            playerData.eventProgress = {};
        }

        const progress = playerData.eventProgress[eventId];
        if (!progress) return null;

        // Mapに変換
        const activityProgress = new Map<string, number>();
        if (progress.activityProgress) {
            Object.entries(progress.activityProgress).forEach(([key, value]) => {
                activityProgress.set(key, value as number);
            });
        }

        return {
            eventId: progress.eventId,
            activityProgress: activityProgress,
            completed: progress.completed || false,
            rewardClaimed: progress.rewardClaimed || false,
            completedAt: progress.completedAt,
        };
    }

    /**
     * アクティビティの進捗を記録
     */
    public updateActivityProgress(eventId: string, activityId: string, progress: number): void {
        const playerData = DataManager.instance.playerData;
        if (!playerData.eventProgress) {
            playerData.eventProgress = {};
        }

        if (!playerData.eventProgress[eventId]) {
            playerData.eventProgress[eventId] = {
                eventId: eventId,
                activityProgress: {},
                completed: false,
                rewardClaimed: false,
            };
        }

        playerData.eventProgress[eventId].activityProgress[activityId] = progress;

        // イベント完了チェック
        this.checkEventCompletion(eventId);

        EventManager.instance.emit('event_activity_progress', {
            eventId,
            activityId,
            progress,
        });
    }

    /**
     * イベント完了チェック
     */
    private checkEventCompletion(eventId: string): void {
        const event = this.getEventById(eventId);
        if (!event) return;

        const progress = this.getEventProgress(eventId);
        if (!progress || progress.completed) return;

        // 全アクティビティが完了しているかチェック
        let allComplete = true;
        for (const activity of event.activities) {
            const activityProgress = progress.activityProgress.get(activity.id) || 0;
            if (activityProgress < activity.goal.quantity) {
                allComplete = false;
                break;
            }
        }

        if (allComplete) {
            this.completeEvent(eventId);
        }
    }

    /**
     * イベントを完了
     */
    private completeEvent(eventId: string): void {
        const playerData = DataManager.instance.playerData;
        if (!playerData.eventProgress[eventId]) return;

        playerData.eventProgress[eventId].completed = true;
        playerData.eventProgress[eventId].completedAt = Date.now();

        const event = this.getEventById(eventId);
        if (event) {
            console.log(`[SeasonalEventSystem] Event completed: ${event.nameJP}`);

            EventManager.instance.emit('seasonal_event_completed', {
                event: event,
            });
        }
    }

    /**
     * イベント報酬を受け取る
     */
    public claimEventReward(eventId: string): boolean {
        const event = this.getEventById(eventId);
        if (!event || !event.completionReward) {
            return false;
        }

        const progress = this.getEventProgress(eventId);
        if (!progress || !progress.completed || progress.rewardClaimed) {
            return false;
        }

        // 報酬を付与
        this.grantReward(event.completionReward);

        // 報酬受取済みにする
        const playerData = DataManager.instance.playerData;
        playerData.eventProgress[eventId].rewardClaimed = true;

        console.log(`[SeasonalEventSystem] Reward claimed for: ${event.nameJP}`);

        EventManager.instance.emit('event_reward_claimed', {
            eventId: eventId,
            reward: event.completionReward,
        });

        return true;
    }

    /**
     * 報酬を付与
     */
    private grantReward(reward: EventReward): void {
        const playerData = DataManager.instance.playerData;

        if (reward.coins) {
            playerData.coins += reward.coins;
        }

        if (reward.experience) {
            playerData.experience += reward.experience;
        }

        if (reward.divineEssence) {
            playerData.divineEssence += reward.divineEssence;
        }

        if (reward.purificationPoints) {
            playerData.purificationPoints += reward.purificationPoints;
        }

        if (reward.items) {
            reward.items.forEach(item => {
                playerData.addToInventory(item.id, item.quantity);
            });
        }
    }

    /**
     * イベント進捗をロード
     */
    private loadEventProgress(): void {
        const playerData = DataManager.instance.playerData;
        if (!playerData.eventProgress) {
            playerData.eventProgress = {};
        }

        this.log('Event progress loaded');
    }

    /**
     * セーブデータに保存
     */
    public saveToPlayerData(): void {
        // PlayerData.eventProgressに既に保存されているため、特別な処理は不要
    }

    /**
     * クリーンアップ
     */
    public dispose(): void {
        // イベントリスナーを解除
        EventManager.instance.off('time_new_day', this.onNewDay);
        EventManager.instance.off('time_season_changed', this.onSeasonChanged);
        EventManager.instance.off('time_weather_changed', this.onWeatherChanged);
        EventManager.instance.off('time_morning', this.checkActiveEvents);
        EventManager.instance.off('time_noon', this.checkActiveEvents);
        EventManager.instance.off('time_evening', this.checkActiveEvents);
        EventManager.instance.off('time_night', this.checkActiveEvents);

        this._eventDatabase.clear();
        this._activeEvents = [];
        this._initialized = false;
        console.log('[SeasonalEventSystem] Disposed.');
    }

    private log(message: string): void {
        console.log(`[SeasonalEventSystem] ${message}`);
    }
}
