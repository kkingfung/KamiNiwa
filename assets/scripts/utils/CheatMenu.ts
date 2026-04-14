import { _decorator, Component, Node, Button } from 'cc';
import { GameManager } from '../core/GameManager';
import { DataManager } from '../core/DataManager';

const { ccclass, property } = _decorator;

/**
 * チートメニュー
 * 開発・テスト用のクイックアクションボタン集
 */
@ccclass('CheatMenu')
export class CheatMenu extends Component {

    @property(Node)
    public menuPanel: Node | null = null;

    @property(Button)
    public toggleButton: Button | null = null;

    // Resource Buttons
    @property(Button)
    public add100PPButton: Button | null = null;

    @property(Button)
    public add1000PPButton: Button | null = null;

    @property(Button)
    public add10DEButton: Button | null = null;

    @property(Button)
    public add500CoinsButton: Button | null = null;

    // Time Buttons
    @property(Button)
    public skip1HourButton: Button | null = null;

    @property(Button)
    public skip1DayButton: Button | null = null;

    @property(Button)
    public nextSeasonButton: Button | null = null;

    // God Buttons
    @property(Button)
    public spawnRandomGodButton: Button | null = null;

    @property(Button)
    public maxAllFriendshipButton: Button | null = null;

    // Garden Buttons
    @property(Button)
    public growAllPlantsButton: Button | null = null;

    @property(Button)
    public clearPollutionButton: Button | null = null;

    // System Buttons
    @property(Button)
    public levelUpButton: Button | null = null;

    @property(Button)
    public saveButton: Button | null = null;

    @property(Button)
    public loadButton: Button | null = null;

    private _isVisible: boolean = false;

    onLoad() {
        this.setupButtons();
        this.hideMenu();
        console.log('[CheatMenu] チートメニュー初期化完了');
    }

    private setupButtons(): void {
        // Toggle
        if (this.toggleButton) {
            this.toggleButton.node.on(Button.EventType.CLICK, this.toggleMenu, this);
        }

        // Resources
        if (this.add100PPButton) {
            this.add100PPButton.node.on(Button.EventType.CLICK, () => this.addPP(100), this);
        }
        if (this.add1000PPButton) {
            this.add1000PPButton.node.on(Button.EventType.CLICK, () => this.addPP(1000), this);
        }
        if (this.add10DEButton) {
            this.add10DEButton.node.on(Button.EventType.CLICK, () => this.addDE(10), this);
        }
        if (this.add500CoinsButton) {
            this.add500CoinsButton.node.on(Button.EventType.CLICK, () => this.addCoins(500), this);
        }

        // Time
        if (this.skip1HourButton) {
            this.skip1HourButton.node.on(Button.EventType.CLICK, () => this.skipTime(1), this);
        }
        if (this.skip1DayButton) {
            this.skip1DayButton.node.on(Button.EventType.CLICK, () => this.skipTime(24), this);
        }
        if (this.nextSeasonButton) {
            this.nextSeasonButton.node.on(Button.EventType.CLICK, this.nextSeason, this);
        }

        // Gods
        if (this.spawnRandomGodButton) {
            this.spawnRandomGodButton.node.on(Button.EventType.CLICK, this.spawnRandomGod, this);
        }
        if (this.maxAllFriendshipButton) {
            this.maxAllFriendshipButton.node.on(Button.EventType.CLICK, this.maxAllFriendship, this);
        }

        // Garden
        if (this.growAllPlantsButton) {
            this.growAllPlantsButton.node.on(Button.EventType.CLICK, this.growAllPlants, this);
        }
        if (this.clearPollutionButton) {
            this.clearPollutionButton.node.on(Button.EventType.CLICK, this.clearPollution, this);
        }

        // System
        if (this.levelUpButton) {
            this.levelUpButton.node.on(Button.EventType.CLICK, this.levelUp, this);
        }
        if (this.saveButton) {
            this.saveButton.node.on(Button.EventType.CLICK, this.saveGame, this);
        }
        if (this.loadButton) {
            this.loadButton.node.on(Button.EventType.CLICK, this.loadGame, this);
        }
    }

    /**
     * メニューの表示/非表示を切り替え
     */
    public toggleMenu(): void {
        this._isVisible = !this._isVisible;
        if (this._isVisible) {
            this.showMenu();
        } else {
            this.hideMenu();
        }
    }

