import { _decorator } from 'cc';
import { EventManager } from '../core/EventManager';
import { DataManager } from '../core/DataManager';
const { ccclass } = _decorator;

/**
 * プレイヤーカスタマイズシステム
 * キャラクターの外見、衣装、アクセサリーのカスタマイズを管理
 */
@ccclass('PlayerCustomizationSystem')
export class PlayerCustomizationSystem {
    /**
     * 初期化
     */
    public initialize(): void {
        console.log('[PlayerCustomizationSystem] 初期化しました');

        // プレイヤーデータから復元
        this.loadFromPlayerData();

        // イベントをリッスン
        this.registerEventListeners();
    }

    /**
     * イベントリスナーを登録
     */
    private registerEventListeners(): void {
        EventManager.instance.on('clothing_unlocked', this.onClothingUnlocked, this);
        EventManager.instance.on('customization_changed', this.onCustomizationChanged, this);
    }

    /**
     * プレイヤーデータから読み込み
     */
    private loadFromPlayerData(): void {
        const playerData = DataManager.instance.playerData;

        if (!playerData.playerCustomization) {
            // デフォルトカスタマイズを設定
            playerData.playerCustomization = {
                // 外見
                gender: 'male',  // 'male' | 'female'
                faceType: 0,
                skinTone: 0,
                hairStyle: 0,
                hairColor: '#000000',
                eyeColor: '#4A4A4A',

                // 衣装
                currentOutfit: {
                    top: 'default_shirt',
                    bottom: 'default_pants',
                    dress: null,  // ドレス着用時はトップ・ボトムを上書き
                    shoes: 'default_shoes',
                },

                // アクセサリー
                currentAccessories: {
                    hat: null,
                    glasses: null,
                    necklace: null,
                    bracelet: null,
                    ring: null,
                    backpack: null,
                },

                // アンロック済みアイテム
                unlockedClothing: [
                    'default_shirt',
                    'default_pants',
                    'default_shoes',
                ],
                unlockedAccessories: [],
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
     * 外見を変更
     */
    public changeAppearance(options: {
        gender?: string;
        faceType?: number;
        skinTone?: number;
        hairStyle?: number;
        hairColor?: string;
        eyeColor?: string;
    }): void {
        const playerData = DataManager.instance.playerData;
        const customization = playerData.playerCustomization;

        if (options.gender !== undefined) customization.gender = options.gender;
        if (options.faceType !== undefined) customization.faceType = options.faceType;
        if (options.skinTone !== undefined) customization.skinTone = options.skinTone;
        if (options.hairStyle !== undefined) customization.hairStyle = options.hairStyle;
        if (options.hairColor !== undefined) customization.hairColor = options.hairColor;
        if (options.eyeColor !== undefined) customization.eyeColor = options.eyeColor;

        EventManager.instance.emit('player_appearance_changed', { customization });
        console.log('[PlayerCustomizationSystem] 外見を変更しました');
    }

    /**
     * 衣装を変更
     */
    public equipOutfit(slot: string, itemId: string | null): boolean {
        const playerData = DataManager.instance.playerData;
        const customization = playerData.playerCustomization;

        // アイテムがアンロックされているか確認
        if (itemId && !customization.unlockedClothing.includes(itemId)) {
            console.warn(`[PlayerCustomizationSystem] 衣装がアンロックされていません: ${itemId}`);
            return false;
        }

        // 衣装を装備
        if (slot === 'top') customization.currentOutfit.top = itemId;
        else if (slot === 'bottom') customization.currentOutfit.bottom = itemId;
        else if (slot === 'dress') customization.currentOutfit.dress = itemId;
        else if (slot === 'shoes') customization.currentOutfit.shoes = itemId;
        else {
            console.warn(`[PlayerCustomizationSystem] 無効なスロット: ${slot}`);
            return false;
        }

        EventManager.instance.emit('player_outfit_changed', {
            slot,
            itemId,
            outfit: customization.currentOutfit,
        });

        console.log(`[PlayerCustomizationSystem] ${slot}を装備: ${itemId}`);
        return true;
    }

    /**
     * アクセサリーを装備
     */
    public equipAccessory(slot: string, itemId: string | null): boolean {
        const playerData = DataManager.instance.playerData;
        const customization = playerData.playerCustomization;

        // アイテムがアンロックされているか確認
        if (itemId && !customization.unlockedAccessories.includes(itemId)) {
            console.warn(`[PlayerCustomizationSystem] アクセサリーがアンロックされていません: ${itemId}`);
            return false;
        }

        // アクセサリーを装備
        const validSlots = ['hat', 'glasses', 'necklace', 'bracelet', 'ring', 'backpack'];
        if (!validSlots.includes(slot)) {
            console.warn(`[PlayerCustomizationSystem] 無効なスロット: ${slot}`);
            return false;
        }

        customization.currentAccessories[slot] = itemId;

        EventManager.instance.emit('player_accessory_changed', {
            slot,
            itemId,
            accessories: customization.currentAccessories,
        });

        console.log(`[PlayerCustomizationSystem] ${slot}を装備: ${itemId}`);
        return true;
    }

    /**
     * 衣装をアンロック
     */
    public unlockClothing(itemId: string): boolean {
        const playerData = DataManager.instance.playerData;
        const customization = playerData.playerCustomization;

        if (customization.unlockedClothing.includes(itemId)) {
            console.warn(`[PlayerCustomizationSystem] すでにアンロック済み: ${itemId}`);
            return false;
        }

        customization.unlockedClothing.push(itemId);

        EventManager.instance.emit('clothing_unlocked', { itemId });
        console.log(`[PlayerCustomizationSystem] 衣装をアンロック: ${itemId}`);
        return true;
    }

    /**
     * アクセサリーをアンロック
     */
    public unlockAccessory(itemId: string): boolean {
        const playerData = DataManager.instance.playerData;
        const customization = playerData.playerCustomization;

        if (customization.unlockedAccessories.includes(itemId)) {
            console.warn(`[PlayerCustomizationSystem] すでにアンロック済み: ${itemId}`);
            return false;
        }

        customization.unlockedAccessories.push(itemId);

        EventManager.instance.emit('accessory_unlocked', { itemId });
        console.log(`[PlayerCustomizationSystem] アクセサリーをアンロック: ${itemId}`);
        return true;
    }

    /**
     * 現在の外見データを取得
     */
    public getAppearance(): any {
        const playerData = DataManager.instance.playerData;
        return {
            gender: playerData.playerCustomization.gender,
            faceType: playerData.playerCustomization.faceType,
            skinTone: playerData.playerCustomization.skinTone,
            hairStyle: playerData.playerCustomization.hairStyle,
            hairColor: playerData.playerCustomization.hairColor,
            eyeColor: playerData.playerCustomization.eyeColor,
        };
    }

    /**
     * 現在の衣装データを取得
     */
    public getCurrentOutfit(): any {
        const playerData = DataManager.instance.playerData;
        return { ...playerData.playerCustomization.currentOutfit };
    }

    /**
     * 現在のアクセサリーデータを取得
     */
    public getCurrentAccessories(): any {
        const playerData = DataManager.instance.playerData;
        return { ...playerData.playerCustomization.currentAccessories };
    }

    /**
     * アンロック済み衣装リストを取得
     */
    public getUnlockedClothing(): string[] {
        const playerData = DataManager.instance.playerData;
        return [...playerData.playerCustomization.unlockedClothing];
    }

    /**
     * アンロック済みアクセサリーリストを取得
     */
    public getUnlockedAccessories(): string[] {
        const playerData = DataManager.instance.playerData;
        return [...playerData.playerCustomization.unlockedAccessories];
    }

    /**
     * 衣装アンロックイベントハンドラ
     */
    private onClothingUnlocked(data: any): void {
        console.log(`[PlayerCustomizationSystem] 衣装アンロックイベント: ${data.itemId}`);
    }

    /**
     * カスタマイズ変更イベントハンドラ
     */
    private onCustomizationChanged(data: any): void {
        console.log('[PlayerCustomizationSystem] カスタマイズ変更イベント');
    }

    /**
     * セーブデータを保存
     */
    public saveToPlayerData(): void {
        // PlayerDataに自動保存されるため、特別な処理は不要
        console.log('[PlayerCustomizationSystem] カスタマイズデータを保存しました');
    }

    /**
     * 破棄
     */
    public destroy(): void {
        EventManager.instance.off('clothing_unlocked', this.onClothingUnlocked, this);
        EventManager.instance.off('customization_changed', this.onCustomizationChanged, this);

        console.log('[PlayerCustomizationSystem] 破棄しました');
    }
}
