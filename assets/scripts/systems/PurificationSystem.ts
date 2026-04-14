import { _decorator } from 'cc';
import { EventManager } from '../core/EventManager';
import { DataManager } from '../core/DataManager';
const { ccclass } = _decorator;

/**
 * 浄化システム
 * 浄化ポイント（PP）の生成、アイドル浄化、アップグレード管理を担当
 */
@ccclass('PurificationSystem')
export class PurificationSystem {
    // 基本浄化速度（PP/秒）
    private _basePurificationRate: number = 1.0;

    // アイドル浄化速度（PP/秒、オフライン時）
    private _idlePurificationRate: number = 0.5;

    // アップグレードレベル
    private _purificationUpgradeLevel: number = 1;
    private _idleUpgradeLevel: number = 1;

    // アイドル浄化の最大蓄積時間（秒）
    private _maxIdleTime: number = 24 * 60 * 60;  // 24時間

    /**
     * 初期化
     */
    public initialize(): void {
        console.log('[PurificationSystem] 初期化しました');

        // プレイヤーデータから復元
        this.loadFromPlayerData();

        // オフライン時の浄化ポイントを計算
        this.calculateOfflinePurification();

        // イベントをリッスン
        this.registerEventListeners();
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        EventManager.instance.on('god_departed', this.onGodDeparted, this);
        EventManager.instance.on('offering_accepted', this.onOfferingAccepted, this);
    }

    /**
     * アップデート
     */
    public update(dt: number): void {
        // アクティブ浄化（プレイ中）
        this.generatePurificationPoints(dt);
    }

    /**
     * 浄化ポイントを生成
     */
    private generatePurificationPoints(dt: number): void {
        const rate = this.getCurrentPurificationRate();
        const amount = rate * dt;

        const playerData = DataManager.instance.playerData;
        playerData.purificationPoints += amount;

        // 一定量ごとにイベント発火
        if (Math.floor(playerData.purificationPoints) % 10 === 0) {
            EventManager.instance.emit('purification_points_earned', {
                amount: amount,
                total: playerData.purificationPoints,
            });
        }
    }

    /**
     * 現在の浄化速度を取得（アップグレード込み）
     */
    public getCurrentPurificationRate(): number {
        return this._basePurificationRate * this._purificationUpgradeLevel;
    }

    /**
     * 現在のアイドル浄化速度を取得
     */
    public getCurrentIdleRate(): number {
        return this._idlePurificationRate * this._idleUpgradeLevel;
    }

    /**
     * オフライン時の浄化ポイントを計算
     */
    private calculateOfflinePurification(): void {
        const playerData = DataManager.instance.playerData;
        const currentTime = Date.now();
        const lastSaveTime = playerData.lastSaveTime;

        if (!lastSaveTime) return;

        const offlineTime = Math.min(
            (currentTime - lastSaveTime) / 1000,
            this._maxIdleTime
        );

        if (offlineTime < 60) return;  // 1分未満はスキップ

        const idleRate = this.getCurrentIdleRate();
        const offlinePP = idleRate * offlineTime;

        playerData.purificationPoints += offlinePP;

        EventManager.instance.emit('offline_purification_earned', {
            amount: offlinePP,
            duration: offlineTime,
        });

        console.log(`[PurificationSystem] オフライン浄化: ${Math.floor(offlinePP)}PP（${Math.floor(offlineTime / 60)}分間）`);
    }

    /**
     * 浄化速度アップグレードを購入
     */
    public upgradePurificationRate(): boolean {
        const cost = this.getPurificationUpgradeCost();
        const playerData = DataManager.instance.playerData;

        if (playerData.divineEssence < cost) {
            console.warn(`[PurificationSystem] Divine Essence不足: ${cost}必要、${playerData.divineEssence}所持`);
            return false;
        }

        playerData.divineEssence -= cost;
        this._purificationUpgradeLevel++;

        playerData.upgrades.set('purificationRate', this._purificationUpgradeLevel);

        EventManager.instance.emit('purification_rate_upgraded', {
            level: this._purificationUpgradeLevel,
            newRate: this.getCurrentPurificationRate(),
        });

        console.log(`[PurificationSystem] 浄化速度をアップグレード: Lv${this._purificationUpgradeLevel}（${this.getCurrentPurificationRate()}PP/秒）`);

        return true;
    }

