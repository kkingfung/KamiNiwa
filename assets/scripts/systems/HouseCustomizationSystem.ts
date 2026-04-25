import { _decorator } from 'cc';
import { EventManager } from '../core/EventManager';
import { DataManager } from '../core/DataManager';
const { ccclass } = _decorator;

/**
 * 家カスタマイズシステム
 * 家のサイズアップグレード、内装・外装のカスタマイズを管理
 */
@ccclass('HouseCustomizationSystem')
export class HouseCustomizationSystem {
    // 家のサイズ段階別のコスト
    private readonly _upgradeCosts: number[] = [
        0,      // 1部屋（初期状態、無料）
        5000,   // 2部屋
        15000,  // 3部屋
        30000,  // 4部屋
        50000,  // 5部屋
        75000,  // 6部屋（最大）
    ];

    /**
     * 初期化
     */
    public initialize(): void {
        console.log('[HouseCustomizationSystem] 初期化しました');

        // プレイヤーデータから復元
        this.loadFromPlayerData();

        // イベントをリッスン
        this.registerEventListeners();
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        EventManager.instance.on('house_upgraded', this.onHouseUpgraded, this);
        EventManager.instance.on('furniture_placed', this.onFurniturePlaced, this);
    }

    /**
     * プレイヤーデータから読み込み
     */
    private loadFromPlayerData(): void {
        const playerData = DataManager.instance.playerData;

        if (!playerData.houseCustomization) {
            // デフォルトカスタマイズを設定
            playerData.houseCustomization = {
                // 家のサイズ（1-6部屋）
                houseSize: 1,

                // 外装カスタマイズ
                exterior: {
                    roofColor: '#8B4513',    // 茶色
                    wallColor: '#F5DEB3',    // ベージュ
                    doorStyle: 'wooden_door',
                    windowStyle: 'standard_window',
                },

                // 各部屋の内装（部屋ID -> 内装データ）
                rooms: new Map([
                    ['main_room', {
                        wallpaper: 'default_wallpaper',
                        flooring: 'wooden_floor',
                        furniture: [],  // PlacedFurnitureの配列
                    }],
                ]),

                // アンロック済み内装アイテム
                unlockedWallpapers: ['default_wallpaper'],
                unlockedFloorings: ['wooden_floor'],
                unlockedFurniture: ['basic_bed', 'basic_table', 'basic_chair'],
            };
        }
    }

    /**
     * アップデート（このシステムは基本的にイベント駆動）
     */
    public update(dt: number): void {
        // このシステムはリアルタイム更新不要
    }

    /**
     * 家をアップグレード（部屋を増やす）
     */
    public upgradeHouse(): boolean {
        const playerData = DataManager.instance.playerData;
        const customization = playerData.houseCustomization;
        const currentSize = customization.houseSize;

        if (currentSize >= 6) {
            console.warn('[HouseCustomizationSystem] すでに最大サイズです');
            return false;
        }

        const cost = this._upgradeCosts[currentSize];
        if (playerData.purificationPoints < cost) {
            console.warn(`[HouseCustomizationSystem] PP不足: ${cost}必要、${playerData.purificationPoints}所持`);
            return false;
        }

        // コストを支払って部屋を増やす
        playerData.purificationPoints -= cost;
        customization.houseSize++;

        // 新しい部屋を追加
        const newRoomId = `room_${customization.houseSize}`;
        customization.rooms.set(newRoomId, {
            wallpaper: 'default_wallpaper',
            flooring: 'wooden_floor',
            furniture: [],
        });

        EventManager.instance.emit('house_upgraded', {
            newSize: customization.houseSize,
            newRoomId,
        });

        console.log(`[HouseCustomizationSystem] 家をアップグレード: ${customization.houseSize}部屋（コスト: ${cost}PP）`);
        return true;
    }

    /**
     * 次のアップグレードコストを取得
     */
    public getNextUpgradeCost(): number | null {
        const playerData = DataManager.instance.playerData;
        const currentSize = playerData.houseCustomization.houseSize;

        if (currentSize >= 6) {
            return null;  // 最大サイズ
        }

        return this._upgradeCosts[currentSize];
    }

    /**
     * 外装を変更
     */
    public changeExterior(options: {
        roofColor?: string;
        wallColor?: string;
        doorStyle?: string;
        windowStyle?: string;
    }): void {
        const playerData = DataManager.instance.playerData;
        const exterior = playerData.houseCustomization.exterior;

        if (options.roofColor !== undefined) exterior.roofColor = options.roofColor;
        if (options.wallColor !== undefined) exterior.wallColor = options.wallColor;
        if (options.doorStyle !== undefined) exterior.doorStyle = options.doorStyle;
        if (options.windowStyle !== undefined) exterior.windowStyle = options.windowStyle;

        EventManager.instance.emit('house_exterior_changed', { exterior });
        console.log('[HouseCustomizationSystem] 外装を変更しました');
    }

