import { _decorator, Component } from 'cc';
import { GameManager } from '../core/GameManager';
import { DataManager } from '../core/DataManager';
import { EventManager } from '../core/EventManager';
import { TimeManager } from '../core/TimeManager';
import { SaveManager } from '../core/SaveManager';
const { ccclass } = _decorator;

/**
 * スタートアップ検証ツール
 * ゲーム起動時にすべてのシステムが正しく初期化されているか検証
 */
@ccclass('StartupValidator')
export class StartupValidator extends Component {
    private validationResults: Map<string, boolean> = new Map();
    private totalTests: number = 0;
    private passedTests: number = 0;

    start() {
        console.log('=== Startup Validation Begin ===');
        this.runAllValidations();
        this.printResults();
    }

    private runAllValidations(): void {
        // Core Systems
        this.validateCoreSystem('GameManager', GameManager.instance);
        this.validateCoreSystem('DataManager', DataManager.instance);
        this.validateCoreSystem('EventManager', EventManager.instance);
        this.validateCoreSystem('TimeManager', TimeManager.instance);
        this.validateCoreSystem('SaveManager', SaveManager.instance);

        // GameManager Systems
        if (GameManager.instance) {
            const gm = GameManager.instance;

            this.validateSystem('PurificationSystem', gm.purificationSystem);
            this.validateSystem('GodCollectionSystem', gm.godCollectionSystem);
            this.validateSystem('OfferingSystem', gm.offeringSystem);
            this.validateSystem('GardenSystem', gm.gardenSystem);
            this.validateSystem('FishingSystem', gm.fishingSystem);
            this.validateSystem('BugCatchingSystem', gm.bugCatchingSystem);
            this.validateSystem('DialogueSystem', gm.dialogueSystem);
            this.validateSystem('QuestSystem', gm.questSystem);
            this.validateSystem('MuseumSystem', gm.museumSystem);
            this.validateSystem('ShopSystem', gm.shopSystem);
            this.validateSystem('DecorationSystem', gm.decorationSystem);
            this.validateSystem('TutorialSystem', gm.tutorialSystem);
            this.validateSystem('ToolUpgradeSystem', gm.toolUpgradeSystem);
            this.validateSystem('SeasonalEventSystem', gm.seasonalEventSystem);
            this.validateSystem('ForagingSystem', gm.foragingSystem);
            this.validateSystem('PlayerCustomizationSystem', gm.playerCustomizationSystem);
            this.validateSystem('HouseCustomizationSystem', gm.houseCustomizationSystem);
            this.validateSystem('AchievementSystem', gm.achievementSystem);
        }

        // PlayerData
        this.validatePlayerData();
    }

    private validateCoreSystem(name: string, instance: any): void {
        this.totalTests++;
        const exists = instance !== null && instance !== undefined;
        this.validationResults.set(name, exists);

        if (exists) {
            this.passedTests++;
            console.log(`✅ [Validator] ${name}: OK`);
        } else {
            console.error(`❌ [Validator] ${name}: FAILED - Instance not found`);
        }
    }

    private validateSystem(name: string, system: any): void {
        this.totalTests++;
        const exists = system !== null && system !== undefined;
        this.validationResults.set(name, exists);

        if (exists) {
            this.passedTests++;
            console.log(`✅ [Validator] ${name}: OK`);
        } else {
            console.error(`❌ [Validator] ${name}: FAILED - System not initialized`);
        }
    }

    private validatePlayerData(): void {
        this.totalTests++;
        const playerData = DataManager.instance?.playerData;

        if (!playerData) {
            console.error('❌ [Validator] PlayerData: FAILED - Not loaded');
            this.validationResults.set('PlayerData', false);
            return;
        }

        // Check critical fields
        const checks = [
            { name: 'playerName', valid: typeof playerData.playerName === 'string' },
            { name: 'level', valid: typeof playerData.level === 'number' },
            { name: 'purificationPoints', valid: typeof playerData.purificationPoints === 'number' },
            { name: 'divineEssence', valid: typeof playerData.divineEssence === 'number' },
            { name: 'resources', valid: playerData.resources instanceof Map },
            { name: 'inventory', valid: playerData.inventory instanceof Map },
            { name: 'godFriendship', valid: playerData.godFriendship instanceof Map },
            { name: 'upgrades', valid: playerData.upgrades instanceof Map },
            { name: 'achievementProgress', valid: playerData.achievementProgress instanceof Map },
        ];

        let allValid = true;
        checks.forEach(check => {
            if (!check.valid) {
                console.error(`❌ [Validator] PlayerData.${check.name}: FAILED`);
                allValid = false;
            }
        });

        if (allValid) {
            this.passedTests++;
            console.log(`✅ [Validator] PlayerData: OK (all fields valid)`);
            this.validationResults.set('PlayerData', true);
        } else {
            this.validationResults.set('PlayerData', false);
        }
    }

    private printResults(): void {
        console.log('\n=== Validation Results ===');
        console.log(`Total Tests: ${this.totalTests}`);
        console.log(`Passed: ${this.passedTests}`);
        console.log(`Failed: ${this.totalTests - this.passedTests}`);
        console.log(`Success Rate: ${((this.passedTests / this.totalTests) * 100).toFixed(1)}%`);

        if (this.passedTests === this.totalTests) {
            console.log('✅ All systems validated successfully!');
            console.log('✅ Ready to proceed to Phase 2: UI Implementation');
        } else {
            console.error('❌ Some systems failed validation. Check errors above.');
            console.log('\nFailed Systems:');
            this.validationResults.forEach((passed, systemName) => {
                if (!passed) {
                    console.error(`  - ${systemName}`);
                }
            });
        }

        console.log('=== Validation Complete ===\n');
    }

    /**
     * 詳細診断を実行（オプション）
     */
    public runDetailedDiagnostics(): void {
        console.log('\n=== Detailed Diagnostics ===');

        // Time System
        if (TimeManager.instance) {
            const time = TimeManager.instance;
            console.log(`⏰ Current Time: Day ${time.getCurrentDay()}, ${time.getCurrentHour()}:${time.getCurrentMinute()}`);
            console.log(`🌍 Season: ${time.getCurrentSeason()}`);
            console.log(`🌦️ Weather: ${time.getCurrentWeather()}`);
        }

        // PlayerData Stats
        const playerData = DataManager.instance?.playerData;
        if (playerData) {
            console.log(`👤 Player: ${playerData.playerName} (Level ${playerData.level})`);
            console.log(`💰 PP: ${playerData.purificationPoints}, DE: ${playerData.divineEssence}`);
            console.log(`📦 Inventory Items: ${playerData.inventory.size}`);
            console.log(`🌸 Discovered Gods: ${playerData.discoveredGods.length}`);
            console.log(`🏆 Achievements: ${playerData.achievements.length}`);
            console.log(`🎮 Play Time: ${Math.floor(playerData.statistics.playTime / 60)} minutes`);
        }

        // Save System
        if (SaveManager.instance) {
            const currentSlot = SaveManager.instance.getCurrentSlot();
            console.log(`💾 Current Save Slot: ${currentSlot}`);
        }

        console.log('=== Diagnostics Complete ===\n');
    }
}
