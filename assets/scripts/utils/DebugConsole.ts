import { _decorator, Component, Label, Node, Button, EditBox, ScrollView, Color, UITransform } from 'cc';
import { GameManager } from '../core/GameManager';
import { DataManager } from '../core/DataManager';
import { EventManager } from '../core/EventManager';

const { ccclass, property } = _decorator;

/**
 * デバッグコンソール
 * ゲーム内でシステムをテストするための開発者ツール
 */
@ccclass('DebugConsole')
export class DebugConsole extends Component {

    @property(Node)
    public consolePanel: Node | null = null;

    @property(ScrollView)
    public logScrollView: ScrollView | null = null;

    @property(Label)
    public logLabel: Label | null = null;

    @property(EditBox)
    public commandInput: EditBox | null = null;

    @property(Button)
    public executeButton: Button | null = null;

    @property(Button)
    public toggleButton: Button | null = null;

    @property(Button)
    public clearButton: Button | null = null;

    private _logs: string[] = [];
    private _maxLogs: number = 100;
    private _isVisible: boolean = false;

    onLoad() {
        this.setupButtons();
        this.hideConsole();
        this.addLog('[DebugConsole] デバッグコンソール初期化完了');
        this.addLog('コマンド例: help, status, addpp 100, addcoins 500, spawnGod shirogane');
    }

    private setupButtons(): void {
        if (this.executeButton) {
            this.executeButton.node.on(Button.EventType.CLICK, this.executeCommand, this);
        }

        if (this.toggleButton) {
            this.toggleButton.node.on(Button.EventType.CLICK, this.toggleConsole, this);
        }

        if (this.clearButton) {
            this.clearButton.node.on(Button.EventType.CLICK, this.clearLogs, this);
        }
    }

    /**
     * コンソールの表示/非表示を切り替え
     */
    public toggleConsole(): void {
        this._isVisible = !this._isVisible;
        if (this._isVisible) {
            this.showConsole();
        } else {
            this.hideConsole();
        }
    }

    private showConsole(): void {
        if (this.consolePanel) {
            this.consolePanel.active = true;
        }
        this.addLog('[Console] コンソールを開きました');
    }

    private hideConsole(): void {
        if (this.consolePanel) {
            this.consolePanel.active = false;
        }
    }

    /**
     * ログを追加
     */
    public addLog(message: string): void {
        const timestamp = new Date().toLocaleTimeString();
        this._logs.push(`[${timestamp}] ${message}`);

        // ログが多すぎたら古いものを削除
        if (this._logs.length > this._maxLogs) {
            this._logs.shift();
        }

        this.updateLogDisplay();
    }

    private updateLogDisplay(): void {
        if (this.logLabel) {
            this.logLabel.string = this._logs.join('\n');
        }

        // 自動スクロール（最新ログが見えるように）
        if (this.logScrollView) {
            this.scheduleOnce(() => {
                if (this.logScrollView) {
                    this.logScrollView.scrollToBottom(0.1);
                }
            }, 0.1);
        }
    }

    /**
     * ログをクリア
     */
    private clearLogs(): void {
        this._logs = [];
        this.updateLogDisplay();
        this.addLog('[Console] ログをクリアしました');
    }

    /**
     * コマンドを実行
     */
    private executeCommand(): void {
        if (!this.commandInput) return;

        const command = this.commandInput.string.trim();
        if (!command) return;

        this.addLog(`> ${command}`);
        this.processCommand(command);

        // 入力欄をクリア
        this.commandInput.string = '';
    }

