import { _decorator, Component, director } from 'cc';
import { DataManager } from './DataManager';
import { EventManager, GameEvents } from './EventManager';
import { TimeManager } from './TimeManager';
import { SaveManager } from './SaveManager';
import { PurificationSystem } from '../systems/PurificationSystem';
import { GodCollectionSystem } from '../systems/GodCollectionSystem';
import { OfferingSystem } from '../systems/OfferingSystem';
import { GardenSystem } from '../systems/GardenSystem';
import { FishingSystem } from '../systems/FishingSystem';
import { BugCatchingSystem } from '../systems/BugCatchingSystem';
import { DialogueSystem } from '../systems/DialogueSystem';
import { QuestSystem } from '../systems/QuestSystem';
import { MuseumSystem } from '../systems/MuseumSystem';
import { ShopSystem } from '../systems/ShopSystem';
import { DecorationSystem } from '../systems/DecorationSystem';
import { TutorialSystem } from '../systems/TutorialSystem';
import { ToolUpgradeSystem } from '../systems/ToolUpgradeSystem';
import { SeasonalEventSystem } from '../systems/SeasonalEventSystem';
import { ForagingSystem } from '../systems/ForagingSystem';
import { PlayerCustomizationSystem } from '../systems/PlayerCustomizationSystem';
import { HouseCustomizationSystem } from '../systems/HouseCustomizationSystem';
import { AchievementSystem } from '../systems/AchievementSystem';
const { ccclass } = _decorator;

/**
 * ゲーム状態
 */
export enum GameState {
    LOADING = 'loading',
    MAIN_MENU = 'main_menu',
    PLAYING = 'playing',
    PAUSED = 'paused',
}

/**
 * ゲームマネージャー
 * ゲームのメインループと状態管理を担当
 */
@ccclass('GameManager')
export class GameManager extends Component {
    private static _instance: GameManager = null;

    // ゲーム状態
    private _gameState: GameState = GameState.LOADING;

    // コアシステム
    private _timeManager: TimeManager = null;
    private _saveManager: SaveManager = null;

    // ゲームシステム
    private _purificationSystem: PurificationSystem = null;
    private _godCollectionSystem: GodCollectionSystem = null;
    private _offeringSystem: OfferingSystem = null;
    private _gardenSystem: GardenSystem = null;
    private _fishingSystem: FishingSystem = null;
    private _bugCatchingSystem: BugCatchingSystem = null;
    private _dialogueSystem: DialogueSystem = null;
    private _questSystem: QuestSystem = null;
    private _museumSystem: MuseumSystem = null;
    private _shopSystem: ShopSystem = null;
    private _decorationSystem: DecorationSystem = null;
    private _tutorialSystem: TutorialSystem = null;
    private _toolUpgradeSystem: ToolUpgradeSystem = null;
    private _seasonalEventSystem: SeasonalEventSystem = null;
    private _foragingSystem: ForagingSystem = null;
    private _playerCustomizationSystem: PlayerCustomizationSystem = null;
    private _houseCustomizationSystem: HouseCustomizationSystem = null;
    private _achievementSystem: AchievementSystem = null;

    // アップデート管理
    private _lastUpdateTime: number = 0;
    private _deltaTime: number = 0;

    // オートセーブ
    private _autoSaveInterval: number = 60;  // 60秒ごと
    private _timeSinceLastSave: number = 0;

    public static get instance(): GameManager {
        return this._instance;
    }

    /**
     * システムのゲッター
     */
    public get timeManager(): TimeManager {
        return this._timeManager;
    }

    public get saveManager(): SaveManager {
        return this._saveManager;
    }

    public get purificationSystem(): PurificationSystem {
        return this._purificationSystem;
    }

    public get godCollectionSystem(): GodCollectionSystem {
        return this._godCollectionSystem;
    }

    public get offeringSystem(): OfferingSystem {
        return this._offeringSystem;
    }

    public get gardenSystem(): GardenSystem {
        return this._gardenSystem;
    }

    public get fishingSystem(): FishingSystem {
        return this._fishingSystem;
    }

    public get bugCatchingSystem(): BugCatchingSystem {
        return this._bugCatchingSystem;
    }

