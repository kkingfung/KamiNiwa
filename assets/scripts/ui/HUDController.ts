import { _decorator, Component, Label, Sprite, ProgressBar } from 'cc';
import { DataManager } from '../core/DataManager';
import { TimeManager, Season, WeatherType } from '../core/TimeManager';
import { EventManager } from '../core/EventManager';
const { ccclass, property } = _decorator;

/**
 * HUDコントローラー
 * ゲーム中の基本情報を常に表示する
 */
@ccclass('HUDController')
export class HUDController extends Component {
    // プレイヤー情報
    @property(Label)
    public playerLevelLabel: Label = null;

    @property(Label)
    public coinsLabel: Label = null;

    @property(Label)
    public divineEssenceLabel: Label = null;

    @property(ProgressBar)
    public experienceBar: ProgressBar = null;

    // 時間情報
    @property(Label)
    public dateLabel: Label = null;

    @property(Label)
    public timeLabel: Label = null;

    @property(Label)
    public seasonLabel: Label = null;

    @property(Label)
    public weatherLabel: Label = null;

    // クエスト情報
    @property(Label)
    public activeQuestsLabel: Label = null;

    // 通知エリア
    @property(Label)
    public notificationLabel: Label = null;

    // 更新頻度
    private _updateInterval: number = 0.5;  // 0.5秒ごと
    private _timeSinceLastUpdate: number = 0;

    /**
     * 初期化
     */
    onLoad(): void {
        console.log('[HUDController] 初期化しました');

        // イベントをリッスン
        this.registerEventListeners();

        // 初期表示を更新
        this.updateAllDisplays();
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        // プレイヤー関連
        EventManager.instance.on('player_level_up', this.onPlayerLevelUp, this);
        EventManager.instance.on('purification_points_changed', this.updateCurrency, this);
        EventManager.instance.on('resources_changed', this.updateCurrency, this);

        // 時間関連
        EventManager.instance.on('time_new_day', this.onNewDay, this);
        EventManager.instance.on('time_season_changed', this.onSeasonChanged, this);
        EventManager.instance.on('time_weather_changed', this.onWeatherChanged, this);

        // クエスト関連
        EventManager.instance.on('quest_started', this.updateQuestDisplay, this);
        EventManager.instance.on('quest_completed', this.updateQuestDisplay, this);
        EventManager.instance.on('daily_quests_generated', this.updateQuestDisplay, this);

        // 通知関連
        EventManager.instance.on('god_arrived', this.onGodArrived, this);
        EventManager.instance.on('merchant_arrived', this.onMerchantArrived, this);
        EventManager.instance.on('achievement_unlocked', this.onAchievementUnlocked, this);
    }

    /**
     * 更新
     */
    update(dt: number): void {
        this._timeSinceLastUpdate += dt;

        if (this._timeSinceLastUpdate >= this._updateInterval) {
            this.updateTimeDisplay();
            this._timeSinceLastUpdate = 0;
        }
    }

    /**
     * すべての表示を更新
     */
    private updateAllDisplays(): void {
        this.updatePlayerDisplay();
        this.updateCurrency();
        this.updateTimeDisplay();
        this.updateQuestDisplay();
    }

    /**
     * プレイヤー情報を更新
     */
    private updatePlayerDisplay(): void {
        const playerData = DataManager.instance.playerData;

        if (this.playerLevelLabel) {
            this.playerLevelLabel.string = `Lv. ${playerData.level}`;
        }

        if (this.experienceBar) {
            const progress = playerData.experience / playerData.experienceToNextLevel;
            this.experienceBar.progress = progress;
        }
    }

    /**
     * 通貨情報を更新
     */
    private updateCurrency(): void {
        const playerData = DataManager.instance.playerData;

        if (this.coinsLabel) {
            this.coinsLabel.string = `${playerData.purificationPoints}`;
        }

        if (this.divineEssenceLabel) {
            this.divineEssenceLabel.string = `${playerData.divineEssence}`;
        }
    }

