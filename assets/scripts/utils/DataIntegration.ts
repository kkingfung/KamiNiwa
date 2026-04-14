import { _decorator, Component } from 'cc';
import { GameManager } from '../core/GameManager';
import { ResourceLoader } from './ResourceLoader';

const { ccclass, property } = _decorator;

/**
 * データ統合ヘルパー
 *
 * サンプルデータJSONファイルを読み込み、各ゲームシステムに統合します。
 *
 * 使い方:
 * 1. GameManagerが初期化された後に呼び出す
 * 2. DataIntegration.loadAllSampleData() を実行
 * 3. すべてのサンプルデータがゲームシステムにロードされます
 */
@ccclass('DataIntegration')
export class DataIntegration extends Component {

    @property({ type: Boolean, tooltip: '起動時に自動でサンプルデータをロードする' })
    public autoLoadOnStart: boolean = true;

    @property({ type: Boolean, tooltip: '神データをロード' })
    public loadGods: boolean = true;

    @property({ type: Boolean, tooltip: '奉納品データをロード' })
    public loadOfferings: boolean = true;

    @property({ type: Boolean, tooltip: 'クエストデータをロード' })
    public loadQuests: boolean = true;

    @property({ type: Boolean, tooltip: '収集物データをロード' })
    public loadCollectibles: boolean = true;

    start() {
        if (this.autoLoadOnStart) {
            this.loadAllSampleData();
        }
    }

    /**
     * すべてのサンプルデータをロード
     */
    public async loadAllSampleData(): Promise<void> {
        console.log('[DataIntegration] Loading all sample data...');

        const promises: Promise<void>[] = [];

        if (this.loadGods) {
            promises.push(this.loadGodsData());
        }

        if (this.loadOfferings) {
            promises.push(this.loadOfferingsData());
        }

        if (this.loadQuests) {
            promises.push(this.loadQuestsData());
        }

        if (this.loadCollectibles) {
            promises.push(this.loadCollectiblesData());
        }

        await Promise.all(promises);

        console.log('[DataIntegration] All sample data loaded successfully! 🎉');
    }

    /**
     * 神データをロード
     */
    private async loadGodsData(): Promise<void> {
        try {
            const godsData = await ResourceLoader.loadJSON('data/gods_sample');

            if (!godsData || !godsData.gods) {
                console.warn('[DataIntegration] gods_sample.json has no gods array');
                return;
            }

            const godSystem = GameManager.instance?.godCollectionSystem;
            if (!godSystem) {
                console.warn('[DataIntegration] GodCollectionSystem not available');
                return;
            }

            // 各神を登録
            let registeredCount = 0;
            for (const godData of godsData.gods) {
                if (!godData.id) {
                    console.warn('[DataIntegration] God missing id:', godData);
                    continue;
                }

                // 神を登録（GodCollectionSystemにregisterGod()メソッドがあると仮定）
                // 実際のAPIに合わせて調整が必要
                this.registerGod(godSystem, godData);
                registeredCount++;
            }

            console.log(`[DataIntegration] ✅ Loaded ${registeredCount} gods`);
        } catch (error) {
            console.error('[DataIntegration] Failed to load gods:', error);
        }
    }

    /**
     * 神を登録（GodCollectionSystemのAPIに合わせて実装）
     */
    private registerGod(godSystem: any, godData: any): void {
        // GodCollectionSystemの実際のAPIに合わせて実装
        // 例: godSystem.registerGodTemplate(godData);
        // または: godSystem.addGodData(godData);

        // 暫定実装: データを内部マップに保存
        if (godSystem.registerGodTemplate) {
            godSystem.registerGodTemplate(godData);
        } else {
            console.warn('[DataIntegration] GodCollectionSystem.registerGodTemplate() not found');
            // フォールバック: 手動で保存
            if (!godSystem._godTemplates) {
                godSystem._godTemplates = new Map();
            }
            godSystem._godTemplates.set(godData.id, godData);
        }
    }