    /**
     * 部屋の壁紙を変更
     */
    public changeWallpaper(roomId: string, wallpaperId: string): boolean {
        const playerData = DataManager.instance.playerData;
        const customization = playerData.houseCustomization;

        if (!customization.rooms.has(roomId)) {
            console.warn(`[HouseCustomizationSystem] 部屋が存在しません: ${roomId}`);
            return false;
        }

        if (!customization.unlockedWallpapers.includes(wallpaperId)) {
            console.warn(`[HouseCustomizationSystem] 壁紙がアンロックされていません: ${wallpaperId}`);
            return false;
        }

        const room = customization.rooms.get(roomId);
        room.wallpaper = wallpaperId;

        EventManager.instance.emit('room_wallpaper_changed', { roomId, wallpaperId });
        console.log(`[HouseCustomizationSystem] ${roomId}の壁紙を変更: ${wallpaperId}`);
        return true;
    }

    /**
     * 部屋の床を変更
     */
    public changeFlooring(roomId: string, flooringId: string): boolean {
        const playerData = DataManager.instance.playerData;
        const customization = playerData.houseCustomization;

        if (!customization.rooms.has(roomId)) {
            console.warn(`[HouseCustomizationSystem] 部屋が存在しません: ${roomId}`);
            return false;
        }

        if (!customization.unlockedFloorings.includes(flooringId)) {
            console.warn(`[HouseCustomizationSystem] 床がアンロックされていません: ${flooringId}`);
            return false;
        }

        const room = customization.rooms.get(roomId);
        room.flooring = flooringId;

        EventManager.instance.emit('room_flooring_changed', { roomId, flooringId });
        console.log(`[HouseCustomizationSystem] ${roomId}の床を変更: ${flooringId}`);
        return true;
    }

    /**
     * 家具を配置
     */
    public placeFurniture(roomId: string, furnitureId: string, x: number, y: number, rotation: number = 0): boolean {
        const playerData = DataManager.instance.playerData;
        const customization = playerData.houseCustomization;

        if (!customization.rooms.has(roomId)) {
            console.warn(`[HouseCustomizationSystem] 部屋が存在しません: ${roomId}`);
            return false;
        }

        if (!customization.unlockedFurniture.includes(furnitureId)) {
            console.warn(`[HouseCustomizationSystem] 家具がアンロックされていません: ${furnitureId}`);
            return false;
        }

        // インベントリから家具を消費
        const inventory = playerData.inventory;
        if (!inventory.has(furnitureId) || inventory.get(furnitureId)! <= 0) {
            console.warn(`[HouseCustomizationSystem] 家具が不足: ${furnitureId}`);
            return false;
        }

        const room = customization.rooms.get(roomId);
        const placedFurniture = {
            id: `furniture_${Date.now()}`,
            furnitureId,
            position: { x, y },
            rotation,
        };

        room.furniture.push(placedFurniture);
        inventory.set(furnitureId, inventory.get(furnitureId)! - 1);

        EventManager.instance.emit('furniture_placed', {
            roomId,
            furnitureId,
            position: { x, y },
            rotation,
        });

        console.log(`[HouseCustomizationSystem] 家具を配置: ${furnitureId} at (${x}, ${y})`);
        return true;
    }

    /**
     * 家具を移動
     */
    public moveFurniture(roomId: string, furnitureInstanceId: string, newX: number, newY: number): boolean {
        const playerData = DataManager.instance.playerData;
        const customization = playerData.houseCustomization;

        if (!customization.rooms.has(roomId)) {
            console.warn(`[HouseCustomizationSystem] 部屋が存在しません: ${roomId}`);
            return false;
        }

        const room = customization.rooms.get(roomId);
        const furniture = room.furniture.find((f: any) => f.id === furnitureInstanceId);

        if (!furniture) {
            console.warn(`[HouseCustomizationSystem] 家具が見つかりません: ${furnitureInstanceId}`);
            return false;
        }

        furniture.position = { x: newX, y: newY };

        EventManager.instance.emit('furniture_moved', {
            roomId,
            furnitureInstanceId,
            newPosition: { x: newX, y: newY },
        });

        console.log(`[HouseCustomizationSystem] 家具を移動: ${furnitureInstanceId} to (${newX}, ${newY})`);
        return true;
    }

    /**
     * 家具を回転
     */
    public rotateFurniture(roomId: string, furnitureInstanceId: string, newRotation: number): boolean {
        const playerData = DataManager.instance.playerData;
        const customization = playerData.houseCustomization;

        if (!customization.rooms.has(roomId)) {
            console.warn(`[HouseCustomizationSystem] 部屋が存在しません: ${roomId}`);
            return false;
        }

        const room = customization.rooms.get(roomId);
        const furniture = room.furniture.find((f: any) => f.id === furnitureInstanceId);

        if (!furniture) {
            console.warn(`[HouseCustomizationSystem] 家具が見つかりません: ${furnitureInstanceId}`);
            return false;
        }

        furniture.rotation = newRotation;

        EventManager.instance.emit('furniture_rotated', {
            roomId,
            furnitureInstanceId,
            newRotation,
        });

        console.log(`[HouseCustomizationSystem] 家具を回転: ${furnitureInstanceId} to ${newRotation}°`);
        return true;
    }