    public get dialogueSystem(): DialogueSystem {
        return this._dialogueSystem;
    }

    public get questSystem(): QuestSystem {
        return this._questSystem;
    }

    public get museumSystem(): MuseumSystem {
        return this._museumSystem;
    }

    public get shopSystem(): ShopSystem {
        return this._shopSystem;
    }

    public get decorationSystem(): DecorationSystem {
        return this._decorationSystem;
    }

    public get tutorialSystem(): TutorialSystem {
        return this._tutorialSystem;
    }

    public get toolUpgradeSystem(): ToolUpgradeSystem {
        return this._toolUpgradeSystem;
    }

    public get seasonalEventSystem(): SeasonalEventSystem {
        return this._seasonalEventSystem;
    }

    public get foragingSystem(): ForagingSystem {
        return this._foragingSystem;
    }

    public get playerCustomizationSystem(): PlayerCustomizationSystem {
        return this._playerCustomizationSystem;
    }

    public get houseCustomizationSystem(): HouseCustomizationSystem {
        return this._houseCustomizationSystem;
    }

    public get achievementSystem(): AchievementSystem {
        return this._achievementSystem;
    }

    public get gameState(): GameState {
        return this._gameState;
    }

    /**
     * 初期化
     */
    async onLoad() {
        if (GameManager._instance) {
            console.warn('[GameManager] Instance already exists. Destroying duplicate.');
            this.node.destroy();
            return;
        }

        GameManager._instance = this;
        director.addPersistRootNode(this.node);

        console.log('[GameManager] Initializing...');

        // DataManagerを初期化
        await DataManager.instance.initialize();

        // ゲームシステムを初期化
        this.initializeSystems();

        // イベント登録
        this.registerEvents();

        // ゲーム状態を更新
        this._gameState = GameState.PLAYING;

        console.log('[GameManager] Initialization complete.');
    }

    /**
     * ゲームシステムを初期化
     */
    private initializeSystems(): void {
        console.log('[GameManager] Initializing game systems...');

        try {
            // コアシステムを作成・初期化
            this._timeManager = TimeManager.instance;
            if (this._timeManager) {
                this._timeManager.initialize();
                console.log('[GameManager] TimeManager initialized');
            } else {
                console.error('[GameManager] Failed to get TimeManager instance');
            }

            this._saveManager = SaveManager.instance;
            if (this._saveManager) {
                this._saveManager.initialize();
                console.log('[GameManager] SaveManager initialized');
            } else {
                console.error('[GameManager] Failed to get SaveManager instance');
            }

            // ゲームシステムを作成
            this._purificationSystem = new PurificationSystem();
            this._godCollectionSystem = new GodCollectionSystem();
            this._offeringSystem = new OfferingSystem();
            this._gardenSystem = new GardenSystem();
            this._fishingSystem = new FishingSystem();
            this._bugCatchingSystem = new BugCatchingSystem();
            this._dialogueSystem = new DialogueSystem();
            this._questSystem = new QuestSystem();
            this._museumSystem = new MuseumSystem();
            this._shopSystem = new ShopSystem();
            this._decorationSystem = new DecorationSystem();
            this._tutorialSystem = new TutorialSystem();
            this._toolUpgradeSystem = new ToolUpgradeSystem();
            this._seasonalEventSystem = new SeasonalEventSystem();
            this._foragingSystem = new ForagingSystem();
            this._playerCustomizationSystem = new PlayerCustomizationSystem();
            this._houseCustomizationSystem = new HouseCustomizationSystem();
            this._achievementSystem = new AchievementSystem();

            // 各システムを初期化
            this._purificationSystem?.initialize();
            this._godCollectionSystem?.initialize();
            this._offeringSystem?.initialize();
            this._gardenSystem?.initialize();
            this._fishingSystem?.initialize();
            this._bugCatchingSystem?.initialize();
            this._dialogueSystem?.initialize();
            this._questSystem?.initialize();
            this._museumSystem?.initialize();
            this._shopSystem?.initialize();
            this._decorationSystem?.initialize();
            this._tutorialSystem?.initialize();
            this._toolUpgradeSystem?.initialize();
            this._seasonalEventSystem?.initialize();
            this._foragingSystem?.initialize();
            this._playerCustomizationSystem?.initialize();
            this._houseCustomizationSystem?.initialize();
            this._achievementSystem?.initialize();

            console.log('[GameManager] Game systems initialized.');
        } catch (error) {
            console.error('[GameManager] Error initializing game systems:', error);
            throw error;
        }
    }

