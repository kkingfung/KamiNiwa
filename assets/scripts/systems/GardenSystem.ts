import { _decorator } from 'cc';
import { GardenTileData, TileType } from '../models/GardenTileData';
import { EventManager } from '../core/EventManager';
import { DataManager } from '../core/DataManager';
const { ccclass } = _decorator;

/**
 * 庭園システム
 * グリッドベースの庭園管理、タイル配置、植物成長、汚染システムを担当
 */
@ccclass('GardenSystem')
export class GardenSystem {
    // 庭園グリッド
    private _gardenGrid: Map<string, GardenTileData> = new Map();

    // 庭園サイズ
    private _gardenWidth: number = 10;
    private _gardenHeight: number = 10;

    // 汚染レベル（0-100）
    private _globalPollutionLevel: number = 50;

    // 成長更新間隔（秒）
    private _growthUpdateInterval: number = 60;  // 1分
    private _timeSinceLastGrowth: number = 0;

    /**
     * 初期化
     */
    public initialize(): void {
        console.log('[GardenSystem] 初期化しました');

        // プレイヤーデータから庭園サイズを読み込み
        const playerData = DataManager.instance.playerData;
        this._gardenWidth = playerData.gardenSize.width;
        this._gardenHeight = playerData.gardenSize.height;

        // 庭園グリッドを初期化
        this.initializeGardenGrid();

        // セーブデータから復元
        this.loadFromPlayerData();

        // イベントをリッスン
        this.registerEventListeners();
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        EventManager.instance.on('new_day', this.onNewDay, this);
    }

    /**
     * 庭園グリッドを初期化
     */
    private initializeGardenGrid(): void {
        for (let x = 0; x < this._gardenWidth; x++) {
            for (let y = 0; y < this._gardenHeight; y++) {
                const key = this.getTileKey(x, y);
                if (!this._gardenGrid.has(key)) {
                    const tile = new GardenTileData();
                    tile.x = x;
                    tile.y = y;
                    tile.type = TileType.GRASS;
                    tile.pollutionLevel = this._globalPollutionLevel;
                    this._gardenGrid.set(key, tile);
                }
            }
        }

        console.log(`[GardenSystem] ${this._gardenWidth}x${this._gardenHeight}の庭園グリッドを初期化しました`);
    }

    /**
     * タイルキーを生成
     */
    private getTileKey(x: number, y: number): string {
        return `${x},${y}`;
    }

    /**
     * アップデート
     */
    public update(dt: number): void {
        // 植物の成長処理
        this._timeSinceLastGrowth += dt;
        if (this._timeSinceLastGrowth >= this._growthUpdateInterval) {
            this.updatePlantGrowth();
            this._timeSinceLastGrowth = 0;
        }

        // 汚染の自然減少（浄化）
        this.updatePollutionDecay(dt);
    }

    /**
     * タイルデータを取得
     */
    public getTile(x: number, y: number): GardenTileData | null {
        const key = this.getTileKey(x, y);
        return this._gardenGrid.get(key) || null;
    }

    /**
     * タイルタイプを設定
     */
    public setTileType(x: number, y: number, type: TileType): boolean {
        const tile = this.getTile(x, y);
        if (!tile) return false;

        tile.type = type;

        EventManager.instance.emit('garden_tile_changed', {
            x: x,
            y: y,
            type: type,
        });

        return true;
    }

    /**
     * 植物を植える
     */
    public plantSeed(x: number, y: number, plantType: string): boolean {
        const tile = this.getTile(x, y);
        if (!tile) {
            console.warn(`[GardenSystem] タイルが見つかりません: (${x}, ${y})`);
            return false;
        }

        // すでに何か植えられている
        if (tile.plantType) {
            console.warn(`[GardenSystem] すでに植物があります: ${tile.plantType}`);
            return false;
        }

        // 土壌でない場合は植えられない
        if (tile.type !== TileType.SOIL && tile.type !== TileType.TILLED) {
            console.warn(`[GardenSystem] この地形には植えられません: ${tile.type}`);
            return false;
        }

        tile.plantType = plantType;
        tile.growthStage = 0;
        tile.lastWatered = Date.now();

        EventManager.instance.emit('plant_sowed', {
            x: x,
            y: y,
            plantType: plantType,
        });

        console.log(`[GardenSystem] (${x}, ${y})に${plantType}を植えました`);

        return true;
    }

    /**
     * 植物に水をやる
     */
    public waterPlant(x: number, y: number): boolean {
        const tile = this.getTile(x, y);
        if (!tile || !tile.plantType) {
            return false;
        }

        tile.lastWatered = Date.now();
        tile.isWatered = true;

        EventManager.instance.emit('plant_watered', {
            x: x,
            y: y,
        });

        console.log(`[GardenSystem] (${x}, ${y})の植物に水をやりました`);

        return true;
    }

    /**
     * 植物を収穫
     */
    public harvestPlant(x: number, y: number): boolean {
        const tile = this.getTile(x, y);
        if (!tile || !tile.plantType) {
            return false;
        }

        // 最大成長段階に達していないと収穫できない
        const maxGrowthStage = 3;  // TODO: 植物タイプごとに定義
        if (tile.growthStage < maxGrowthStage) {
            console.warn(`[GardenSystem] まだ収穫できません (成長段階: ${tile.growthStage}/${maxGrowthStage})`);
            return false;
        }

        const plantType = tile.plantType;

        // 収穫物をインベントリに追加
        const playerData = DataManager.instance.playerData;
        const harvestAmount = 1 + Math.floor(Math.random() * 3);  // 1-3個
        playerData.addToInventory(plantType, harvestAmount);

        // タイルをリセット
        tile.plantType = '';
        tile.growthStage = 0;
        tile.isWatered = false;

        EventManager.instance.emit('plant_harvested', {
            x: x,
            y: y,
            plantType: plantType,
            amount: harvestAmount,
        });

        console.log(`[GardenSystem] (${x}, ${y})から${plantType}を${harvestAmount}個収穫しました`);

        return true;
    }