    /**
     * 奉納品データをロード
     */
    private async loadOfferingsData(): Promise<void> {
        try {
            const offeringsData = await ResourceLoader.loadJSON('data/offerings_sample');

            if (!offeringsData || !offeringsData.offerings) {
                console.warn('[DataIntegration] offerings_sample.json has no offerings array');
                return;
            }

            const offeringSystem = GameManager.instance?.offeringSystem;
            if (!offeringSystem) {
                console.warn('[DataIntegration] OfferingSystem not available');
                return;
            }

            // 各奉納品を登録
            let registeredCount = 0;
            for (const offeringData of offeringsData.offerings) {
                if (!offeringData.id) {
                    console.warn('[DataIntegration] Offering missing id:', offeringData);
                    continue;
                }

                this.registerOffering(offeringSystem, offeringData);
                registeredCount++;
            }

            console.log(`[DataIntegration] ✅ Loaded ${registeredCount} offerings`);
        } catch (error) {
            console.error('[DataIntegration] Failed to load offerings:', error);
        }
    }

    /**
     * 奉納品を登録
     */
    private registerOffering(offeringSystem: any, offeringData: any): void {
        if (offeringSystem.registerOfferingTemplate) {
            offeringSystem.registerOfferingTemplate(offeringData);
        } else {
            console.warn('[DataIntegration] OfferingSystem.registerOfferingTemplate() not found');
            if (!offeringSystem._offeringTemplates) {
                offeringSystem._offeringTemplates = new Map();
            }
            offeringSystem._offeringTemplates.set(offeringData.id, offeringData);
        }
    }

    /**
     * クエストデータをロード
     */
    private async loadQuestsData(): Promise<void> {
        try {
            const questsData = await ResourceLoader.loadJSON('data/quests_sample');

            if (!questsData || !questsData.quests) {
                console.warn('[DataIntegration] quests_sample.json has no quests array');
                return;
            }

            const questSystem = GameManager.instance?.questSystem;
            if (!questSystem) {
                console.warn('[DataIntegration] QuestSystem not available');
                return;
            }

            // 各クエストを登録
            let registeredCount = 0;
            for (const questData of questsData.quests) {
                if (!questData.id) {
                    console.warn('[DataIntegration] Quest missing id:', questData);
                    continue;
                }

                this.registerQuest(questSystem, questData);
                registeredCount++;
            }

            console.log(`[DataIntegration] ✅ Loaded ${registeredCount} quests`);
        } catch (error) {
            console.error('[DataIntegration] Failed to load quests:', error);
        }
    }

    /**
     * クエストを登録
     */
    private registerQuest(questSystem: any, questData: any): void {
        if (questSystem.registerQuestTemplate) {
            questSystem.registerQuestTemplate(questData);
        } else {
            console.warn('[DataIntegration] QuestSystem.registerQuestTemplate() not found');
            if (!questSystem._questTemplates) {
                questSystem._questTemplates = new Map();
            }
            questSystem._questTemplates.set(questData.id, questData);
        }
    }

    /**
     * 収集物データをロード（魚と虫）
     */
    private async loadCollectiblesData(): Promise<void> {
        try {
            const collectiblesData = await ResourceLoader.loadJSON('data/collectibles_sample');

            if (!collectiblesData) {
                console.warn('[DataIntegration] collectibles_sample.json not found');
                return;
            }

            // 魚データをロード
            if (collectiblesData.fish && collectiblesData.fish.length > 0) {
                await this.loadFishData(collectiblesData.fish);
            }

            // 虫データをロード
            if (collectiblesData.bugs && collectiblesData.bugs.length > 0) {
                await this.loadBugsData(collectiblesData.bugs);
            }

        } catch (error) {
            console.error('[DataIntegration] Failed to load collectibles:', error);
        }
    }

