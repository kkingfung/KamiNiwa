import { _decorator } from 'cc';
import { DataManager } from '../core/DataManager';
import { TimeManager } from '../core/TimeManager';
import { EventManager } from '../core/EventManager';
import { GameManager } from '../core/GameManager';
import { CollectibleData, CollectibleCategory } from '../models/CollectibleData';
import { ToolType } from '../models/ToolData';
const { ccclass } = _decorator;

/**
 * 釣りの状態
 */
enum FishingState {
    IDLE = 'idle',              // 待機中
    CASTING = 'casting',        // キャスト中
    WAITING = 'waiting',        // 魚待ち
    BITE = 'bite',              // 食いついた
    REELING = 'reeling',        // リール中
    CAUGHT = 'caught',          // 釣り上げた
    ESCAPED = 'escaped',        // 逃げられた
}

/**
 * 釣りシステム
 * 魚の出現、釣りミニゲームを管理
 */
@ccclass('FishingSystem')
export class FishingSystem {
    // 状態
    private _state: FishingState = FishingState.IDLE;

    // 現在の釣り場所
    private _currentLocation: string = 'pond';  // pond, river, oceanなど

    // タイマー
    private _waitTimer: number = 0;
    private _waitDuration: number = 0;

    // ミニゲーム
    private _biteWindowStart: number = 0;
    private _biteWindowDuration: number = 2.0;  // 食いついてから2秒以内に反応
    private _currentFish: CollectibleData | null = null;

    // 統計
    private _totalCaught: number = 0;
    private _totalEscaped: number = 0;

    /**
     * 初期化
     */
    public initialize(): void {
        console.log('[FishingSystem] 初期化しました');
    }

    /**
     * 更新
     */
    public update(dt: number): void {
        switch (this._state) {
            case FishingState.WAITING:
                this.updateWaiting(dt);
                break;

            case FishingState.BITE:
                this.updateBite(dt);
                break;
        }
    }

    /**
     * 魚待ち状態の更新
     */
    private updateWaiting(dt: number): void {
        this._waitTimer += dt;

        // 待機時間が経過したら魚が食いつく
        if (this._waitTimer >= this._waitDuration) {
            this.onFishBite();
        }
    }

    /**
     * 食いつき状態の更新
     */
    private updateBite(dt: number): void {
        const elapsed = Date.now() - this._biteWindowStart;

        // 制限時間内にプレイヤーが反応しなかったら逃げられる
        if (elapsed >= this._biteWindowDuration * 1000) {
            this.onFishEscaped();
        }
    }

    /**
     * 釣りを開始
     */
    public startFishing(location: string = 'pond'): boolean {
        if (this._state !== FishingState.IDLE) {
            console.warn('[FishingSystem] すでに釣り中です');
            return false;
        }

        this._currentLocation = location;
        this._state = FishingState.CASTING;

        // キャストアニメーション後、待機状態へ
        setTimeout(() => {
            this.enterWaitingState();
        }, 500);

        console.log(`[FishingSystem] ${location}で釣りを開始しました`);

        EventManager.instance.emit('fishing_started', { location });

        return true;
    }

    /**
     * 待機状態に入る
     */
    private enterWaitingState(): void {
        this._state = FishingState.WAITING;
        this._waitTimer = 0;

        // 待機時間をランダムに設定（3〜10秒）
        this._waitDuration = 3 + Math.random() * 7;

        // 釣れる魚を決定
        this._currentFish = this.selectFish();

        console.log(`[FishingSystem] 魚を待っています... (${this._waitDuration.toFixed(1)}秒)`);
    }

    /**
     * 出現可能な魚からランダムに選択
     */
    private selectFish(): CollectibleData | null {
        const timeManager = TimeManager.instance;
        const season = timeManager.getSeason();
        const hour = timeManager.getHour();
        const weather = timeManager.getWeather();

        // 全ての魚を取得
        const allFish = DataManager.instance.getAllCollectibles()
            .filter(c => c.category === CollectibleCategory.FISH);

        // 現在の条件で出現可能な魚をフィルタ
        const availableFish = allFish.filter(fish =>
            fish.canSpawnNow(season, hour, weather, this._currentLocation)
        );

        if (availableFish.length === 0) {
            console.warn('[FishingSystem] 出現可能な魚がいません');
            return null;
        }

        // 装備中の釣り竿を取得
        const equippedRod = GameManager.instance?.toolUpgradeSystem?.getEquippedTool(ToolType.FISHING_ROD);
        const rareFishChance = equippedRod?.stats.rareFishChance || 0;

        // レア魚のチャンスがあれば、レア魚を優先
        if (rareFishChance > 0 && Math.random() < rareFishChance) {
            // レア度順にソート（spawnChanceが低いほどレア）
            const sortedByRarity = [...availableFish].sort((a, b) =>
                a.gameSettings.spawnChance - b.gameSettings.spawnChance
            );

            // 上位30%からランダム選択
            const rarePool = sortedByRarity.slice(0, Math.max(1, Math.floor(sortedByRarity.length * 0.3)));
            return rarePool[Math.floor(Math.random() * rarePool.length)];
        }

        // 通常選択：出現確率に基づいて選択
        const totalWeight = availableFish.reduce((sum, fish) =>
            sum + fish.gameSettings.spawnChance, 0
        );

        let roll = Math.random() * totalWeight;

        for (const fish of availableFish) {
            roll -= fish.gameSettings.spawnChance;
            if (roll <= 0) {
                return fish;
            }
        }

        // フォールバック：最初の魚
        return availableFish[0];
    }