    /**
     * 時間情報を更新
     */
    private updateTimeDisplay(): void {
        const timeManager = TimeManager.instance;

        if (this.dateLabel) {
            const year = timeManager.getYear();
            const day = timeManager.getDay();
            this.dateLabel.string = `年 ${year} 日 ${day}`;
        }

        if (this.timeLabel) {
            const hour = timeManager.getHour();
            const minute = Math.floor(timeManager.getMinute());
            this.timeLabel.string = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        }

        if (this.seasonLabel) {
            const season = timeManager.getSeason();
            const seasonNames = {
                [Season.SPRING]: '春',
                [Season.SUMMER]: '夏',
                [Season.AUTUMN]: '秋',
                [Season.WINTER]: '冬',
            };
            this.seasonLabel.string = seasonNames[season] || '春';
        }

        if (this.weatherLabel) {
            const weather = timeManager.getWeather();
            const weatherNames = {
                [WeatherType.CLEAR]: '晴れ',
                [WeatherType.CLOUDY]: '曇り',
                [WeatherType.RAIN]: '雨',
                [WeatherType.STORM]: '嵐',
                [WeatherType.SNOW]: '雪',
                [WeatherType.FOG]: '霧',
            };
            this.weatherLabel.string = weatherNames[weather] || '晴れ';
        }
    }

    /**
     * クエスト情報を更新
     */
    private updateQuestDisplay(): void {
        // TODO: QuestSystemと連携
        if (this.activeQuestsLabel) {
            // 仮実装
            this.activeQuestsLabel.string = `クエスト: 0/3`;
        }
    }

    /**
     * 通知を表示
     */
    private showNotification(message: string, duration: number = 3.0): void {
        if (!this.notificationLabel) {
            return;
        }

        this.notificationLabel.string = message;
        this.notificationLabel.node.active = true;

        // 一定時間後に非表示
        this.scheduleOnce(() => {
            if (this.notificationLabel) {
                this.notificationLabel.node.active = false;
            }
        }, duration);
    }

    /**
     * プレイヤーレベルアップ時
     */
    private onPlayerLevelUp(newLevel: number): void {
        this.updatePlayerDisplay();
        this.showNotification(`レベルアップ！Lv.${newLevel}`);
    }

    /**
     * 新しい日
     */
    private onNewDay(data: any): void {
        this.updateTimeDisplay();
        this.showNotification(`新しい日が始まりました`, 2.0);
    }

    /**
     * 季節変更
     */
    private onSeasonChanged(data: any): void {
        this.updateTimeDisplay();

        const seasonNames = {
            [Season.SPRING]: '春',
            [Season.SUMMER]: '夏',
            [Season.AUTUMN]: '秋',
            [Season.WINTER]: '冬',
        };

        const seasonName = seasonNames[data.newSeason] || '春';
        this.showNotification(`季節が${seasonName}になりました`, 3.0);
    }

    /**
     * 天気変更
     */
    private onWeatherChanged(data: any): void {
        this.updateTimeDisplay();
    }

    /**
     * 神が到着した時
     */
    private onGodArrived(data: any): void {
        const god = data.god;
        this.showNotification(`${god.nameJP}が訪れました`, 4.0);
    }

    /**
     * 行商人が到着した時
     */
    private onMerchantArrived(data: any): void {
        this.showNotification('行商人が到着しました', 3.0);
    }

    /**
     * 実績アンロック時
     */
    private onAchievementUnlocked(data: any): void {
        this.showNotification(`実績解除: ${data.name}`, 4.0);
    }

    /**
     * クリーンアップ
     */
    onDestroy(): void {
        EventManager.instance.off('player_level_up', this.onPlayerLevelUp);
        EventManager.instance.off('purification_points_changed', this.updateCurrency);
        EventManager.instance.off('resources_changed', this.updateCurrency);
        EventManager.instance.off('time_new_day', this.onNewDay);
        EventManager.instance.off('time_season_changed', this.onSeasonChanged);
        EventManager.instance.off('time_weather_changed', this.onWeatherChanged);
        EventManager.instance.off('quest_started', this.updateQuestDisplay);
        EventManager.instance.off('quest_completed', this.updateQuestDisplay);
        EventManager.instance.off('daily_quests_generated', this.updateQuestDisplay);
        EventManager.instance.off('god_arrived', this.onGodArrived);
        EventManager.instance.off('merchant_arrived', this.onMerchantArrived);
        EventManager.instance.off('achievement_unlocked', this.onAchievementUnlocked);

        console.log('[HUDController] 破棄しました');
    }
}
