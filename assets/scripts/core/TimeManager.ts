import { _decorator } from 'cc';
import { EventManager, GameEvents } from './EventManager';
const { ccclass } = _decorator;

/**
 * 季節
 */
export enum Season {
    SPRING = 'spring',
    SUMMER = 'summer',
    AUTUMN = 'autumn',
    WINTER = 'winter',
}

/**
 * 天気
 */
export enum Weather {
    SUNNY = 'sunny',
    CLOUDY = 'cloudy',
    RAIN = 'rain',
    SNOW = 'snow',
}

/**
 * 時間管理システム
 * ゲーム内時間、日付、季節、天気を管理
 */
@ccclass('TimeManager')
export class TimeManager {
    private static _instance: TimeManager = null;

    // 時間設定
    private _currentTime: number = 6 * 60;  // 分単位 (6:00 AM start)
    private _day: number = 1;                // 日
    private _season: Season = Season.SPRING;
    private _weather: Weather = Weather.SUNNY;

    // 時間進行設定
    private _timeScale: number = 60;  // 実時間1秒 = ゲーム内1分
    private _isPaused: boolean = false;

    // 季節設定
    private _daysPerSeason: number = 28;  // 28日で季節が変わる

    // 天気設定
    private _weatherDuration: number = 0;
    private _weatherTimer: number = 0;

    // イベントトラッカー
    private _lastHour: number = 6;

    public static get instance(): TimeManager {
        if (!this._instance) {
            this._instance = new TimeManager();
        }
        return this._instance;
    }

    private constructor() {
        this.generateWeather();
    }

    /**
     * 初期化
     */
    public initialize(savedTime?: any): void {
        try {
            if (savedTime) {
                // 保存データから復元（検証付き）
                if (typeof savedTime.time === 'number' && savedTime.time >= 0 && savedTime.time < 24 * 60) {
                    this._currentTime = savedTime.time;
                }

                if (typeof savedTime.day === 'number' && savedTime.day >= 1) {
                    this._day = savedTime.day;
                }

                if (savedTime.season && Object.values(Season).includes(savedTime.season)) {
                    this._season = savedTime.season;
                }

                if (savedTime.weather && Object.values(Weather).includes(savedTime.weather)) {
                    this._weather = savedTime.weather;
                }
            }

            // 最終的な検証
            this._lastHour = this.getHour();

            console.log(`[TimeManager] Initialized: Day ${this._day}, ${this._season}, ${this.getTimeString()}`);
        } catch (error) {
            console.error('[TimeManager] Error during initialization:', error);
            // デフォルト値にフォールバック
            this._currentTime = 6 * 60;
            this._day = 1;
            this._season = Season.SPRING;
            this._weather = Weather.SUNNY;
        }
    }

    /**
     * 更新
     */
    public update(dt: number): void {
        if (this._isPaused) return;

        // 時間を進める
        const minutesToAdd = dt * this._timeScale;
        this._currentTime += minutesToAdd;

        // 1時間ごとのイベント
        const currentHour = this.getHour();
        if (currentHour !== this._lastHour) {
            this.onHourChanged(currentHour);
            this._lastHour = currentHour;
        }

        // 日が変わったかチェック (24:00 = 1440分)
        if (this._currentTime >= 24 * 60) {
            this.onDayEnd();
        }

        // 天気タイマー
        this._weatherTimer += dt;
        if (this._weatherTimer >= this._weatherDuration) {
            this.generateWeather();
        }
    }

    /**
     * 時間ごとのイベント
     */
    private onHourChanged(hour: number): void {
        console.log(`[TimeManager] Hour changed: ${hour}:00`);

        // 特定時間のイベントを発火
        if (hour === 6) {
            // 朝
            EventManager.instance.emit('time_morning');
        } else if (hour === 12) {
            // 正午
            EventManager.instance.emit('time_noon');
        } else if (hour === 18) {
            // 夕方
            EventManager.instance.emit('time_evening');
        } else if (hour === 22) {
            // 夜
            EventManager.instance.emit('time_night');
        }
    }

    /**
     * 日が終わる
     */
    private onDayEnd(): void {
        console.log(`[TimeManager] Day ${this._day} ended.`);

        // 次の日へ
        this._day++;
        this._currentTime = 6 * 60;  // 6:00 AM にリセット

        // 季節チェック
        const dayInSeason = (this._day - 1) % this._daysPerSeason;
        if (dayInSeason === 0 && this._day > 1) {
            this.advanceSeason();
        }

        // 新しい天気を生成
        this.generateWeather();

        // イベントを発火
        EventManager.instance.emit('time_new_day', {
            day: this._day,
            season: this._season,
        });

        console.log(`[TimeManager] New day: Day ${this._day}, ${this._season}`);
    }

