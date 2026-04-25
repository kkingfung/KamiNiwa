import { _decorator, sys } from 'cc';
import { DataManager } from './DataManager';
import { EventManager, GameEvents } from './EventManager';
import { PlayerData } from '../models/PlayerData';

const { ccclass } = _decorator;

/**
 * セーブスロット情報
 */
export interface SaveSlotInfo {
    slotId: number;
    exists: boolean;
    saveDate?: string;
    playTime?: number;
    playerName?: string;
    playerLevel?: number;
}

/**
 * ゲームセーブデータ構造
 */
export interface GameSaveData {
    // メタデータ
    version: string;
    saveDate: string;  // ISO timestamp
    playTime: number;  // 総プレイ時間（秒）
    slotId: number;

    // プレイヤーデータ（PlayerDataのJSON化）
    playerData: any;
}

/**
 * セーブ/ロードマネージャー
 * 複数セーブスロット、自動セーブ、セーブデータ管理を提供
 */
@ccclass('SaveManager')
export class SaveManager {
    private static _instance: SaveManager = null;

    // セーブ設定
    private readonly SAVE_VERSION = '1.0.0';
    private readonly MAX_SAVE_SLOTS = 3;
    private readonly SAVE_KEY_PREFIX = 'kusunoki_garden_slot_';
    private readonly AUTO_SAVE_SLOT = 0;  // スロット0は自動セーブ専用

    // 現在のセーブスロット
    private _currentSlot: number = 0;

    // プレイ時間トラッキング
    private _totalPlayTime: number = 0;
    private _sessionStartTime: number = 0;

    // オートセーブ設定
    private _autoSaveEnabled: boolean = true;
    private _autoSaveInterval: number = 300;  // 5分ごと
    private _timeSinceLastAutoSave: number = 0;

    public static get instance(): SaveManager {
        if (!this._instance) {
            this._instance = new SaveManager();
        }
        return this._instance;
    }

    private constructor() {
        this._sessionStartTime = Date.now();
    }

    /**
     * 初期化
     */
    public initialize(): void {
        console.log('[SaveManager] Initializing...');

        // 最後に使用したスロットをロード
        const lastSlot = this.getLastUsedSlot();
        if (lastSlot !== -1) {
            this._currentSlot = lastSlot;
        }

        console.log(`[SaveManager] Current slot: ${this._currentSlot}`);
    }

    /**
     * 現在のスロットにゲームをセーブ
     */
    public saveGame(slotId?: number): boolean {
        // 入力検証
        if (slotId !== undefined && (typeof slotId !== 'number' || isNaN(slotId))) {
            console.error(`[SaveManager] Invalid slot ID type: ${typeof slotId}`);
            return false;
        }

        const targetSlot = slotId !== undefined ? slotId : this._currentSlot;

        if (targetSlot < 0 || targetSlot >= this.MAX_SAVE_SLOTS) {
            console.error(`[SaveManager] Slot ID out of range: ${targetSlot} (max: ${this.MAX_SAVE_SLOTS - 1})`);
            return false;
        }

        try {
            // DataManagerの存在確認
            if (!DataManager.instance || !DataManager.instance.playerData) {
                console.error('[SaveManager] DataManager or PlayerData not available');
                return false;
            }

            // プレイ時間を更新
            this.updatePlayTime();

            // セーブデータを作成
            const saveData: GameSaveData = {
                version: this.SAVE_VERSION,
                saveDate: new Date().toISOString(),
                playTime: this._totalPlayTime,
                slotId: targetSlot,
                playerData: DataManager.instance.playerData.toJSON(),
            };

            // LocalStorageに保存
            const key = this.getSaveKey(targetSlot);
            const json = JSON.stringify(saveData);

            // LocalStorage容量チェック（簡易版）
            if (json.length > 5000000) {  // 5MB制限
                console.error('[SaveManager] Save data too large');
                return false;
            }

            sys.localStorage.setItem(key, json);

            // 保存が成功したか確認
            const saved = sys.localStorage.getItem(key);
            if (!saved || saved !== json) {
                console.error('[SaveManager] Failed to verify saved data');
                return false;
            }

            // 最後に使用したスロットを記録
            this.setLastUsedSlot(targetSlot);

            console.log(`[SaveManager] Game saved to slot ${targetSlot} (${(json.length / 1024).toFixed(2)} KB)`);
            EventManager.instance.emit(GameEvents.GAME_SAVED);

            return true;
        } catch (error) {
            console.error(`[SaveManager] Failed to save game:`, error);
            return false;
        }
    }

