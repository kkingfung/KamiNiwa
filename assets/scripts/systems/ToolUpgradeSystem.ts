import { _decorator } from 'cc';
import { ToolData, ToolType, ToolTier } from '../models/ToolData';
import { DataManager } from '../core/DataManager';
import { EventManager, GameEvents } from '../core/EventManager';

const { ccclass } = _decorator;

/**
 * ツールアップグレードシステム
 *
 * プレイヤーのツール管理とアップグレード機能を提供
 */
export class ToolUpgradeSystem {
    private _toolDatabase: Map<string, ToolData> = new Map();
    private _initialized: boolean = false;

    /**
     * 初期化
     */
    public initialize(): void {
        if (this._initialized) {
            console.warn('[ToolUpgradeSystem] Already initialized.');
            return;
        }

        console.log('[ToolUpgradeSystem] Initializing...');

        // デフォルトツールデータを作成
        this.createDefaultTools();

        // プレイヤーが持っていないツールがあれば初期化
        this.initializePlayerTools();

        this._initialized = true;
        console.log('[ToolUpgradeSystem] Initialization complete.');
    }

    /**
     * 更新（現在は不要）
     */
    public update(dt: number): void {
        // ツールシステムは現在更新不要
    }

    /**
     * プレイヤーツールを初期化
     */
    private initializePlayerTools(): void {
        const playerData = DataManager.instance.playerData;

        if (!playerData.tools) {
            playerData.tools = {};
        }

        // 各ツールタイプの初期ツールを付与
        const initialTools = [
            'fishing_rod_tier1',
            'bug_net_tier1',
            'shovel_tier1',
            'watering_can_tier1',
            'axe_tier1',
        ];

        initialTools.forEach(toolId => {
            if (!playerData.tools[toolId]) {
                playerData.tools[toolId] = {
                    owned: true,
                    equipped: true,  // 初期ツールは自動装備
                };
            }
        });

        console.log('[ToolUpgradeSystem] Player tools initialized.');
    }