    /**
     * 季節を進める
     */
    private advanceSeason(): void {
        const seasons = [Season.SPRING, Season.SUMMER, Season.AUTUMN, Season.WINTER];
        const currentIndex = seasons.indexOf(this._season);
        this._season = seasons[(currentIndex + 1) % seasons.length];

        console.log(`[TimeManager] Season changed to ${this._season}`);

        EventManager.instance.emit('time_season_changed', this._season);
    }

    /**
     * 天気を生成
     */
    private generateWeather(): void {
        const weatherChances = this.getWeatherChances();

        const roll = Math.random();
        let cumulative = 0;

        for (const [weather, chance] of Object.entries(weatherChances)) {
            cumulative += chance;
            if (roll <= cumulative) {
                this._weather = weather as Weather;
                break;
            }
        }

        // 天気の持続時間 (2-6時間)
        this._weatherDuration = (2 + Math.random() * 4) * 3600;
        this._weatherTimer = 0;

        console.log(`[TimeManager] Weather changed to ${this._weather} (duration: ${(this._weatherDuration / 3600).toFixed(1)}h)`);

        EventManager.instance.emit('time_weather_changed', this._weather);
    }

    /**
     * 季節ごとの天気確率
     */
    private getWeatherChances(): { [key in Weather]: number } {
        switch (this._season) {
            case Season.SPRING:
                return {
                    [Weather.SUNNY]: 0.5,
                    [Weather.CLOUDY]: 0.3,
                    [Weather.RAIN]: 0.2,
                    [Weather.SNOW]: 0,
                };
            case Season.SUMMER:
                return {
                    [Weather.SUNNY]: 0.7,
                    [Weather.CLOUDY]: 0.2,
                    [Weather.RAIN]: 0.1,
                    [Weather.SNOW]: 0,
                };
            case Season.AUTUMN:
                return {
                    [Weather.SUNNY]: 0.4,
                    [Weather.CLOUDY]: 0.4,
                    [Weather.RAIN]: 0.2,
                    [Weather.SNOW]: 0,
                };
            case Season.WINTER:
                return {
                    [Weather.SUNNY]: 0.3,
                    [Weather.CLOUDY]: 0.4,
                    [Weather.RAIN]: 0,
                    [Weather.SNOW]: 0.3,
                };
        }
    }

    /**
     * ゲッター
     */
    public getHour(): number {
        return Math.floor(this._currentTime / 60);
    }

    public getMinute(): number {
        return Math.floor(this._currentTime % 60);
    }

    public getTimeString(): string {
        const hour = this.getHour();
        const minute = this.getMinute();
        return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    }

    public getDay(): number {
        return this._day;
    }

    public getSeason(): Season {
        return this._season;
    }

    public getWeather(): Weather {
        return this._weather;
    }

    public getDayOfSeason(): number {
        return ((this._day - 1) % this._daysPerSeason) + 1;
    }

    public getMonth(): number {
        // Calculate month (1-12) based on day
        // Each season has 28 days and maps to 3 months
        // Days 1-112 = Spring (months 1-3), 113-224 = Summer (months 4-6), etc.
        const yearDay = ((this._day - 1) % (this._daysPerSeason * 4));
        return Math.floor(yearDay / (this._daysPerSeason / 3)) + 1;
    }

    /**
     * 時間帯判定
     */
    public isDay(): boolean {
        const hour = this.getHour();
        return hour >= 6 && hour < 18;
    }

    public isNight(): boolean {
        return !this.isDay();
    }

    public isMorning(): boolean {
        const hour = this.getHour();
        return hour >= 6 && hour < 12;
    }

    public isAfternoon(): boolean {
        const hour = this.getHour();
        return hour >= 12 && hour < 18;
    }

    public isEvening(): boolean {
        const hour = this.getHour();
        return hour >= 18 && hour < 22;
    }

    /**
     * 時間操作
     */
    public pause(): void {
        this._isPaused = true;
    }

    public resume(): void {
        this._isPaused = false;
    }

    public setTimeScale(scale: number): void {
        if (typeof scale !== 'number' || isNaN(scale)) {
            console.error('[TimeManager] Invalid time scale provided');
            return;
        }
        this._timeScale = Math.max(1, Math.min(120, scale));
        console.log(`[TimeManager] Time scale set to ${this._timeScale}x`);
    }

    public addTime(minutes: number): void {
        if (typeof minutes !== 'number' || isNaN(minutes)) {
            console.error('[TimeManager] Invalid minutes provided to addTime');
            return;
        }
        this._currentTime += minutes;
        console.log(`[TimeManager] Added ${minutes} minutes. Current time: ${this.getTimeString()}`);
    }

    /**
     * セーブ/ロード用
     */
    public toJSON(): any {
        return {
            time: this._currentTime,
            day: this._day,
            season: this._season,
            weather: this._weather,
        };
    }
}
