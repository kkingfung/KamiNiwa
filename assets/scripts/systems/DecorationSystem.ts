import { _decorator, Vec3 } from 'cc';
import { DataManager } from '../core/DataManager';
import { EventManager } from '../core/EventManager';
const { ccclass } = _decorator;

/**
 * 配置された装飾のインスタンス
 */
export interface PlacedDecoration {
    id: string;                     // ユニークID
    itemId: string;                 // アイテムID（ShopItemDataまたはCollectibleData）
    position: Vec3;                 // ワールド座標
    rotation: number;               // Y軸回転（0, 90, 180, 270）
    gridX: number;                  // グリッドX座標
    gridZ: number;                  // グリッドZ座標
    placedAt: number;               // 配置時刻（タイムスタンプ）
}

/**
 * 配置モード
 */
export enum PlacementMode {
    NONE = 'none',              // 配置モードではない
    PLACING = 'placing',        // 配置中（プレビュー表示）
    ROTATING = 'rotating',      // 回転中
    MOVING = 'moving',          // 移動中
}

/**
 * 装飾配置システム
 * 庭園内の家具・装飾品の配置、回転、移動、削除を管理
 */
@ccclass('DecorationSystem')
export class DecorationSystem {
    // 配置済みの装飾
    private _placedDecorations: Map<string, PlacedDecoration> = new Map();

    // 現在の配置モード
    private _placementMode: PlacementMode = PlacementMode.NONE;

    // 配置中のアイテム
    private _currentItemId: string = '';
    private _currentRotation: number = 0;

    // グリッド設定
    private _gridSize: number = 1.0;        // グリッドサイズ（1メートル）
    private _gridWidth: number = 50;        // グリッド幅
    private _gridHeight: number = 50;       // グリッド高さ

    // 配置制限エリア（建物など）
    private _restrictedAreas: { x: number, z: number, width: number, height: number }[] = [];

    // 配置可能な最大アイテム数
    private _maxDecorations: number = 200;

    // IDカウンター
    private _nextId: number = 1;

    /**
     * 初期化
     */
    public initialize(): void {
        console.log('[DecorationSystem] 初期化しました');

        // 制限エリアを設定（例：中央の建物）
        this._restrictedAreas.push({
            x: 20,
            z: 20,
            width: 10,
            height: 10,
        });

        // イベントをリッスン
        this.registerEventListeners();

        // セーブデータから復元
        this.loadFromPlayerData();
    }

    /**
     * セーブデータから復元
     */
    private loadFromPlayerData(): void {
        const playerData = DataManager.instance.playerData;

        if (playerData.placedDecorations && playerData.placedDecorations.length > 0) {
            this.loadSaveData({
                decorations: playerData.placedDecorations,
            });
        }
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        // アイテム購入時
        EventManager.instance.on('item_purchased', this.onItemPurchased, this);
    }

    /**
     * アイテム購入時
     */
    private onItemPurchased(data: any): void {
        // 家具・装飾品を購入した場合、配置モードに入るか提案
        const item = data.item;

        if (item.category === 'furniture' || item.category === 'decoration') {
            console.log(`[DecorationSystem] ${item.nameJP} を購入しました。配置できます。`);

            EventManager.instance.emit('decoration_available_for_placement', {
                itemId: item.id,
                itemName: item.nameJP,
            });
        }
    }

    /**
     * 配置モードを開始
     */
    public startPlacementMode(itemId: string): boolean {
        const playerData = DataManager.instance.playerData;

        // インベントリにアイテムがあるかチェック
        if (playerData.getInventoryCount(itemId) <= 0) {
            console.warn('[DecorationSystem] アイテムがインベントリにありません');
            return false;
        }

        // 最大数チェック
        if (this._placedDecorations.size >= this._maxDecorations) {
            console.warn('[DecorationSystem] 配置可能な最大数に達しました');
            return false;
        }

        this._placementMode = PlacementMode.PLACING;
        this._currentItemId = itemId;
        this._currentRotation = 0;

        console.log(`[DecorationSystem] 配置モード開始: ${itemId}`);

        EventManager.instance.emit('placement_mode_started', {
            itemId,
            mode: PlacementMode.PLACING,
        });

        return true;
    }

    /**
     * 配置モードをキャンセル
     */
    public cancelPlacementMode(): void {
        if (this._placementMode === PlacementMode.NONE) {
            return;
        }

        console.log('[DecorationSystem] 配置モードをキャンセルしました');

        this._placementMode = PlacementMode.NONE;
        this._currentItemId = '';
        this._currentRotation = 0;

        EventManager.instance.emit('placement_mode_cancelled');
    }