    /**
     * デフォルトツールデータを作成
     */
    private createDefaultTools(): void {
        // === 釣り竿 ===
        this.addTool(ToolData.fromJSON({
            id: 'fishing_rod_tier1',
            type: ToolType.FISHING_ROD,
            tier: ToolTier.TIER_1,
            name: 'Wooden Fishing Rod',
            nameJP: '木製の釣り竿',
            description: '基本的な木製の釣り竿。まあまあ釣れる。',
            iconPath: 'textures/tools/fishing_rod_wooden',
            spritePath: 'models/tools/fishing_rod_wooden',
            stats: {
                catchRateBonus: 0.0,
                rareFishChance: 0.05,
            },
            upgradeCost: {
                coins: 500,
                materials: [
                    { resourceId: 'bamboo', amount: 5 },
                    { resourceId: 'rope', amount: 2 },
                ],
            },
            nextTierId: 'fishing_rod_tier2',
            unlockedAtLevel: 1,
        }));

        this.addTool(ToolData.fromJSON({
            id: 'fishing_rod_tier2',
            type: ToolType.FISHING_ROD,
            tier: ToolTier.TIER_2,
            name: 'Bamboo Fishing Rod',
            nameJP: '竹の釣り竿',
            description: '軽くてしなやかな竹製の釣り竿。釣果アップ！',
            iconPath: 'textures/tools/fishing_rod_bamboo',
            spritePath: 'models/tools/fishing_rod_bamboo',
            stats: {
                catchRateBonus: 0.15,
                rareFishChance: 0.10,
            },
            upgradeCost: {
                coins: 2000,
                materials: [
                    { resourceId: 'divine_essence', amount: 3 },
                    { resourceId: 'silk', amount: 5 },
                ],
            },
            nextTierId: 'fishing_rod_tier3',
            unlockedAtLevel: 5,
        }));

        this.addTool(ToolData.fromJSON({
            id: 'fishing_rod_tier3',
            type: ToolType.FISHING_ROD,
            tier: ToolTier.TIER_3,
            name: 'Spirit Fishing Rod',
            nameJP: '霊の釣り竿',
            description: '精霊の力が宿る釣り竿。レア魚も簡単に釣れる。',
            iconPath: 'textures/tools/fishing_rod_spirit',
            spritePath: 'models/tools/fishing_rod_spirit',
            stats: {
                catchRateBonus: 0.30,
                rareFishChance: 0.20,
            },
            upgradeCost: {
                coins: 5000,
                materials: [
                    { resourceId: 'divine_essence', amount: 10 },
                    { resourceId: 'sacred_wood', amount: 3 },
                ],
            },
            nextTierId: 'fishing_rod_tier4',
            unlockedAtLevel: 10,
        }));

        this.addTool(ToolData.fromJSON({
            id: 'fishing_rod_tier4',
            type: ToolType.FISHING_ROD,
            tier: ToolTier.TIER_4,
            name: 'Sacred Fishing Rod',
            nameJP: '神聖なる釣り竿',
            description: '神々に祝福された最高級の釣り竿。伝説の魚も狙える！',
            iconPath: 'textures/tools/fishing_rod_sacred',
            spritePath: 'models/tools/fishing_rod_sacred',
            stats: {
                catchRateBonus: 0.50,
                rareFishChance: 0.35,
            },
            unlockedAtLevel: 15,
        }));

        // === 虫取り網 ===
        this.addTool(ToolData.fromJSON({
            id: 'bug_net_tier1',
            type: ToolType.BUG_NET,
            tier: ToolTier.TIER_1,
            name: 'Basic Bug Net',
            nameJP: '基本の虫取り網',
            description: '普通の虫取り網。素早い虫は逃げやすい。',
            iconPath: 'textures/tools/bug_net_basic',
            spritePath: 'models/tools/bug_net_basic',
            stats: {
                catchSpeedBonus: 1.0,
                catchRangeBonus: 0,
            },
            upgradeCost: {
                coins: 500,
                materials: [
                    { resourceId: 'silk', amount: 3 },
                    { resourceId: 'wood', amount: 2 },
                ],
            },
            nextTierId: 'bug_net_tier2',
            unlockedAtLevel: 1,
        }));

        this.addTool(ToolData.fromJSON({
            id: 'bug_net_tier2',
            type: ToolType.BUG_NET,
            tier: ToolTier.TIER_2,
            name: 'Swift Bug Net',
            nameJP: '迅速な虫取り網',
            description: '軽量で扱いやすい網。捕獲が速い！',
            iconPath: 'textures/tools/bug_net_swift',
            spritePath: 'models/tools/bug_net_swift',
            stats: {
                catchSpeedBonus: 1.3,
                catchRangeBonus: 10,
            },
            upgradeCost: {
                coins: 2000,
                materials: [
                    { resourceId: 'divine_essence', amount: 3 },
                    { resourceId: 'silk', amount: 8 },
                ],
            },
            nextTierId: 'bug_net_tier3',
            unlockedAtLevel: 5,
        }));

        this.addTool(ToolData.fromJSON({
            id: 'bug_net_tier3',
            type: ToolType.BUG_NET,
            tier: ToolTier.TIER_3,
            name: 'Spirit Bug Net',
            nameJP: '霊の虫取り網',
            description: '精霊の力で虫を引き寄せる網。',
            iconPath: 'textures/tools/bug_net_spirit',
            spritePath: 'models/tools/bug_net_spirit',
            stats: {
                catchSpeedBonus: 1.6,
                catchRangeBonus: 25,
            },
            upgradeCost: {
                coins: 5000,
                materials: [
                    { resourceId: 'divine_essence', amount: 10 },
                    { resourceId: 'moonlight_silk', amount: 5 },
                ],
            },
            nextTierId: 'bug_net_tier4',
            unlockedAtLevel: 10,
        }));

        this.addTool(ToolData.fromJSON({
            id: 'bug_net_tier4',
            type: ToolType.BUG_NET,
            tier: ToolTier.TIER_4,
            name: 'Mystic Bug Net',
            nameJP: '神秘の虫取り網',
            description: '最高級の虫取り網。どんな虫も確実に捕獲！',
            iconPath: 'textures/tools/bug_net_mystic',
            spritePath: 'models/tools/bug_net_mystic',
            stats: {
                catchSpeedBonus: 2.0,
                catchRangeBonus: 50,
            },
            unlockedAtLevel: 15,
        }));

        // === シャベル ===
        this.addTool(ToolData.fromJSON({
            id: 'shovel_tier1',
            type: ToolType.SHOVEL,
            tier: ToolTier.TIER_1,
            name: 'Brittle Shovel',
            nameJP: 'もろいシャベル',
            description: '安物のシャベル。すぐ壊れそう。',
            iconPath: 'textures/tools/shovel_brittle',
            spritePath: 'models/tools/shovel_brittle',
            stats: {
                digSpeedBonus: 1.0,
                rareFindChance: 0.05,
            },
            upgradeCost: {
                coins: 800,
                materials: [
                    { resourceId: 'iron', amount: 5 },
                ],
            },
            nextTierId: 'shovel_tier2',
            unlockedAtLevel: 1,
        }));

        this.addTool(ToolData.fromJSON({
            id: 'shovel_tier2',
            type: ToolType.SHOVEL,
            tier: ToolTier.TIER_2,
            name: 'Iron Shovel',
            nameJP: '鉄のシャベル',
            description: '頑丈な鉄製シャベル。',
            iconPath: 'textures/tools/shovel_iron',
            spritePath: 'models/tools/shovel_iron',
            stats: {
                digSpeedBonus: 1.5,
                rareFindChance: 0.12,
            },
            upgradeCost: {
                coins: 3000,
                materials: [
                    { resourceId: 'gold', amount: 3 },
                    { resourceId: 'divine_essence', amount: 5 },
                ],
            },
            nextTierId: 'shovel_tier3',
            unlockedAtLevel: 5,
        }));

        this.addTool(ToolData.fromJSON({
            id: 'shovel_tier3',
            type: ToolType.SHOVEL,
            tier: ToolTier.TIER_3,
            name: 'Golden Shovel',
            nameJP: '金のシャベル',
            description: '最高級のシャベル。レアアイテムを見つけやすい！',
            iconPath: 'textures/tools/shovel_gold',
            spritePath: 'models/tools/shovel_gold',
            stats: {
                digSpeedBonus: 2.0,
                rareFindChance: 0.25,
            },
            unlockedAtLevel: 10,
        }));

        // === じょうろ ===
        this.addTool(ToolData.fromJSON({
            id: 'watering_can_tier1',
            type: ToolType.WATERING_CAN,
            tier: ToolTier.TIER_1,
            name: 'Basic Watering Can',
            nameJP: '基本のじょうろ',
            description: '普通のじょうろ。一度に1マスしか水やりできない。',
            iconPath: 'textures/tools/watering_can_basic',
            spritePath: 'models/tools/watering_can_basic',
            stats: {
                waterCapacity: 1,
                growthSpeedBonus: 1.0,
            },
            upgradeCost: {
                coins: 600,
                materials: [
                    { resourceId: 'copper', amount: 5 },
                ],
            },
            nextTierId: 'watering_can_tier2',
            unlockedAtLevel: 1,
        }));

        this.addTool(ToolData.fromJSON({
            id: 'watering_can_tier2',
            type: ToolType.WATERING_CAN,
            tier: ToolTier.TIER_2,
            name: 'Copper Watering Can',
            nameJP: '銅のじょうろ',
            description: '容量が増えたじょうろ。',
            iconPath: 'textures/tools/watering_can_copper',
            spritePath: 'models/tools/watering_can_copper',
            stats: {
                waterCapacity: 3,
                growthSpeedBonus: 1.1,
            },
            upgradeCost: {
                coins: 1500,
                materials: [
                    { resourceId: 'silver', amount: 5 },
                ],
            },
            nextTierId: 'watering_can_tier3',
            unlockedAtLevel: 3,
        }));

        this.addTool(ToolData.fromJSON({
            id: 'watering_can_tier3',
            type: ToolType.WATERING_CAN,
            tier: ToolTier.TIER_3,
            name: 'Silver Watering Can',
            nameJP: '銀のじょうろ',
            description: '大容量のじょうろ。植物の成長も速くなる。',
            iconPath: 'textures/tools/watering_can_silver',
            spritePath: 'models/tools/watering_can_silver',
            stats: {
                waterCapacity: 6,
                growthSpeedBonus: 1.25,
            },
            upgradeCost: {
                coins: 4000,
                materials: [
                    { resourceId: 'gold', amount: 3 },
                    { resourceId: 'divine_essence', amount: 5 },
                ],
            },
            nextTierId: 'watering_can_tier4',
            unlockedAtLevel: 8,
        }));

        this.addTool(ToolData.fromJSON({
            id: 'watering_can_tier4',
            type: ToolType.WATERING_CAN,
            tier: ToolTier.TIER_4,
            name: 'Golden Watering Can',
            nameJP: '金のじょうろ',
            description: '最高級のじょうろ。植物の成長が大幅に速くなる！',
            iconPath: 'textures/tools/watering_can_gold',
            spritePath: 'models/tools/watering_can_gold',
            stats: {
                waterCapacity: 9,
                growthSpeedBonus: 1.5,
            },
            unlockedAtLevel: 12,
        }));

        // === 斧 ===
        this.addTool(ToolData.fromJSON({
            id: 'axe_tier1',
            type: ToolType.AXE,
            tier: ToolTier.TIER_1,
            name: 'Stone Axe',
            nameJP: '石の斧',
            description: '原始的な石の斧。木を切るのに時間がかかる。',
            iconPath: 'textures/tools/axe_stone',
            spritePath: 'models/tools/axe_stone',
            stats: {
                chopSpeedBonus: 1.0,
                woodYieldBonus: 1.0,
            },
            upgradeCost: {
                coins: 700,
                materials: [
                    { resourceId: 'iron', amount: 5 },
                    { resourceId: 'wood', amount: 3 },
                ],
            },
            nextTierId: 'axe_tier2',
            unlockedAtLevel: 1,
        }));

        this.addTool(ToolData.fromJSON({
            id: 'axe_tier2',
            type: ToolType.AXE,
            tier: ToolTier.TIER_2,
            name: 'Iron Axe',
            nameJP: '鉄の斧',
            description: '鉄製の斧。伐採速度アップ！',
            iconPath: 'textures/tools/axe_iron',
            spritePath: 'models/tools/axe_iron',
            stats: {
                chopSpeedBonus: 1.5,
                woodYieldBonus: 1.2,
            },
            upgradeCost: {
                coins: 2500,
                materials: [
                    { resourceId: 'gold', amount: 3 },
                    { resourceId: 'divine_essence', amount: 3 },
                ],
            },
            nextTierId: 'axe_tier3',
            unlockedAtLevel: 5,
        }));

        this.addTool(ToolData.fromJSON({
            id: 'axe_tier3',
            type: ToolType.AXE,
            tier: ToolTier.TIER_3,
            name: 'Golden Axe',
            nameJP: '金の斧',
            description: '最高級の斧。木材の収量も大幅アップ！',
            iconPath: 'textures/tools/axe_gold',
            spritePath: 'models/tools/axe_gold',
            stats: {
                chopSpeedBonus: 2.0,
                woodYieldBonus: 1.5,
            },
            unlockedAtLevel: 10,
        }));

        console.log(`[ToolUpgradeSystem] Loaded ${this._toolDatabase.size} tools.`);
    }