    /**
     * 指定スロットからゲームをロード
     */
    public loadGame(slotId: number): boolean {
        // 入力検証
        if (typeof slotId !== 'number' || isNaN(slotId)) {
            console.error(`[SaveManager] Invalid slot ID type: ${typeof slotId}`);
            return false;
        }

        if (slotId < 0 || slotId >= this.MAX_SAVE_SLOTS) {
            console.error(`[SaveManager] Slot ID out of range: ${slotId} (max: ${this.MAX_SAVE_SLOTS - 1})`);
            return false;
        }

        const key = this.getSaveKey(slotId);
        const saveDataStr = sys.localStorage.getItem(key);

        if (!saveDataStr) {
            console.warn(`[SaveManager] No save data found in slot ${slotId}`);
            return false;
        }

        // 空データチェック
        if (saveDataStr.trim().length === 0) {
            console.error(`[SaveManager] Save data is empty in slot ${slotId}`);
            return false;
        }

        try {
            const saveData: GameSaveData = JSON.parse(saveDataStr);

            // 必須フィールドチェック
            if (!saveData || !saveData.playerData) {
                console.error(`[SaveManager] Invalid save data structure in slot ${slotId}`);
                return false;
            }

            // スロットIDの一致確認
            if (saveData.slotId !== undefined && saveData.slotId !== slotId) {
                console.warn(`[SaveManager] Slot ID mismatch: expected ${slotId}, got ${saveData.slotId}`);
            }

            // バージョンチェック
            if (!this.isCompatibleVersion(saveData.version)) {
                console.warn(`[SaveManager] Save data version mismatch: ${saveData.version} vs ${this.SAVE_VERSION}`);
                // TODO: マイグレーション処理
            }

            // DataManagerの存在確認
            if (!DataManager.instance) {
                console.error('[SaveManager] DataManager not available');
                return false;
            }

            // プレイヤーデータを復元
            const playerData = PlayerData.fromJSON(saveData.playerData);
            if (!playerData) {
                console.error('[SaveManager] Failed to create PlayerData from save');
                return false;
            }

            (DataManager.instance as any)._playerData = playerData;

            // プレイ時間を復元
            this._totalPlayTime = typeof saveData.playTime === 'number' ? saveData.playTime : 0;

            // 現在のスロットを更新
            this._currentSlot = slotId;
            this.setLastUsedSlot(slotId);

            console.log(`[SaveManager] Game loaded from slot ${slotId} (Play time: ${this.getFormattedPlayTime()})`);
            EventManager.instance.emit(GameEvents.GAME_LOADED);

            return true;
        } catch (error) {
            console.error(`[SaveManager] Failed to load game from slot ${slotId}:`, error);
            return false;
        }
    }

    /**
     * 自動セーブを実行
     */
    public autoSave(): boolean {
        if (!this._autoSaveEnabled) {
            return false;
        }

        console.log('[SaveManager] Performing auto-save...');
        return this.saveGame(this.AUTO_SAVE_SLOT);
    }

    /**
     * 自動セーブの更新処理（GameManagerのupdateから呼ばれる）
     */
    public update(dt: number): void {
        if (!this._autoSaveEnabled) {
            return;
        }

        this._timeSinceLastAutoSave += dt;

        if (this._timeSinceLastAutoSave >= this._autoSaveInterval) {
            this.autoSave();
            this._timeSinceLastAutoSave = 0;
        }
    }

    /**
     * すべてのセーブスロット情報を取得
     */
    public getAllSaveSlots(): SaveSlotInfo[] {
        const slots: SaveSlotInfo[] = [];

        for (let i = 0; i < this.MAX_SAVE_SLOTS; i++) {
            slots.push(this.getSaveSlotInfo(i));
        }

        return slots;
    }

    /**
     * 指定スロットの情報を取得
     */
    public getSaveSlotInfo(slotId: number): SaveSlotInfo {
        const key = this.getSaveKey(slotId);
        const saveDataStr = sys.localStorage.getItem(key);

        if (!saveDataStr) {
            return {
                slotId,
                exists: false,
            };
        }

        try {
            const saveData: GameSaveData = JSON.parse(saveDataStr);
            const playerData = saveData.playerData;

            return {
                slotId,
                exists: true,
                saveDate: saveData.saveDate,
                playTime: saveData.playTime,
                playerName: playerData?.name || 'Unknown',
                playerLevel: playerData?.level || 1,
            };
        } catch (error) {
            console.error(`[SaveManager] Failed to read slot ${slotId} info:`, error);
            return {
                slotId,
                exists: false,
            };
        }
    }

    /**
     * 指定スロットのセーブデータを削除
     */
    public deleteSaveSlot(slotId: number): boolean {
        // 入力検証
        if (typeof slotId !== 'number' || isNaN(slotId)) {
            console.error(`[SaveManager] Invalid slot ID type: ${typeof slotId}`);
            return false;
        }

        if (slotId < 0 || slotId >= this.MAX_SAVE_SLOTS) {
            console.error(`[SaveManager] Slot ID out of range: ${slotId} (max: ${this.MAX_SAVE_SLOTS - 1})`);
            return false;
        }

        try {
            const key = this.getSaveKey(slotId);

            // 削除前に存在確認
            const exists = sys.localStorage.getItem(key) !== null;

            // 削除実行
            sys.localStorage.removeItem(key);

            // 削除が成功したか確認
            const stillExists = sys.localStorage.getItem(key) !== null;
            if (stillExists) {
                console.error(`[SaveManager] Failed to delete slot ${slotId}`);
                return false;
            }

            if (exists) {
                console.log(`[SaveManager] Deleted save slot ${slotId}`);
            } else {
                console.log(`[SaveManager] Slot ${slotId} was already empty`);
            }

            return true;
        } catch (error) {
            console.error(`[SaveManager] Failed to delete slot ${slotId}:`, error);
            return false;
        }
    }