    /**
     * 装飾を配置
     */
    public placeDecoration(worldX: number, worldZ: number): boolean {
        if (this._placementMode !== PlacementMode.PLACING) {
            console.warn('[DecorationSystem] 配置モードではありません');
            return false;
        }

        // ワールド座標をグリッド座標に変換
        const gridX = Math.floor(worldX / this._gridSize);
        const gridZ = Math.floor(worldZ / this._gridSize);

        // 配置可能かチェック
        if (!this.canPlaceAt(gridX, gridZ)) {
            console.warn('[DecorationSystem] この場所には配置できません');
            return false;
        }

        // インベントリから消費
        const playerData = DataManager.instance.playerData;
        if (!playerData.consumeFromInventory(this._currentItemId, 1)) {
            console.warn('[DecorationSystem] アイテムを消費できませんでした');
            return false;
        }

        // 装飾を作成
        const decoration: PlacedDecoration = {
            id: `decoration_${this._nextId++}`,
            itemId: this._currentItemId,
            position: new Vec3(
                gridX * this._gridSize + this._gridSize / 2,
                0,
                gridZ * this._gridSize + this._gridSize / 2
            ),
            rotation: this._currentRotation,
            gridX,
            gridZ,
            placedAt: Date.now(),
        };

        this._placedDecorations.set(decoration.id, decoration);

        console.log(`[DecorationSystem] 装飾を配置しました: ${decoration.id} at (${gridX}, ${gridZ})`);

        EventManager.instance.emit('decoration_placed', { decoration });

        // 配置モードを終了
        this._placementMode = PlacementMode.NONE;
        this._currentItemId = '';
        this._currentRotation = 0;

        EventManager.instance.emit('placement_mode_ended');

        return true;
    }

    /**
     * 指定位置に配置可能かチェック
     */
    public canPlaceAt(gridX: number, gridZ: number): boolean {
        // グリッド範囲チェック
        if (gridX < 0 || gridX >= this._gridWidth || gridZ < 0 || gridZ >= this._gridHeight) {
            return false;
        }

        // 制限エリアチェック
        for (const area of this._restrictedAreas) {
            if (gridX >= area.x &&
                gridX < area.x + area.width &&
                gridZ >= area.z &&
                gridZ < area.z + area.height) {
                return false;
            }
        }

        // 既存の装飾との重複チェック
        for (const decoration of this._placedDecorations.values()) {
            if (decoration.gridX === gridX && decoration.gridZ === gridZ) {
                return false;
            }
        }

        return true;
    }

    /**
     * 配置中のアイテムを回転
     */
    public rotateCurrentItem(): void {
        if (this._placementMode !== PlacementMode.PLACING) {
            return;
        }

        this._currentRotation = (this._currentRotation + 90) % 360;

        console.log(`[DecorationSystem] 回転: ${this._currentRotation}度`);

        EventManager.instance.emit('placement_rotation_changed', {
            rotation: this._currentRotation,
        });
    }

    /**
     * 装飾を削除
     */
    public removeDecoration(decorationId: string): boolean {
        const decoration = this._placedDecorations.get(decorationId);

        if (!decoration) {
            console.warn(`[DecorationSystem] 装飾が見つかりません: ${decorationId}`);
            return false;
        }

        // マップから削除
        this._placedDecorations.delete(decorationId);

        // インベントリに戻す
        const playerData = DataManager.instance.playerData;
        playerData.addToInventory(decoration.itemId, 1);

        console.log(`[DecorationSystem] 装飾を削除しました: ${decorationId}`);

        EventManager.instance.emit('decoration_removed', {
            decoration,
        });

        return true;
    }

    /**
     * 装飾を移動
     */
    public moveDecoration(decorationId: string, worldX: number, worldZ: number): boolean {
        const decoration = this._placedDecorations.get(decorationId);

        if (!decoration) {
            console.warn(`[DecorationSystem] 装飾が見つかりません: ${decorationId}`);
            return false;
        }

        // ワールド座標をグリッド座標に変換
        const newGridX = Math.floor(worldX / this._gridSize);
        const newGridZ = Math.floor(worldZ / this._gridSize);

        // 同じ位置ならスキップ
        if (decoration.gridX === newGridX && decoration.gridZ === newGridZ) {
            return true;
        }

        // 配置可能かチェック（自分自身は除外）
        const tempId = decoration.id;
        this._placedDecorations.delete(tempId);

        const canPlace = this.canPlaceAt(newGridX, newGridZ);

        this._placedDecorations.set(tempId, decoration);

        if (!canPlace) {
            console.warn('[DecorationSystem] この場所には移動できません');
            return false;
        }

        // 位置を更新
        decoration.gridX = newGridX;
        decoration.gridZ = newGridZ;
        decoration.position = new Vec3(
            newGridX * this._gridSize + this._gridSize / 2,
            0,
            newGridZ * this._gridSize + this._gridSize / 2
        );

        console.log(`[DecorationSystem] 装飾を移動しました: ${decorationId} to (${newGridX}, ${newGridZ})`);

        EventManager.instance.emit('decoration_moved', {
            decoration,
        });

        return true;
    }

