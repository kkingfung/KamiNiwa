import { _decorator, Component, Label, Node } from 'cc';
import { GameManager } from '../core/GameManager';
import { DataManager } from '../core/DataManager';
import { TimeManager } from '../core/TimeManager';

const { ccclass, property } = _decorator;

/**
 * シンプルなHUD表示
 * ゲーム情報をテキストで表示します
 */
@ccclass('SimpleHUD')
export class SimpleHUD extends Component {

    @property(Label)
    public timeLabel: Label | null = null;

    @property(Label)
    public resourcesLabel: Label | null = null;

    @property(Label)
    public statusLabel: Label | null = null;

    private _updateInterval: number = 0.5; // 0.5秒ごとに更新
    private _timeSinceUpdate: number = 0;

    onLoad() {
        console.log('[SimpleHUD] HUD初期化');
        this.updateHUD();
    }

    update(dt: number) {
        this._timeSinceUpdate += dt;

        if (this._timeSinceUpdate >= this._updateInterval) {
            this._timeSinceUpdate = 0;
            this.updateHUD();
        }
    }

    /**
     * HUD表示を更新
     */
    private updateHUD(): void {
        const gameManager = GameManager.instance;

        if (!gameManager) {
            if (this.statusLabel) {
                this.statusLabel.string = 'GameManager not initialized';
            }
            return;
        }

        // 時間表示
        if (this.timeLabel) {
            const timeManager = gameManager.timeManager;
            if (timeManager) {
                this.timeLabel.string = `${timeManager.getTimeString()} | ${timeManager.getSeason()} | ${timeManager.getWeather()}`;
            }
        }

        // リソース表示
        if (this.resourcesLabel) {
            const playerData = DataManager.instance.playerData;
            this.resourcesLabel.string =
                `PP: ${Math.floor(playerData.purificationPoints)} | ` +
                `DE: ${playerData.divineEssence} | ` +
                `コイン: ${playerData.coins}`;
        }

        // ステータス表示
        if (this.statusLabel) {
            const playerData = DataManager.instance.playerData;
            this.statusLabel.string = `Lv ${playerData.level} | 経験値: ${playerData.experience}`;
        }
    }

    /**
     * デバッグ: リソースを追加
     */
    public addTestResources(): void {
        const playerData = DataManager.instance.playerData;
        playerData.purificationPoints += 100;
        playerData.divineEssence += 10;
        playerData.coins += 500;
        console.log('[SimpleHUD] テストリソースを追加しました');
        this.updateHUD();
    }
}
