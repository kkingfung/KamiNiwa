import { _decorator } from 'cc';
const { ccclass } = _decorator;

/**
 * イベントマネージャー
 * パブリッシュ/サブスクライブパターンでゲーム全体のイベントを管理
 */
@ccclass('EventManager')
export class EventManager {
    private static _instance: EventManager = null;
    private _eventListeners: Map<string, Array<Function>> = new Map();

    public static get instance(): EventManager {
        if (!this._instance) {
            this._instance = new EventManager();
        }
        return this._instance;
    }

    private constructor() {}

    /**
     * イベントをリスン
     * @param eventName イベント名
     * @param callback コールバック関数
     * @param target コールバックのthisコンテキスト
     */
    public on(eventName: string, callback: Function, target?: any): void {
        if (!this._eventListeners.has(eventName)) {
            this._eventListeners.set(eventName, []);
        }

        const boundCallback = target ? callback.bind(target) : callback;
        this._eventListeners.get(eventName).push(boundCallback);
    }

    /**
     * イベントのリスンを解除
     * @param eventName イベント名
     * @param callback コールバック関数
     */
    public off(eventName: string, callback: Function): void {
        if (!this._eventListeners.has(eventName)) {
            return;
        }

        const listeners = this._eventListeners.get(eventName);
        const index = listeners.indexOf(callback);
        if (index !== -1) {
            listeners.splice(index, 1);
        }

        // リスナーがなくなったらMapから削除
        if (listeners.length === 0) {
            this._eventListeners.delete(eventName);
        }
    }

    /**
     * イベントを発火
     * @param eventName イベント名
     * @param args イベントデータ
     */
    public emit(eventName: string, ...args: any[]): void {
        if (!this._eventListeners.has(eventName)) {
            return;
        }

        const listeners = this._eventListeners.get(eventName);
        // コピーを作成してから実行（実行中の削除に対応）
        const listenersCopy = [...listeners];

        listenersCopy.forEach(callback => {
            try {
                callback(...args);
            } catch (error) {
                console.error(`[EventManager] Error in event "${eventName}":`, error);
            }
        });
    }

    /**
     * 特定イベントのすべてのリスナーを削除
     * @param eventName イベント名
     */
    public clear(eventName: string): void {
        this._eventListeners.delete(eventName);
    }

    /**
     * すべてのイベントリスナーをクリア
     */
    public clearAll(): void {
        this._eventListeners.clear();
    }
}

/**
 * ゲームイベント名定義
 */
export const GameEvents = {
    // 浄化システム
    PURIFICATION_COMPLETED: 'purification_completed',
    PURIFICATION_POINTS_CHANGED: 'purification_points_changed',
    CORRUPTION_LEVEL_CHANGED: 'corruption_level_changed',

    // 神コレクションシステム
    GOD_DISCOVERED: 'god_discovered',
    GOD_ARRIVED: 'god_arrived',
    GOD_DEPARTED: 'god_departed',
    GOD_FRIENDSHIP_CHANGED: 'god_friendship_changed',

    // 供物システム
    OFFERING_CRAFTED: 'offering_crafted',
    OFFERING_SERVED: 'offering_served',
    OFFERING_CONSUMED: 'offering_consumed',
    RESOURCES_CHANGED: 'resources_changed',

    // 庭園システム
    GARDEN_TILE_UPGRADED: 'garden_tile_upgraded',
    GARDEN_EXPANDED: 'garden_expanded',
    GARDEN_TILE_PLACED: 'garden_tile_placed',

    // ストーリーシステム
    STORY_UNLOCKED: 'story_unlocked',
    STORY_COMPLETED: 'story_completed',

    // プレイヤー進行
    PLAYER_LEVEL_UP: 'player_level_up',
    ACHIEVEMENT_UNLOCKED: 'achievement_unlocked',

    // UI
    SCREEN_CHANGED: 'screen_changed',
    TUTORIAL_STEP: 'tutorial_step',

    // セーブ/ロード
    GAME_SAVED: 'game_saved',
    GAME_LOADED: 'game_loaded',

    // 時間システム
    TIME_NEW_DAY: 'time_new_day',
    TIME_SEASON_CHANGED: 'time_season_changed',
    TIME_WEATHER_CHANGED: 'time_weather_changed',

    // 釣りシステム
    FISHING_STARTED: 'fishing_started',
    FISHING_CAST: 'fishing_cast',
    FISHING_BITE: 'fishing_bite',
    FISHING_CAUGHT: 'fishing_caught',
    FISHING_ESCAPED: 'fishing_escaped',
    FISHING_ENDED: 'fishing_ended',

    // 虫取りシステム
    BUG_CAUGHT: 'bug_caught',
    BUG_ESCAPED: 'bug_escaped',

    // 採集物システム
    COLLECTIBLE_DISCOVERED: 'collectible_discovered',

    // ダイアログシステム
    DIALOGUE_STARTED: 'dialogue_started',
    DIALOGUE_LINE_CHANGED: 'dialogue_line_changed',
    DIALOGUE_CHOICE_SELECTED: 'dialogue_choice_selected',
    DIALOGUE_ENDED: 'dialogue_ended',

    // クエストシステム
    QUEST_STARTED: 'quest_started',
    QUEST_COMPLETED: 'quest_completed',
    QUEST_REWARD_CLAIMED: 'quest_reward_claimed',
    DAILY_QUESTS_GENERATED: 'daily_quests_generated',

    // 博物館システム
    MUSEUM_NEW_ENTRY: 'museum_new_entry',
    MUSEUM_NEW_GOD: 'museum_new_god',
    ITEM_DONATED: 'item_donated',

    // ショップシステム
    MERCHANT_ARRIVED: 'merchant_arrived',
    MERCHANT_DEPARTED: 'merchant_departed',
    ITEM_PURCHASED: 'item_purchased',
    ITEM_SOLD: 'item_sold',

    // 装飾配置システム
    DECORATION_AVAILABLE_FOR_PLACEMENT: 'decoration_available_for_placement',
    PLACEMENT_MODE_STARTED: 'placement_mode_started',
    PLACEMENT_MODE_CANCELLED: 'placement_mode_cancelled',
    PLACEMENT_MODE_ENDED: 'placement_mode_ended',
    PLACEMENT_ROTATION_CHANGED: 'placement_rotation_changed',
    DECORATION_PLACED: 'decoration_placed',
    DECORATION_REMOVED: 'decoration_removed',
    DECORATION_MOVED: 'decoration_moved',
    DECORATION_ROTATED: 'decoration_rotated',
    ALL_DECORATIONS_CLEARED: 'all_decorations_cleared',
} as const;

export type GameEventName = typeof GameEvents[keyof typeof GameEvents];