    /**
     * 植物の成長を更新
     */
    private updatePlantGrowth(): void {
        const currentTime = Date.now();
        const growthInterval = 24 * 60 * 60 * 1000;  // 24時間（実時間）

        this._gardenGrid.forEach((tile) => {
            if (!tile.plantType) return;

            // 水をやっていない場合は成長しない
            if (!tile.isWatered) return;

            // 成長段階を上げる
            const maxGrowthStage = 3;
            if (tile.growthStage < maxGrowthStage) {
                tile.growthStage++;

                EventManager.instance.emit('plant_grew', {
                    x: tile.x,
                    y: tile.y,
                    plantType: tile.plantType,
                    growthStage: tile.growthStage,
                });
            }

            // 水やりフラグをリセット
            tile.isWatered = false;
        });

        console.log('[GardenSystem] 植物の成長を更新しました');
    }

    /**
     * 汚染レベルを設定
     */
    public setPollutionLevel(x: number, y: number, level: number): void {
        const tile = this.getTile(x, y);
        if (!tile) return;

        tile.pollutionLevel = Math.max(0, Math.min(100, level));

        EventManager.instance.emit('pollution_changed', {
            x: x,
            y: y,
            pollutionLevel: tile.pollutionLevel,
        });
    }

    /**
     * 汚染の自然減少
     */
    private updatePollutionDecay(dt: number): void {
        // TODO: PurificationSystemと連携して浄化速度を調整
        const decayRate = 0.01;  // 1秒あたり0.01減少

        this._gardenGrid.forEach((tile) => {
            if (tile.pollutionLevel > 0) {
                tile.pollutionLevel = Math.max(0, tile.pollutionLevel - (decayRate * dt));
            }
        });

        // グローバル汚染レベルを平均値で更新
        let totalPollution = 0;
        this._gardenGrid.forEach((tile) => {
            totalPollution += tile.pollutionLevel;
        });
        this._globalPollutionLevel = totalPollution / this._gardenGrid.size;
    }

    /**
     * グローバル汚染レベルを取得
     */
    public getGlobalPollutionLevel(): number {
        return this._globalPollutionLevel;
    }

    /**
     * 庭園を拡張
     */
    public expandGarden(newWidth: number, newHeight: number): boolean {
        if (newWidth < this._gardenWidth || newHeight < this._gardenHeight) {
            console.warn('[GardenSystem] 庭園を縮小することはできません');
            return false;
        }

        // プレイヤーデータを更新
        const playerData = DataManager.instance.playerData;
        playerData.gardenSize = { width: newWidth, height: newHeight };

        this._gardenWidth = newWidth;
        this._gardenHeight = newHeight;

        // 新しいタイルを追加
        this.initializeGardenGrid();

        EventManager.instance.emit('garden_expanded', {
            width: newWidth,
            height: newHeight,
        });

        console.log(`[GardenSystem] 庭園を${newWidth}x${newHeight}に拡張しました`);

        return true;
    }

    /**
     * 新しい日が始まった時
     */
    private onNewDay(data: any): void {
        console.log('[GardenSystem] 新しい日が始まりました - 植物成長チェック');
        this.updatePlantGrowth();
    }

    /**
     * セーブデータを取得
     */
    public getSaveData(): any {
        const tiles: any[] = [];

        this._gardenGrid.forEach((tile) => {
            // 初期状態と異なるタイルのみ保存
            if (tile.type !== TileType.GRASS || tile.plantType || tile.pollutionLevel !== this._globalPollutionLevel) {
                tiles.push({
                    x: tile.x,
                    y: tile.y,
                    type: tile.type,
                    plantType: tile.plantType,
                    growthStage: tile.growthStage,
                    isWatered: tile.isWatered,
                    lastWatered: tile.lastWatered,
                    pollutionLevel: tile.pollutionLevel,
                });
            }
        });

        return {
            width: this._gardenWidth,
            height: this._gardenHeight,
            globalPollutionLevel: this._globalPollutionLevel,
            tiles: tiles,
        };
    }

    /**
     * PlayerDataに保存
     */
    public saveToPlayerData(): void {
        const playerData = DataManager.instance.playerData;
        const saveData = this.getSaveData();
        playerData.gardenTiles = saveData.tiles;
    }

    /**
     * PlayerDataから読み込み
     */
    private loadFromPlayerData(): void {
        const playerData = DataManager.instance.playerData;

        if (playerData.gardenTiles && playerData.gardenTiles.length > 0) {
            for (const savedTile of playerData.gardenTiles) {
                const tile = this.getTile(savedTile.x, savedTile.y);
                if (tile) {
                    tile.type = savedTile.type || TileType.GRASS;
                    tile.plantType = savedTile.plantType || '';
                    tile.growthStage = savedTile.growthStage || 0;
                    tile.isWatered = savedTile.isWatered || false;
                    tile.lastWatered = savedTile.lastWatered || 0;
                    tile.pollutionLevel = savedTile.pollutionLevel !== undefined ?
                        savedTile.pollutionLevel : this._globalPollutionLevel;
                }
            }

            console.log(`[GardenSystem] ${playerData.gardenTiles.length}個のタイルデータを復元しました`);
        }
    }

    /**
     * クリーンアップ
     */
    public dispose(): void {
        EventManager.instance.off('new_day', this.onNewDay);

        this._gardenGrid.clear();

        console.log('[GardenSystem] 破棄しました');
    }
}