    /**
     * ツールをデータベースに追加
     */
    private addTool(tool: ToolData): void {
        this._toolDatabase.set(tool.id, tool);
    }

    /**
     * ツールデータを取得
     */
    public getToolById(toolId: string): ToolData | null {
        // 入力検証
        if (!toolId || typeof toolId !== 'string' || toolId.trim().length === 0) {
            console.error('[ToolUpgradeSystem] Invalid toolId provided to getToolById');
            return null;
        }

        return this._toolDatabase.get(toolId) || null;
    }

    /**
     * すべてのツールを取得
     */
    public getAllTools(): ToolData[] {
        return Array.from(this._toolDatabase.values());
    }

    /**
     * タイプ別ツールを取得
     */
    public getToolsByType(type: ToolType): ToolData[] {
        // 入力検証
        if (!type || !Object.values(ToolType).includes(type)) {
            console.error('[ToolUpgradeSystem] Invalid ToolType provided to getToolsByType');
            return [];
        }

        return this.getAllTools().filter(tool => tool.type === type);
    }

    /**
     * プレイヤーが所持しているツールを取得
     */
    public getPlayerTools(): ToolData[] {
        // DataManager存在確認
        if (!DataManager.instance || !DataManager.instance.playerData) {
            console.error('[ToolUpgradeSystem] DataManager or PlayerData not available');
            return [];
        }

        const playerData = DataManager.instance.playerData;
        if (!playerData.tools) return [];

        return this.getAllTools().filter(tool =>
            playerData.tools[tool.id]?.owned === true
        );
    }