    /**
     * イベント登録
     */
    private registerEvents(): void {
        // レベルアップイベント
        EventManager.instance.on(GameEvents.PLAYER_LEVEL_UP, this.onPlayerLevelUp, this);

        // セーブ/ロードイベント
        EventManager.instance.on(GameEvents.GAME_SAVED, this.onGameSaved, this);
        EventManager.instance.on(GameEvents.GAME_LOADED, this.onGameLoaded, this);
    }

    /**
     * メインアップデートループ
     */
    update(dt: number): void {
        if (this._gameState !== GameState.PLAYING) {
            return;
        }

        this._deltaTime = dt;
        this._lastUpdateTime = Date.now();

        // コアシステムを更新
        this._timeManager?.update(dt);
        this._saveManager?.update(dt);

        // ゲームシステムを更新
        this._purificationSystem?.update(dt);
        this._godCollectionSystem?.update(dt);
        this._offeringSystem?.update(dt);
        this._gardenSystem?.update(dt);
        this._fishingSystem?.update(dt);
        this._bugCatchingSystem?.update(dt);
        this._questSystem?.update(dt);
        this._shopSystem?.update(dt);
        this._toolUpgradeSystem?.update(dt);
        this._seasonalEventSystem?.update(dt);
        this._foragingSystem?.update(dt);
        this._playerCustomizationSystem?.update(dt);
        this._houseCustomizationSystem?.update(dt);
        this._achievementSystem?.update(dt);

        // レガシーオートセーブチェック（SaveManagerが無効の場合）
        if (!this._saveManager?.getCurrentSlot) {
            this._timeSinceLastSave += dt;
            if (this._timeSinceLastSave >= this._autoSaveInterval) {
                this.saveGame();
                this._timeSinceLastSave = 0;
            }
        }
    }

    /**
     * ゲームをセーブ
     */
    public saveGame(slotId?: number): void {
        console.log('[GameManager] Saving game...');

        // 各システムのデータをPlayerDataに保存
        if (this._purificationSystem) {
            this._purificationSystem.saveToPlayerData();
        }

        if (this._godCollectionSystem) {
            this._godCollectionSystem.saveToPlayerData();
        }

        if (this._offeringSystem) {
            this._offeringSystem.saveToPlayerData();
        }

        if (this._gardenSystem) {
            this._gardenSystem.saveToPlayerData();
        }

        if (this._fishingSystem) {
            this._fishingSystem.saveToPlayerData();
        }

        if (this._bugCatchingSystem) {
            this._bugCatchingSystem.saveToPlayerData();
        }

        if (this._museumSystem) {
            this._museumSystem.saveToPlayerData();
        }

        if (this._questSystem) {
            this._questSystem.saveToPlayerData();
        }

        if (this._decorationSystem) {
            this._decorationSystem.saveToPlayerData();
        }

        if (this._dialogueSystem) {
            this._dialogueSystem.saveToPlayerData();
        }

        if (this._shopSystem) {
            this._shopSystem.saveToPlayerData();
        }

        if (this._tutorialSystem) {
            this._tutorialSystem.saveToPlayerData();
        }

        if (this._toolUpgradeSystem) {
            this._toolUpgradeSystem.saveToPlayerData();
        }

        if (this._seasonalEventSystem) {
            this._seasonalEventSystem.saveToPlayerData();
        }

        if (this._foragingSystem) {
            this._foragingSystem.saveToPlayerData();
        }

        if (this._playerCustomizationSystem) {
            this._playerCustomizationSystem.saveToPlayerData();
        }

        if (this._houseCustomizationSystem) {
            this._houseCustomizationSystem.saveToPlayerData();
        }

        if (this._achievementSystem) {
            // AchievementSystemはPlayerDataに自動保存されるため、特別な処理は不要
            console.log('[GameManager] AchievementSystem data automatically saved');
        }

        // SaveManagerを使用してセーブ（スロット管理付き）
        if (this._saveManager) {
            this._saveManager.saveGame(slotId);
        } else {
            // フォールバック: 古いDataManager方式
            DataManager.instance.savePlayerData();
        }
    }