    /**
     * アイドル浄化アップグレードを購入
     */
    public upgradeIdlePurification(): boolean {
        const cost = this.getIdleUpgradeCost();
        const playerData = DataManager.instance.playerData;

        if (playerData.divineEssence < cost) {
            console.warn(`[PurificationSystem] Divine Essence不足: ${cost}必要、${playerData.divineEssence}所持`);
            return false;
        }

        playerData.divineEssence -= cost;
        this._idleUpgradeLevel++;

        playerData.upgrades.set('idlePurification', this._idleUpgradeLevel);

        EventManager.instance.emit('idle_purification_upgraded', {
            level: this._idleUpgradeLevel,
            newRate: this.getCurrentIdleRate(),
        });

        console.log(`[PurificationSystem] アイドル浄化をアップグレード: Lv${this._idleUpgradeLevel}（${this.getCurrentIdleRate()}PP/秒）`);

        return true;
    }

    /**
     * 浄化速度アップグレードのコストを取得
     */
    public getPurificationUpgradeCost(): number {
        // レベルごとに指数的に増加
        return Math.floor(10 * Math.pow(1.5, this._purificationUpgradeLevel - 1));
    }

    /**
     * アイドル浄化アップグレードのコストを取得
     */
    public getIdleUpgradeCost(): number {
        return Math.floor(15 * Math.pow(1.6, this._idleUpgradeLevel - 1));
    }

    /**
     * 浄化ポイントを消費
     */
    public consumePurificationPoints(amount: number): boolean {
        const playerData = DataManager.instance.playerData;

        if (playerData.purificationPoints < amount) {
            console.warn(`[PurificationSystem] 浄化ポイント不足: ${amount}必要、${playerData.purificationPoints}所持`);
            return false;
        }

        playerData.purificationPoints -= amount;

        EventManager.instance.emit('purification_points_spent', {
            amount: amount,
            remaining: playerData.purificationPoints,
        });

        return true;
    }

    /**
     * 神が出発した時（ボーナス浄化）
     */
    private onGodDeparted(data: any): void {
        const { god } = data;

        if (god && god.visitRewards) {
            const bonusPP = god.visitRewards.purificationPoints || 0;
            if (bonusPP > 0) {
                const playerData = DataManager.instance.playerData;
                playerData.purificationPoints += bonusPP;

                console.log(`[PurificationSystem] ${god.nameJP}の訪問ボーナス: +${bonusPP}PP`);
            }
        }
    }

    /**
     * 供物が受け入れられた時（ボーナス浄化）
     */
    private onOfferingAccepted(data: any): void {
        const { offering, isFavorite } = data;

        if (offering && offering.effects && offering.effects.purificationBonus) {
            let bonus = offering.effects.purificationBonus;

            // 好みの供物なら2倍
            if (isFavorite) {
                bonus *= 2;
            }

            const playerData = DataManager.instance.playerData;
            playerData.purificationPoints += bonus;

            console.log(`[PurificationSystem] 供物ボーナス: +${bonus}PP`);
        }
    }

    /**
     * 浄化レベルを取得（0-100）
     */
    public getPurificationLevel(): number {
        const playerData = DataManager.instance.playerData;
        const pp = playerData.purificationPoints;

        // 浄化ポイントに基づいてレベルを計算（0-100）
        // 1000PPで最大レベル
        return Math.min(100, Math.floor((pp / 1000) * 100));
    }

    /**
     * アップグレードレベルを取得
     */
    public getPurificationUpgradeLevel(): number {
        return this._purificationUpgradeLevel;
    }

    public getIdleUpgradeLevel(): number {
        return this._idleUpgradeLevel;
    }

    /**
     * セーブデータを取得
     */
    public getSaveData(): any {
        return {
            purificationUpgradeLevel: this._purificationUpgradeLevel,
            idleUpgradeLevel: this._idleUpgradeLevel,
        };
    }

    /**
     * PlayerDataに保存
     */
    public saveToPlayerData(): void {
        const playerData = DataManager.instance.playerData;
        playerData.upgrades.set('purificationRate', this._purificationUpgradeLevel);
        playerData.upgrades.set('idlePurification', this._idleUpgradeLevel);
    }

    /**
     * PlayerDataから読み込み
     */
    private loadFromPlayerData(): void {
        const playerData = DataManager.instance.playerData;

        this._purificationUpgradeLevel = playerData.upgrades.get('purificationRate') || 1;
        this._idleUpgradeLevel = playerData.upgrades.get('idlePurification') || 1;

        console.log(`[PurificationSystem] アップグレードレベル: 浄化Lv${this._purificationUpgradeLevel}, アイドルLv${this._idleUpgradeLevel}`);
    }

    /**
     * クリーンアップ
     */
    public dispose(): void {
        EventManager.instance.off('god_departed', this.onGodDeparted);
        EventManager.instance.off('offering_accepted', this.onOfferingAccepted);

        console.log('[PurificationSystem] 破棄しました');
    }
}