    /**
     * プレイヤーが装備中のツールを取得
     */
    public getEquippedTool(type: ToolType): ToolData | null {
        // 入力検証
        if (!type || !Object.values(ToolType).includes(type)) {
            console.error('[ToolUpgradeSystem] Invalid ToolType provided to getEquippedTool');
            return null;
        }

        // DataManager存在確認
        if (!DataManager.instance || !DataManager.instance.playerData) {
            console.error('[ToolUpgradeSystem] DataManager or PlayerData not available');
            return null;
        }

        const playerData = DataManager.instance.playerData;
        if (!playerData.tools) return null;

        const tools = this.getToolsByType(type);
        for (const tool of tools) {
            if (playerData.tools[tool.id]?.equipped === true) {
                return tool;
            }
        }

        return null;
    }

    /**
     * ツールをアップグレード
     */
    public upgradeTool(toolId: string): boolean {
        // 入力検証
        if (!toolId || typeof toolId !== 'string' || toolId.trim().length === 0) {
            console.error('[ToolUpgradeSystem] Invalid toolId provided to upgradeTool');
            return false;
        }

        // DataManager存在確認
        if (!DataManager.instance || !DataManager.instance.playerData) {
            console.error('[ToolUpgradeSystem] DataManager or PlayerData not available');
            return false;
        }

        const tool = this.getToolById(toolId);
        if (!tool) {
            console.error(`[ToolUpgradeSystem] Tool not found: ${toolId}`);
            return false;
        }

        if (!tool.canUpgrade()) {
            console.error(`[ToolUpgradeSystem] Tool cannot be upgraded: ${toolId}`);
            return false;
        }

        const playerData = DataManager.instance.playerData;

        // コストチェック
        if (playerData.coins < tool.upgradeCost.coins) {
            console.log('[ToolUpgradeSystem] Not enough coins!');
            return false;
        }

        // 素材チェック
        for (const material of tool.upgradeCost.materials) {
            const inventory = playerData.inventory.materials || [];
            const item = inventory.find(i => i.id === material.resourceId);

            if (!item || item.quantity < material.amount) {
                console.log(`[ToolUpgradeSystem] Not enough ${material.resourceId}!`);
                return false;
            }
        }

        // コスト消費
        try {
            // コイン消費（負数保護）
            const coinCost = Math.max(0, tool.upgradeCost.coins);
            playerData.coins = Math.max(0, playerData.coins - coinCost);

            // 素材消費
            for (const material of tool.upgradeCost.materials) {
                const inventory = playerData.inventory.materials || [];
                const item = inventory.find(i => i.id === material.resourceId);
                if (item) {
                    const amount = Math.max(0, material.amount);
                    item.quantity = Math.max(0, item.quantity - amount);
                }
            }

            // 次のツールを付与
            if (!tool.nextTierId || typeof tool.nextTierId !== 'string') {
                console.error('[ToolUpgradeSystem] Invalid nextTierId for tool:', toolId);
                return false;
            }

            if (!playerData.tools[tool.nextTierId]) {
                playerData.tools[tool.nextTierId] = { owned: true, equipped: false };
            } else {
                playerData.tools[tool.nextTierId].owned = true;
            }
        } catch (error) {
            console.error('[ToolUpgradeSystem] Error during upgrade process:', error);
            return false;
        }

        // 古いツールを装備解除し、新しいツールを装備
        if (playerData.tools[toolId]?.equipped) {
            playerData.tools[toolId].equipped = false;
            playerData.tools[tool.nextTierId].equipped = true;
        }

        console.log(`[ToolUpgradeSystem] Upgraded ${toolId} to ${tool.nextTierId}`);
        EventManager.instance.emit('tool_upgraded', { toolId, nextTierId: tool.nextTierId });

        return true;
    }