    /**
     * セーブデータが存在するかチェック
     */
    public hasSaveData(slotId: number): boolean {
        const key = this.getSaveKey(slotId);
        return sys.localStorage.getItem(key) !== null;
    }

    /**
     * 任意のセーブデータが存在するかチェック
     */
    public hasAnySaveData(): boolean {
        for (let i = 0; i < this.MAX_SAVE_SLOTS; i++) {
            if (this.hasSaveData(i)) {
                return true;
            }
        }
        return false;
    }

    /**
     * プレイ時間を更新
     */
    private updatePlayTime(): void {
        const now = Date.now();
        const sessionTime = Math.floor((now - this._sessionStartTime) / 1000);
        this._totalPlayTime += sessionTime;
        this._sessionStartTime = now;
    }

    /**
     * 総プレイ時間を取得（秒）
     */
    public getTotalPlayTime(): number {
        this.updatePlayTime();
        return this._totalPlayTime;
    }

    /**
     * フォーマットされたプレイ時間を取得
     */
    public getFormattedPlayTime(): string {
        const totalSeconds = this.getTotalPlayTime();
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    /**
     * セーブキーを取得
     */
    private getSaveKey(slotId: number): string {
        return `${this.SAVE_KEY_PREFIX}${slotId}`;
    }

    /**
     * バージョン互換性チェック
     */
    private isCompatibleVersion(version: string): boolean {
        // 現在は単純比較のみ
        // TODO: セマンティックバージョニングでのチェック
        return version === this.SAVE_VERSION;
    }

    /**
     * 最後に使用したスロットを取得
     */
    private getLastUsedSlot(): number {
        const slotStr = sys.localStorage.getItem('kusunoki_garden_last_slot');
        if (slotStr) {
            const slot = parseInt(slotStr, 10);
            if (!isNaN(slot) && slot >= 0 && slot < this.MAX_SAVE_SLOTS) {
                return slot;
            }
        }
        return -1;
    }

    /**
     * 最後に使用したスロットを設定
     */
    private setLastUsedSlot(slotId: number): void {
        sys.localStorage.setItem('kusunoki_garden_last_slot', slotId.toString());
    }

    /**
     * 自動セーブを有効化/無効化
     */
    public setAutoSaveEnabled(enabled: boolean): void {
        this._autoSaveEnabled = enabled;
        console.log(`[SaveManager] Auto-save ${enabled ? 'enabled' : 'disabled'}`);
    }

    /**
     * 自動セーブ間隔を設定（秒）
     */
    public setAutoSaveInterval(seconds: number): void {
        if (seconds <= 0) {
            console.error('[SaveManager] Auto-save interval must be > 0');
            return;
        }

        this._autoSaveInterval = seconds;
        console.log(`[SaveManager] Auto-save interval set to ${seconds}s`);
    }

    /**
     * 現在のセーブスロットを取得
     */
    public getCurrentSlot(): number {
        return this._currentSlot;
    }

    /**
     * 現在のセーブスロットを設定
     */
    public setCurrentSlot(slotId: number): void {
        if (slotId < 0 || slotId >= this.MAX_SAVE_SLOTS) {
            console.error(`[SaveManager] Invalid slot ID: ${slotId}`);
            return;
        }

        this._currentSlot = slotId;
        this.setLastUsedSlot(slotId);
    }

    /**
     * すべてのセーブデータをエクスポート（デバッグ用）
     */
    public exportAllSaves(): string {
        const exports: any = {
            version: this.SAVE_VERSION,
            exportDate: new Date().toISOString(),
            slots: [],
        };

        for (let i = 0; i < this.MAX_SAVE_SLOTS; i++) {
            const key = this.getSaveKey(i);
            const data = sys.localStorage.getItem(key);
            if (data) {
                exports.slots.push({
                    slotId: i,
                    data: JSON.parse(data),
                });
            }
        }

        return JSON.stringify(exports, null, 2);
    }

    /**
     * セーブデータをインポート（デバッグ用）
     */
    public importSaves(jsonStr: string): boolean {
        try {
            const imports = JSON.parse(jsonStr);

            if (!imports.slots || !Array.isArray(imports.slots)) {
                console.error('[SaveManager] Invalid import format');
                return false;
            }

            for (const slot of imports.slots) {
                if (slot.slotId >= 0 && slot.slotId < this.MAX_SAVE_SLOTS) {
                    const key = this.getSaveKey(slot.slotId);
                    sys.localStorage.setItem(key, JSON.stringify(slot.data));
                }
            }

            console.log(`[SaveManager] Imported ${imports.slots.length} saves`);
            return true;
        } catch (error) {
            console.error('[SaveManager] Failed to import saves:', error);
            return false;
        }
    }
}