    /**
     * ゲームをロード
     */
    public loadGame(slotId?: number): void {
        console.log('[GameManager] Loading game...');

        // SaveManagerを使用してロード（スロット管理付き）
        if (this._saveManager) {
            const slot = slotId !== undefined ? slotId : this._saveManager.getCurrentSlot();
            this._saveManager.loadGame(slot);
        } else {
            // フォールバック: 古いDataManager方式
            DataManager.instance.loadPlayerData();
        }

        // システムを再初期化
        this._timeManager.initialize();
        this._purificationSystem.initialize();
        this._godCollectionSystem.initialize();
        this._offeringSystem.initialize();
        this._gardenSystem.initialize();
        this._fishingSystem.initialize();
        this._bugCatchingSystem.initialize();
        this._dialogueSystem.initialize();
        this._questSystem.initialize();
        this._museumSystem.initialize();
        this._shopSystem.initialize();
        this._decorationSystem.initialize();
        this._tutorialSystem.initialize();
        this._toolUpgradeSystem.initialize();
        this._seasonalEventSystem.initialize();
        this._foragingSystem.initialize();
        this._playerCustomizationSystem.initialize();
        this._houseCustomizationSystem.initialize();
        this._achievementSystem.initialize();
    }

    /**
     * ゲームをポーズ
     */
    public pauseGame(): void {
        if (this._gameState === GameState.PLAYING) {
            this._gameState = GameState.PAUSED;
            console.log('[GameManager] Game paused.');
        }
    }

    /**
     * ゲームを再開
     */
    public resumeGame(): void {
        if (this._gameState === GameState.PAUSED) {
            this._gameState = GameState.PLAYING;
            console.log('[GameManager] Game resumed.');
        }
    }

    /**
     * ゲームをリセット
     */
    public resetGame(): void {
        console.log('[GameManager] Resetting game...');

        // セーブデータをクリア
        DataManager.instance.clearSaveData();

        // システムを再初期化
        this.initializeSystems();

        console.log('[GameManager] Game reset complete.');
    }

    /**
     * プレイヤーレベルアップイベントハンドラ
     */
    private onPlayerLevelUp(newLevel: number): void {
        console.log(`[GameManager] Player leveled up to ${newLevel}!`);
        // レベルアップ報酬などを付与
        DataManager.instance.playerData.purificationPoints += newLevel * 50;
        DataManager.instance.playerData.divineEssence += newLevel * 5;
    }

    /**
     * ゲームセーブイベントハンドラ
     */
    private onGameSaved(): void {
        console.log('[GameManager] Game saved successfully.');
    }

    /**
     * ゲームロードイベントハンドラ
     */
    private onGameLoaded(): void {
        console.log('[GameManager] Game loaded successfully.');
    }

    /**
     * クリーンアップ
     */
    onDestroy(): void {
        // イベントリスナーを解除
        EventManager.instance.off(GameEvents.PLAYER_LEVEL_UP, this.onPlayerLevelUp);
        EventManager.instance.off(GameEvents.GAME_SAVED, this.onGameSaved);
        EventManager.instance.off(GameEvents.GAME_LOADED, this.onGameLoaded);

        // システムをクリーンアップ
        this._purificationSystem?.dispose();
        this._godCollectionSystem?.dispose();
        this._offeringSystem?.dispose();
        this._gardenSystem?.dispose();
        this._fishingSystem?.dispose();
        this._bugCatchingSystem?.dispose();
        this._dialogueSystem?.dispose();
        this._questSystem?.dispose();
        this._museumSystem?.dispose();
        this._shopSystem?.dispose();
        this._decorationSystem?.dispose();
        this._tutorialSystem?.dispose();
        this._toolUpgradeSystem?.dispose();
        this._seasonalEventSystem?.dispose();
        this._foragingSystem?.dispose();
        this._playerCustomizationSystem?.destroy();
        this._houseCustomizationSystem?.destroy();
        this._achievementSystem?.destroy();

        if (GameManager._instance === this) {
            GameManager._instance = null;
        }
    }
}