    /**
     * コマンドを処理
     */
    private processCommand(command: string): void {
        const parts = command.toLowerCase().split(' ');
        const cmd = parts[0];
        const args = parts.slice(1);

        const gameManager = GameManager.instance;
        const playerData = DataManager.instance.playerData;

        switch (cmd) {
            case 'help':
                this.addLog('=== Available Commands ===');
                this.addLog('help - このヘルプを表示');
                this.addLog('status - ゲーム状態を表示');
                this.addLog('addpp <amount> - PPを追加');
                this.addLog('addde <amount> - Divine Essenceを追加');
                this.addLog('addcoins <amount> - コインを追加');
                this.addLog('addxp <amount> - 経験値を追加');
                this.addLog('levelup - レベルアップ');
                this.addLog('spawngod <godId> - 神を出現させる');
                this.addLog('skiptime <hours> - 時間をスキップ');
                this.addLog('setseason <season> - 季節を変更 (spring/summer/autumn/winter)');
                this.addLog('save - ゲームを保存');
                this.addLog('load - ゲームをロード');
                this.addLog('clear - ログをクリア');
                break;

            case 'status':
                this.addLog('=== Game Status ===');
                this.addLog(`Player Level: ${playerData.level}`);
                this.addLog(`XP: ${playerData.experience}`);
                this.addLog(`PP: ${Math.floor(playerData.purificationPoints)}`);
                this.addLog(`Divine Essence: ${playerData.divineEssence}`);
                this.addLog(`Coins: ${playerData.coins}`);
                if (gameManager) {
                    this.addLog(`Time: ${gameManager.timeManager.getTimeString()}`);
                    this.addLog(`Season: ${gameManager.timeManager.getSeason()}`);
                    this.addLog(`Weather: ${gameManager.timeManager.getWeather()}`);
                }
                break;

            case 'addpp':
                const ppAmount = parseInt(args[0]) || 100;
                playerData.purificationPoints += ppAmount;
                this.addLog(`✅ PP +${ppAmount} (Total: ${Math.floor(playerData.purificationPoints)})`);
                break;

            case 'addde':
                const deAmount = parseInt(args[0]) || 10;
                playerData.divineEssence += deAmount;
                this.addLog(`✅ Divine Essence +${deAmount} (Total: ${playerData.divineEssence})`);
                break;

            case 'addcoins':
                const coinAmount = parseInt(args[0]) || 500;
                playerData.coins += coinAmount;
                this.addLog(`✅ Coins +${coinAmount} (Total: ${playerData.coins})`);
                break;

            case 'addxp':
                const xpAmount = parseInt(args[0]) || 100;
                playerData.experience += xpAmount;
                this.addLog(`✅ XP +${xpAmount} (Total: ${playerData.experience})`);
                break;

            case 'levelup':
                playerData.level++;
                playerData.experience = 0;
                this.addLog(`✅ Level Up! Now Level ${playerData.level}`);
                EventManager.instance.emit('player_level_up', playerData.level);
                break;

            case 'spawngod':
                const godId = args[0] || 'shirogane';
                if (gameManager?.godCollectionSystem) {
                    gameManager.godCollectionSystem.spawnGod(godId);
                    this.addLog(`✅ 神 "${godId}" を出現させました`);
                } else {
                    this.addLog('❌ GodCollectionSystem が見つかりません');
                }
                break;

            case 'skiptime':
                const hours = parseInt(args[0]) || 1;
                if (gameManager?.timeManager) {
                    gameManager.timeManager.advanceTime(hours * 60); // minutes
                    this.addLog(`✅ 時間を ${hours} 時間進めました`);
                } else {
                    this.addLog('❌ TimeManager が見つかりません');
                }
                break;

            case 'setseason':
                const season = args[0] || 'spring';
                if (gameManager?.timeManager) {
                    // TimeManager に setSeason メソッドがあれば使用
                    this.addLog(`⚠️ setSeason は未実装です (指定: ${season})`);
                } else {
                    this.addLog('❌ TimeManager が見つかりません');
                }
                break;

            case 'save':
                if (gameManager) {
                    gameManager.saveGame();
                    this.addLog('✅ ゲームを保存しました');
                } else {
                    this.addLog('❌ GameManager が見つかりません');
                }
                break;

            case 'load':
                if (gameManager) {
                    gameManager.loadGame();
                    this.addLog('✅ ゲームをロードしました');
                } else {
                    this.addLog('❌ GameManager が見つかりません');
                }
                break;

            case 'clear':
                this.clearLogs();
                break;

            default:
                this.addLog(`❌ 不明なコマンド: ${cmd}`);
                this.addLog('ヒント: "help" でコマンド一覧を表示');
                break;
        }
    }

    /**
     * キーボードショートカット (Ctrl + ` でコンソール切り替え)
     */
    update(dt: number) {
        // キーボード入力はCocosのInputシステムで実装可能
        // ここでは簡略化のため省略
    }
}