    /**
     * 魚が食いついた
     */
    private onFishBite(): void {
        if (!this._currentFish) {
            this.cancelFishing();
            return;
        }

        this._state = FishingState.BITE;
        this._biteWindowStart = Date.now();

        console.log(`[FishingSystem] 魚が食いつきました！ ${this._currentFish.nameJP}`);

        // UIに通知（画面を揺らす、音を鳴らすなど）
        EventManager.instance.emit('fishing_bite', {
            fish: this._currentFish,
            windowDuration: this._biteWindowDuration,
        });
    }

    /**
     * プレイヤーがリールを引く
     */
    public pullReel(): boolean {
        if (this._state !== FishingState.BITE) {
            // 早すぎるまたは遅すぎる
            if (this._state === FishingState.WAITING) {
                console.log('[FishingSystem] 早すぎます！');
                this.onFishEscaped();
            }
            return false;
        }

        // 成功！ミニゲーム開始
        this.startReelingMinigame();
        return true;
    }

    /**
     * リールミニゲーム開始
     */
    private startReelingMinigame(): void {
        this._state = FishingState.REELING;

        console.log('[FishingSystem] リールミニゲーム開始！');

        // 装備中の釣り竿を取得
        const equippedRod = GameManager.instance?.toolUpgradeSystem?.getEquippedTool(ToolType.FISHING_ROD);
        const catchRateBonus = equippedRod?.stats.catchRateBonus || 0;

        // 難易度に基づいてミニゲームを実行
        // 簡易実装：難易度に応じた成功率
        const difficulty = this._currentFish?.gameSettings.catchDifficulty || 1;
        let successChance = Math.max(0.5, 1 - (difficulty * 0.15));

        // 釣り竿のボーナスを適用
        successChance = Math.min(0.95, successChance + catchRateBonus);

        const success = Math.random() < successChance;

        console.log(`[FishingSystem] 成功率: ${(successChance * 100).toFixed(1)}% (ボーナス: +${(catchRateBonus * 100).toFixed(0)}%)`);

        // 結果を遅延させる（ミニゲーム演出）
        setTimeout(() => {
            if (success) {
                this.onFishCaught();
            } else {
                this.onFishEscaped();
            }
        }, 1000 + difficulty * 500);

        EventManager.instance.emit('fishing_reeling', {
            fish: this._currentFish,
            difficulty,
        });
    }

    /**
     * 魚を釣り上げた
     */
    private onFishCaught(): void {
        if (!this._currentFish) return;

        this._state = FishingState.CAUGHT;
        this._totalCaught++;

        console.log(`[FishingSystem] 釣り上げました！ ${this._currentFish.nameJP}`);

        // インベントリに追加
        const playerData = DataManager.instance.playerData;
        playerData.addToInventory(this._currentFish.id, 1);

        // 統計を更新
        playerData.statistics.totalFishCaught = (playerData.statistics.totalFishCaught || 0) + 1;

        // コレクションに追加（初めてなら）
        if (!playerData.discoveredCollectibles.includes(this._currentFish.id)) {
            playerData.discoveredCollectibles.push(this._currentFish.id);

            EventManager.instance.emit('collectible_discovered', {
                collectible: this._currentFish,
                category: CollectibleCategory.FISH,
            });
        }

        EventManager.instance.emit('fishing_caught', {
            fish: this._currentFish,
        });

        // アイドル状態に戻る
        setTimeout(() => {
            this._state = FishingState.IDLE;
            this._currentFish = null;
        }, 2000);
    }

    /**
     * 魚に逃げられた
     */
    private onFishEscaped(): void {
        this._state = FishingState.ESCAPED;
        this._totalEscaped++;

        console.log('[FishingSystem] 逃げられました...');

        EventManager.instance.emit('fishing_escaped');

        // アイドル状態に戻る
        setTimeout(() => {
            this._state = FishingState.IDLE;
            this._currentFish = null;
        }, 1500);
    }

    /**
     * 釣りをキャンセル
     */
    public cancelFishing(): void {
        this._state = FishingState.IDLE;
        this._currentFish = null;
        this._waitTimer = 0;

        console.log('[FishingSystem] 釣りをキャンセルしました');

        EventManager.instance.emit('fishing_cancelled');
    }

    /**
     * ゲッター
     */
    public getState(): FishingState {
        return this._state;
    }

    public isFishing(): boolean {
        return this._state !== FishingState.IDLE;
    }

    public getTotalCaught(): number {
        return this._totalCaught;
    }

    public getTotalEscaped(): number {
        return this._totalEscaped;
    }

    /**
     * クリーンアップ
     */
    public dispose(): void {
        this.cancelFishing();
        console.log('[FishingSystem] 破棄しました');
    }
}
