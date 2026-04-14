import { _decorator, Component, Label, game, profiler } from 'cc';
import { GameManager } from '../core/GameManager';
import { DataManager } from '../core/DataManager';

const { ccclass, property } = _decorator;

/**
 * システムモニター
 * FPS、メモリ、システム状態をリアルタイム表示
 */
@ccclass('SystemMonitor')
export class SystemMonitor extends Component {

    @property(Label)
    public fpsLabel: Label | null = null;

    @property(Label)
    public memoryLabel: Label | null = null;

    @property(Label)
    public systemStatusLabel: Label | null = null;

    @property({ type: Boolean, tooltip: 'Profilerを有効にする' })
    public enableProfiler: boolean = false;

    private _updateInterval: number = 0.5; // 0.5秒ごとに更新
    private _timeSinceUpdate: number = 0;
    private _frameCount: number = 0;
    private _fps: number = 60;

    onLoad() {
        if (this.enableProfiler) {
            profiler.showStats();
        }
        console.log('[SystemMonitor] システムモニター初期化完了');
    }

    update(dt: number) {
        this._frameCount++;
        this._timeSinceUpdate += dt;

        if (this._timeSinceUpdate >= this._updateInterval) {
            this._fps = this._frameCount / this._timeSinceUpdate;
            this._frameCount = 0;
            this._timeSinceUpdate = 0;

            this.updateMonitor();
        }
    }

    /**
     * モニター表示を更新
     */
    private updateMonitor(): void {
        this.updateFPS();
        this.updateMemory();
        this.updateSystemStatus();
    }

    /**
     * FPS表示を更新
     */
    private updateFPS(): void {
        if (!this.fpsLabel) return;

        const fps = Math.floor(this._fps);
        let color = '#00FF00'; // Green

        if (fps < 30) {
            color = '#FF0000'; // Red
        } else if (fps < 50) {
            color = '#FFFF00'; // Yellow
        }

        this.fpsLabel.string = `FPS: <color=${color}>${fps}</color>`;
    }

    /**
     * メモリ使用量表示を更新（概算）
     */
    private updateMemory(): void {
        if (!this.memoryLabel) return;

        // Cocos Creatorではメモリ情報は直接取得できないため概算
        const estimatedMB = this.estimateMemoryUsage();
        this.memoryLabel.string = `Memory: ~${estimatedMB}MB`;
    }

    /**
     * メモリ使用量を概算
     */
    private estimateMemoryUsage(): number {
        // 非常に簡易的な見積もり
        // 実際のメモリ使用量はブラウザの開発者ツールで確認推奨
        const baseMemory = 50; // 基本メモリ
        const playerData = DataManager.instance.playerData;

        let estimated = baseMemory;
        estimated += Object.keys(playerData.inventory).length * 0.1;
        estimated += Object.keys(playerData.godFriendship).length * 0.5;

        return Math.floor(estimated);
    }

    /**
     * システム状態を更新
     */
    private updateSystemStatus(): void {
        if (!this.systemStatusLabel) return;

        const gameManager = GameManager.instance;
        if (!gameManager) {
            this.systemStatusLabel.string = 'Systems: <color=#FF0000>NOT LOADED</color>';
            return;
        }

        const statuses: string[] = [];

        // コアシステム
        statuses.push(this.checkSystem('GM', gameManager));
        statuses.push(this.checkSystem('Time', gameManager.timeManager));

        // ゲームシステム
        statuses.push(this.checkSystem('Purify', gameManager.purificationSystem));
        statuses.push(this.checkSystem('God', gameManager.godCollectionSystem));
        statuses.push(this.checkSystem('Offer', gameManager.offeringSystem));
        statuses.push(this.checkSystem('Garden', gameManager.gardenSystem));

        this.systemStatusLabel.string = `Systems: ${statuses.join(' ')}`;
    }

    /**
     * システムの状態をチェック
     */
    private checkSystem(name: string, system: any): string {
        if (system) {
            return `<color=#00FF00>${name}:✓</color>`;
        } else {
            return `<color=#FF0000>${name}:✗</color>`;
        }
    }

    /**
     * 詳細情報を表示（デバッグ用）
     */
    public showDetailedInfo(): void {
        const gameManager = GameManager.instance;
        if (!gameManager) {
            console.warn('[SystemMonitor] GameManager not found');
            return;
        }

        console.log('=== System Monitor - Detailed Info ===');
        console.log(`FPS: ${Math.floor(this._fps)}`);
        console.log(`Target FPS: ${game.frameRate}`);
        console.log(`Time: ${gameManager.timeManager?.getTimeString()}`);
        console.log(`Season: ${gameManager.timeManager?.getSeason()}`);
        console.log(`Weather: ${gameManager.timeManager?.getWeather()}`);

        const playerData = DataManager.instance.playerData;
        console.log(`Player Level: ${playerData.level}`);
        console.log(`PP: ${Math.floor(playerData.purificationPoints)}`);
        console.log(`Visiting Gods: ${Object.keys(playerData.visitingGods).length}`);
        console.log(`Crafting Queue: ${playerData.craftingQueue.length}`);
        console.log('=====================================');
    }

    /**
     * パフォーマンス警告を確認
     */
    public checkPerformanceWarnings(): string[] {
        const warnings: string[] = [];

        if (this._fps < 30) {
            warnings.push('⚠️ FPS is critically low (< 30)');
        } else if (this._fps < 50) {
            warnings.push('⚠️ FPS is low (< 50)');
        }

        const playerData = DataManager.instance.playerData;
        if (Object.keys(playerData.inventory).length > 500) {
            warnings.push('⚠️ Large inventory (> 500 items)');
        }

        if (playerData.craftingQueue.length > 20) {
            warnings.push('⚠️ Large crafting queue (> 20 items)');
        }

        return warnings;
    }
}