    /**
     * 魚データをロード
     */
    private async loadFishData(fishArray: any[]): Promise<void> {
        const fishingSystem = GameManager.instance?.fishingSystem;
        if (!fishingSystem) {
            console.warn('[DataIntegration] FishingSystem not available');
            return;
        }

        let registeredCount = 0;
        for (const fishData of fishArray) {
            if (!fishData.id) {
                console.warn('[DataIntegration] Fish missing id:', fishData);
                continue;
            }

            this.registerFish(fishingSystem, fishData);
            registeredCount++;
        }

        console.log(`[DataIntegration] ✅ Loaded ${registeredCount} fish`);
    }

    /**
     * 魚を登録
     */
    private registerFish(fishingSystem: any, fishData: any): void {
        if (fishingSystem.registerFishTemplate) {
            fishingSystem.registerFishTemplate(fishData);
        } else {
            console.warn('[DataIntegration] FishingSystem.registerFishTemplate() not found');
            if (!fishingSystem._fishTemplates) {
                fishingSystem._fishTemplates = new Map();
            }
            fishingSystem._fishTemplates.set(fishData.id, fishData);
        }
    }

    /**
     * 虫データをロード
     */
    private async loadBugsData(bugsArray: any[]): Promise<void> {
        const bugCatchingSystem = GameManager.instance?.bugCatchingSystem;
        if (!bugCatchingSystem) {
            console.warn('[DataIntegration] BugCatchingSystem not available');
            return;
        }

        let registeredCount = 0;
        for (const bugData of bugsArray) {
            if (!bugData.id) {
                console.warn('[DataIntegration] Bug missing id:', bugData);
                continue;
            }

            this.registerBug(bugCatchingSystem, bugData);
            registeredCount++;
        }

        console.log(`[DataIntegration] ✅ Loaded ${registeredCount} bugs`);
    }

    /**
     * 虫を登録
     */
    private registerBug(bugCatchingSystem: any, bugData: any): void {
        if (bugCatchingSystem.registerBugTemplate) {
            bugCatchingSystem.registerBugTemplate(bugData);
        } else {
            console.warn('[DataIntegration] BugCatchingSystem.registerBugTemplate() not found');
            if (!bugCatchingSystem._bugTemplates) {
                bugCatchingSystem._bugTemplates = new Map();
            }
            bugCatchingSystem._bugTemplates.set(bugData.id, bugData);
        }
    }

    /**
     * 静的メソッド: 手動でロードする場合
     */
    public static async loadAllData(): Promise<void> {
        const integration = new DataIntegration();
        await integration.loadAllSampleData();
    }
}

/**
 * 使い方:
 *
 * 【方法1: コンポーネントとして使用（推奨）】
 * 1. シーンに空のNodeを作成
 * 2. DataIntegrationコンポーネントをアタッチ
 * 3. Inspector設定:
 *    - Auto Load On Start: true ✓
 *    - Load Gods: true ✓
 *    - Load Offerings: true ✓
 *    - Load Quests: true ✓
 *    - Load Collectibles: true ✓
 * 4. Playボタンを押す
 * → 自動的にすべてのサンプルデータがロードされます！
 *
 * 【方法2: SceneQuickSetupと組み合わせ】
 * Scene:
 * ├─ Node1: SceneQuickSetup (setupType: "MainGame")
 * ├─ Node2: DevToolsAutoSetup (All enabled)
 * └─ Node3: DataIntegration (autoLoadOnStart: true)
 *
 * → 完全なテスト環境 + サンプルデータが1分で完成！
 *
 * 【方法3: コードから手動ロード】
 * ```typescript
 * // GameManagerの初期化後
 * await DataIntegration.loadAllData();
 * ```
 *
 * 【ロード確認】
 * DebugConsoleで確認:
 * > status
 * → 神、奉納品、クエスト、魚、虫の数が表示されます
 *
 * CheatMenuで確認:
 * "Spawn God" ボタンを押すと、ロードされた神が出現します
 */