    /**
     * 家具を削除（インベントリに戻す）
     */
    public removeFurniture(roomId: string, furnitureInstanceId: string): boolean {
        const playerData = DataManager.instance.playerData;
        const customization = playerData.houseCustomization;

        if (!customization.rooms.has(roomId)) {
            console.warn(`[HouseCustomizationSystem] 部屋が存在しません: ${roomId}`);
            return false;
        }

        const room = customization.rooms.get(roomId);
        const furnitureIndex = room.furniture.findIndex((f: any) => f.id === furnitureInstanceId);

        if (furnitureIndex === -1) {
            console.warn(`[HouseCustomizationSystem] 家具が見つかりません: ${furnitureInstanceId}`);
            return false;
        }

        const furniture = room.furniture[furnitureIndex];
        room.furniture.splice(furnitureIndex, 1);

        // インベントリに戻す
        const inventory = playerData.inventory;
        const currentCount = inventory.get(furniture.furnitureId) || 0;
        inventory.set(furniture.furnitureId, currentCount + 1);

        EventManager.instance.emit('furniture_removed', {
            roomId,
            furnitureInstanceId,
            furnitureId: furniture.furnitureId,
        });

        console.log(`[HouseCustomizationSystem] 家具を削除: ${furnitureInstanceId}`);
        return true;
    }

    /**
     * 壁紙をアンロック
     */
    public unlockWallpaper(wallpaperId: string): boolean {
        const playerData = DataManager.instance.playerData;
        const customization = playerData.houseCustomization;

        if (customization.unlockedWallpapers.includes(wallpaperId)) {
            console.warn(`[HouseCustomizationSystem] すでにアンロック済み: ${wallpaperId}`);
            return false;
        }

        customization.unlockedWallpapers.push(wallpaperId);
        EventManager.instance.emit('wallpaper_unlocked', { wallpaperId });
        console.log(`[HouseCustomizationSystem] 壁紙をアンロック: ${wallpaperId}`);
        return true;
    }

    /**
     * 床をアンロック
     */
    public unlockFlooring(flooringId: string): boolean {
        const playerData = DataManager.instance.playerData;
        const customization = playerData.houseCustomization;

        if (customization.unlockedFloorings.includes(flooringId)) {
            console.warn(`[HouseCustomizationSystem] すでにアンロック済み: ${flooringId}`);
            return false;
        }

        customization.unlockedFloorings.push(flooringId);
        EventManager.instance.emit('flooring_unlocked', { flooringId });
        console.log(`[HouseCustomizationSystem] 床をアンロック: ${flooringId}`);
        return true;
    }

    /**
     * 家具をアンロック
     */
    public unlockFurniture(furnitureId: string): boolean {
        const playerData = DataManager.instance.playerData;
        const customization = playerData.houseCustomization;

        if (customization.unlockedFurniture.includes(furnitureId)) {
            console.warn(`[HouseCustomizationSystem] すでにアンロック済み: ${furnitureId}`);
            return false;
        }

        customization.unlockedFurniture.push(furnitureId);
        EventManager.instance.emit('furniture_unlocked', { furnitureId });
        console.log(`[HouseCustomizationSystem] 家具をアンロック: ${furnitureId}`);
        return true;
    }

    /**
     * 家のサイズを取得
     */
    public getHouseSize(): number {
        const playerData = DataManager.instance.playerData;
        return playerData.houseCustomization.houseSize;
    }

    /**
     * 部屋のデータを取得
     */
    public getRoom(roomId: string): any | null {
        const playerData = DataManager.instance.playerData;
        const room = playerData.houseCustomization.rooms.get(roomId);
        return room ? { ...room } : null;
    }

    /**
     * 家アップグレードイベントハンドラ
     */
    private onHouseUpgraded(data: any): void {
        console.log(`[HouseCustomizationSystem] 家アップグレードイベント: ${data.newSize}部屋`);
    }

    /**
     * 家具配置イベントハンドラ
     */
    private onFurniturePlaced(data: any): void {
        console.log(`[HouseCustomizationSystem] 家具配置イベント: ${data.furnitureId}`);
    }

    /**
     * セーブデータを保存
     */
    public saveToPlayerData(): void {
        // PlayerDataに自動保存されるため、特別な処理は不要
        console.log('[HouseCustomizationSystem] カスタマイズデータを保存しました');
    }

    /**
     * 破棄
     */
    public destroy(): void {
        EventManager.instance.off('house_upgraded', this.onHouseUpgraded, this);
        EventManager.instance.off('furniture_placed', this.onFurniturePlaced, this);

        console.log('[HouseCustomizationSystem] 破棄しました');
    }
}