    /**
     * ツールを装備
     */
    public equipTool(toolId: string): boolean {
        // 入力検証
        if (!toolId || typeof toolId !== 'string' || toolId.trim().length === 0) {
            console.error('[ToolUpgradeSystem] Invalid toolId provided to equipTool');
            return false;
        }

        // DataManager存在確認
        if (!DataManager.instance || !DataManager.instance.playerData) {
            console.error('[ToolUpgradeSystem] DataManager or PlayerData not available');
            return false;
        }

        const tool = this.getToolById(toolId);
        if (!tool) {
            console.error(`[ToolUpgradeSystem] Tool not found: ${toolId}`);
            return false;
        }

        const playerData = DataManager.instance.playerData;

        // 所持チェック
        if (!playerData.tools[toolId]?.owned) {
            console.error(`[ToolUpgradeSystem] Player does not own tool: ${toolId}`);
            return false;
        }

        try {
            // 同じタイプの他のツールを装備解除
            const tools = this.getToolsByType(tool.type);
            for (const t of tools) {
                if (playerData.tools[t.id]) {
                    playerData.tools[t.id].equipped = false;
                }
            }

            // このツールを装備
            playerData.tools[toolId].equipped = true;

            console.log(`[ToolUpgradeSystem] Equipped tool: ${toolId}`);
            return true;
        } catch (error) {
            console.error('[ToolUpgradeSystem] Error during equip process:', error);
            return false;
        }
    }

    /**
     * セーブデータに保存
     */
    public saveToPlayerData(): void {
        // PlayerData.toolsに既に保存されているため、特別な処理は不要
    }

    /**
     * クリーンアップ
     */
    public dispose(): void {
        this._toolDatabase.clear();
        this._initialized = false;
        console.log('[ToolUpgradeSystem] Disposed.');
    }
}