    private showMenu(): void {
        if (this.menuPanel) {
            this.menuPanel.active = true;
        }
    }

    private hideMenu(): void {
        if (this.menuPanel) {
            this.menuPanel.active = false;
        }
    }

    // === Resource Cheats ===

    private addPP(amount: number): void {
        const playerData = DataManager.instance.playerData;
        playerData.purificationPoints += amount;
        console.log(`[Cheat] PP +${amount} (Total: ${Math.floor(playerData.purificationPoints)})`);
    }

    private addDE(amount: number): void {
        const playerData = DataManager.instance.playerData;
        playerData.divineEssence += amount;
        console.log(`[Cheat] DE +${amount} (Total: ${playerData.divineEssence})`);
    }

    private addCoins(amount: number): void {
        const playerData = DataManager.instance.playerData;
        playerData.coins += amount;
        console.log(`[Cheat] Coins +${amount} (Total: ${playerData.coins})`);
    }

    // === Time Cheats ===

    private skipTime(hours: number): void {
        const gameManager = GameManager.instance;
        if (gameManager?.timeManager) {
            gameManager.timeManager.advanceTime(hours * 60); // minutes
            console.log(`[Cheat] ${hours}時間スキップしました`);
        }
    }

    private nextSeason(): void {
        const gameManager = GameManager.instance;
        if (gameManager?.timeManager) {
            // 現在の季節から次の季節へ（90日スキップ）
            gameManager.timeManager.advanceTime(90 * 24 * 60);
            console.log(`[Cheat] 次の季節へスキップ: ${gameManager.timeManager.getSeason()}`);
        }
    }

    // === God Cheats ===

    private spawnRandomGod(): void {
        const gameManager = GameManager.instance;
        if (gameManager?.godCollectionSystem) {
            const godIds = ['shirogane', 'mizuki', 'chibi_spirit'];
            const randomId = godIds[Math.floor(Math.random() * godIds.length)];
            gameManager.godCollectionSystem.spawnGod(randomId);
            console.log(`[Cheat] 神を出現させました: ${randomId}`);
        }
    }

    private maxAllFriendship(): void {
        const playerData = DataManager.instance.playerData;
        Object.keys(playerData.godFriendship).forEach(godId => {
            const friendship = playerData.godFriendship[godId];
            if (friendship) {
                friendship.level = 10;
                friendship.experience = 0;
            }
        });
        console.log('[Cheat] すべての神の友好度をMAXにしました');
    }

    // === Garden Cheats ===

    private growAllPlants(): void {
        const gameManager = GameManager.instance;
        if (gameManager?.gardenSystem) {
            // すべての植物を成長させる
            for (let x = 0; x < 10; x++) {
                for (let y = 0; y < 10; y++) {
                    const tile = gameManager.gardenSystem.getTile(x, y);
                    if (tile && tile.plantedCrop) {
                        tile.plantedCrop.growthStage = 3; // Max growth
                    }
                }
            }
            console.log('[Cheat] すべての植物を成長させました');
        }
    }

    private clearPollution(): void {
        const gameManager = GameManager.instance;
        if (gameManager?.gardenSystem) {
            // すべてのタイルの汚染をクリア
            for (let x = 0; x < 10; x++) {
                for (let y = 0; y < 10; y++) {
                    const tile = gameManager.gardenSystem.getTile(x, y);
                    if (tile) {
                        tile.pollutionLevel = 0;
                    }
                }
            }
            console.log('[Cheat] すべての汚染をクリアしました');
        }
    }

    // === System Cheats ===

    private levelUp(): void {
        const playerData = DataManager.instance.playerData;
        playerData.level++;
        playerData.experience = 0;
        console.log(`[Cheat] レベルアップ！ 現在レベル: ${playerData.level}`);
    }

    private saveGame(): void {
        const gameManager = GameManager.instance;
        if (gameManager) {
            gameManager.saveGame();
            console.log('[Cheat] ゲームを保存しました');
        }
    }

    private loadGame(): void {
        const gameManager = GameManager.instance;
        if (gameManager) {
            gameManager.loadGame();
            console.log('[Cheat] ゲームをロードしました');
        }
    }
}