    /**
     * 装飾を回転
     */
    public rotateDecoration(decorationId: string): boolean {
        const decoration = this._placedDecorations.get(decorationId);

        if (!decoration) {
            console.warn(`[DecorationSystem] 装飾が見つかりません: ${decorationId}`);
            return false;
        }

        decoration.rotation = (decoration.rotation + 90) % 360;

        console.log(`[DecorationSystem] 装飾を回転しました: ${decorationId} to ${decoration.rotation}度`);

        EventManager.instance.emit('decoration_rotated', {
            decoration,
        });

        return true;
    }

    /**
     * 指定位置の装飾を取得
     */
    public getDecorationAt(gridX: number, gridZ: number): PlacedDecoration | null {
        for (const decoration of this._placedDecorations.values()) {
            if (decoration.gridX === gridX && decoration.gridZ === gridZ) {
                return decoration;
            }
        }

        return null;
    }

    /**
     * すべての配置済み装飾を取得
     */
    public getAllDecorations(): PlacedDecoration[] {
        return Array.from(this._placedDecorations.values());
    }

    /**
     * 配置数を取得
     */
    public getDecorationCount(): number {
        return this._placedDecorations.size;
    }

    /**
     * 配置可能な残り数を取得
     */
    public getRemainingSlots(): number {
        return this._maxDecorations - this._placedDecorations.size;
    }

    /**
     * 現在の配置モードを取得
     */
    public getPlacementMode(): PlacementMode {
        return this._placementMode;
    }

    /**
     * 現在配置中のアイテムIDを取得
     */
    public getCurrentItemId(): string {
        return this._currentItemId;
    }

    /**
     * 現在の回転角度を取得
     */
    public getCurrentRotation(): number {
        return this._currentRotation;
    }

    /**
     * グリッド座標をワールド座標に変換
     */
    public gridToWorld(gridX: number, gridZ: number): Vec3 {
        return new Vec3(
            gridX * this._gridSize + this._gridSize / 2,
            0,
            gridZ * this._gridSize + this._gridSize / 2
        );
    }

    /**
     * ワールド座標をグリッド座標に変換
     */
    public worldToGrid(worldX: number, worldZ: number): { x: number, z: number } {
        return {
            x: Math.floor(worldX / this._gridSize),
            z: Math.floor(worldZ / this._gridSize),
        };
    }

    /**
     * すべての装飾をクリア（デバッグ用）
     */
    public clearAllDecorations(): void {
        const playerData = DataManager.instance.playerData;

        // すべての装飾をインベントリに戻す
        this._placedDecorations.forEach(decoration => {
            playerData.addToInventory(decoration.itemId, 1);
        });

        this._placedDecorations.clear();

        console.log('[DecorationSystem] すべての装飾を削除しました');

        EventManager.instance.emit('all_decorations_cleared');
    }

    /**
     * セーブデータを生成
     */
    public getSaveData(): any {
        const decorations: any[] = [];

        this._placedDecorations.forEach(decoration => {
            decorations.push({
                id: decoration.id,
                itemId: decoration.itemId,
                position: {
                    x: decoration.position.x,
                    y: decoration.position.y,
                    z: decoration.position.z,
                },
                rotation: decoration.rotation,
                gridX: decoration.gridX,
                gridZ: decoration.gridZ,
                placedAt: decoration.placedAt,
            });
        });

        return {
            decorations,
            nextId: this._nextId,
        };
    }

    /**
     * セーブデータから復元
     */
    public loadSaveData(data: any): void {
        if (!data) return;

        this._placedDecorations.clear();

        if (data.decorations) {
            data.decorations.forEach((decorationData: any) => {
                const decoration: PlacedDecoration = {
                    id: decorationData.id,
                    itemId: decorationData.itemId,
                    position: new Vec3(
                        decorationData.position.x,
                        decorationData.position.y,
                        decorationData.position.z
                    ),
                    rotation: decorationData.rotation,
                    gridX: decorationData.gridX,
                    gridZ: decorationData.gridZ,
                    placedAt: decorationData.placedAt,
                };

                this._placedDecorations.set(decoration.id, decoration);
            });
        }

        if (data.nextId) {
            this._nextId = data.nextId;
        }

        console.log(`[DecorationSystem] ${this._placedDecorations.size}個の装飾を復元しました`);
    }

    /**
     * PlayerDataに保存
     */
    public saveToPlayerData(): void {
        const playerData = DataManager.instance.playerData;
        const saveData = this.getSaveData();

        playerData.placedDecorations = saveData.decorations;
    }

    /**
     * クリーンアップ
     */
    public dispose(): void {
        EventManager.instance.off('item_purchased', this.onItemPurchased);

        this._placedDecorations.clear();

        console.log('[DecorationSystem] 破棄しました');
    }
}
