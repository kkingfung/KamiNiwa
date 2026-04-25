import { _decorator, Vec3 } from 'cc';
import { DataManager } from '../core/DataManager';
import { TimeManager } from '../core/TimeManager';
import { EventManager } from '../core/EventManager';
import { GameManager } from '../core/GameManager';
import { CollectibleData, CollectibleCategory } from '../models/CollectibleData';
import { ToolType } from '../models/ToolData';
const { ccclass } = _decorator;

/**
 * 虫の情報
 */
interface BugInstance {
    id: string;                     // インスタンスID
    collectibleId: string;          // 採集物ID
    position: Vec3;                 // 位置
    moveSpeed: number;              // 移動速度
    moveDirection: Vec3;            // 移動方向
    alertRadius: number;            // 警戒範囲
    fleeSpeed: number;              // 逃げる速度
    isAlarmed: boolean;             // 警戒中か
    spawnTime: number;              // 出現時刻
    despawnTime: number;            // 消滅時刻
}

/**
 * 虫捕りシステム
 * 虫の出現、移動、捕獲を管理
 */
@ccclass('BugCatchingSystem')
export class BugCatchingSystem {
    // 出現中の虫
    private _activeBugs: Map<string, BugInstance> = new Map();

    // 虫の最大数
    private _maxBugs: number = 10;

    // スポーンタイマー
    private _spawnTimer: number = 0;
    private _spawnInterval: number = 5;  // 5秒ごとに新しい虫をスポーン

    // プレイヤー位置（仮）
    private _playerPosition: Vec3 = new Vec3(0, 0, 0);

    // 統計
    private _totalCaught: number = 0;
    private _totalEscaped: number = 0;

    // IDカウンター
    private _nextInstanceId: number = 0;

    /**
     * 初期化
     */
    public initialize(): void {
        console.log('[BugCatchingSystem] 初期化しました');
    }

    /**
     * 更新
     */
    public update(dt: number): void {
        // 虫のスポーン
        this._spawnTimer += dt;
        if (this._spawnTimer >= this._spawnInterval) {
            this.trySpawnBug();
            this._spawnTimer = 0;
        }

        // 虫の移動と消滅チェック
        const currentTime = Date.now();
        const bugsToRemove: string[] = [];

        this._activeBugs.forEach((bug, id) => {
            // 消滅時刻をチェック
            if (currentTime >= bug.despawnTime) {
                bugsToRemove.push(id);
                return;
            }

            // 虫を移動
            this.updateBugMovement(bug, dt);

            // プレイヤーとの距離をチェック
            this.checkPlayerProximity(bug);
        });

        // 消滅した虫を削除
        bugsToRemove.forEach(id => {
            this._activeBugs.delete(id);
            EventManager.instance.emit('bug_despawned', { id });
        });
    }

    /**
     * 虫のスポーンを試みる
     */
    private trySpawnBug(): void {
        if (this._activeBugs.size >= this._maxBugs) {
            return;
        }

        const bug = this.selectBug();
        if (!bug) {
            return;
        }

        this.spawnBug(bug);
    }

    /**
     * 出現可能な虫を選択
     */
    private selectBug(): CollectibleData | null {
        const timeManager = TimeManager.instance;
        const season = timeManager.getSeason();
        const hour = timeManager.getHour();
        const weather = timeManager.getWeather();

        // 全ての虫を取得
        const allBugs = DataManager.instance.getAllCollectibles()
            .filter(c => c.category === CollectibleCategory.BUG);

        // 現在の条件で出現可能な虫をフィルタ
        const availableBugs = allBugs.filter(bug =>
            bug.canSpawnNow(season, hour, weather, 'garden')
        );

        if (availableBugs.length === 0) {
            return null;
        }

        // 出現確率に基づいて選択
        const totalWeight = availableBugs.reduce((sum, bug) =>
            sum + bug.gameSettings.spawnChance, 0
        );

        let roll = Math.random() * totalWeight;

        for (const bug of availableBugs) {
            roll -= bug.gameSettings.spawnChance;
            if (roll <= 0) {
                return bug;
            }
        }

        return availableBugs[0];
    }

    /**
     * 虫をスポーン
     */
    private spawnBug(collectible: CollectibleData): void {
        const instanceId = `bug_${this._nextInstanceId++}`;

        // ランダムな位置にスポーン
        const spawnRadius = 20;
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * spawnRadius;

        const position = new Vec3(
            Math.cos(angle) * distance,
            0,
            Math.sin(angle) * distance
        );

        // 移動方向をランダムに設定
        const dirAngle = Math.random() * Math.PI * 2;
        const moveDirection = new Vec3(
            Math.cos(dirAngle),
            0,
            Math.sin(dirAngle)
        );

        const bug: BugInstance = {
            id: instanceId,
            collectibleId: collectible.id,
            position: position,
            moveSpeed: collectible.gameSettings.speed || 1,
            moveDirection: moveDirection,
            alertRadius: 3,  // 3ユニット
            fleeSpeed: (collectible.gameSettings.speed || 1) * 2,
            isAlarmed: false,
            spawnTime: Date.now(),
            despawnTime: Date.now() + (30000 + Math.random() * 30000),  // 30〜60秒
        };

        this._activeBugs.set(instanceId, bug);

        console.log(`[BugCatchingSystem] ${collectible.nameJP} が出現しました`);

        EventManager.instance.emit('bug_spawned', {
            id: instanceId,
            collectible: collectible,
            position: position,
        });
    }

    /**
     * 虫の移動を更新
     */
    private updateBugMovement(bug: BugInstance, dt: number): void {
        const speed = bug.isAlarmed ? bug.fleeSpeed : bug.moveSpeed;

        // 移動
        bug.position.x += bug.moveDirection.x * speed * dt;
        bug.position.z += bug.moveDirection.z * speed * dt;

        // たまに方向転換
        if (Math.random() < 0.02) {
            const angle = Math.random() * Math.PI * 2;
            bug.moveDirection.set(Math.cos(angle), 0, Math.sin(angle));
        }

        // エリア外に出ないように
        const maxDistance = 25;
        const distFromCenter = Math.sqrt(bug.position.x ** 2 + bug.position.z ** 2);

        if (distFromCenter > maxDistance) {
            // 中心方向に向かせる
            bug.moveDirection.set(-bug.position.x, 0, -bug.position.z);
            bug.moveDirection.normalize();
        }
    }

    /**
     * プレイヤーとの近接チェック
     */
    private checkPlayerProximity(bug: BugInstance): void {
        const distance = Vec3.distance(bug.position, this._playerPosition);

        if (distance < bug.alertRadius && !bug.isAlarmed) {
            // 警戒状態に
            bug.isAlarmed = true;

            // プレイヤーから逃げる方向へ
            const fleeDirection = new Vec3();
            Vec3.subtract(fleeDirection, bug.position, this._playerPosition);
            fleeDirection.normalize();
            bug.moveDirection = fleeDirection;

            console.log(`[BugCatchingSystem] 虫が警戒しました！ (distance: ${distance.toFixed(2)})`);
        }
    }

    /**
     * 虫を捕まえる試み
     */
    public tryCaptureBug(bugInstanceId: string): boolean {
        const bug = this._activeBugs.get(bugInstanceId);
        if (!bug) {
            console.warn('[BugCatchingSystem] 虫が見つかりません');
            return false;
        }

        const collectible = DataManager.instance.getCollectibleById(bug.collectibleId);
        if (!collectible) {
            return false;
        }

        // 装備中の虫取り網を取得
        const equippedNet = GameManager.instance?.toolUpgradeSystem?.getEquippedTool(ToolType.BUG_NET);
        const catchRangeBonus = equippedNet?.stats.catchRangeBonus || 0;
        const catchSpeedBonus = equippedNet?.stats.catchSpeedBonus || 1.0;

        // プレイヤーとの距離をチェック
        const distance = Vec3.distance(bug.position, this._playerPosition);
        const captureRange = 2 + (catchRangeBonus / 10);  // 捕獲可能範囲（ボーナスを適用）

        if (distance > captureRange) {
            console.log('[BugCatchingSystem] 遠すぎます');
            return false;
        }

        // 警戒中の虫は捕まえにくい
        let catchChance = bug.isAlarmed ? 0.3 : 0.8;

        // 虫取り網の速度ボーナスを適用（速度が速いほど捕まえやすい）
        catchChance = Math.min(0.95, catchChance * catchSpeedBonus);

        console.log(`[BugCatchingSystem] 捕獲確率: ${(catchChance * 100).toFixed(1)}% (範囲: ${captureRange.toFixed(1)}m, 速度ボーナス: x${catchSpeedBonus.toFixed(1)})`);

        if (Math.random() < catchChance) {
            this.captureBug(bug, collectible);
            return true;
        } else {
            this.bugEscaped(bug, collectible);
            return false;
        }
    }

    /**
     * 虫を捕獲成功
     */
    private captureBug(bug: BugInstance, collectible: CollectibleData): void {
        this._totalCaught++;

        console.log(`[BugCatchingSystem] 捕まえました！ ${collectible.nameJP}`);

        // インベントリに追加
        const playerData = DataManager.instance.playerData;
        playerData.addToInventory(collectible.id, 1);

        // 統計を更新
        playerData.statistics.totalBugsCaught = (playerData.statistics.totalBugsCaught || 0) + 1;

        // コレクションに追加（初めてなら）
        if (!playerData.discoveredCollectibles.includes(collectible.id)) {
            playerData.discoveredCollectibles.push(collectible.id);

            EventManager.instance.emit('collectible_discovered', {
                collectible: collectible,
                category: CollectibleCategory.BUG,
            });
        }

        EventManager.instance.emit('bug_caught', {
            bug: collectible,
        });

        // 虫を削除
        this._activeBugs.delete(bug.id);
        EventManager.instance.emit('bug_despawned', { id: bug.id });
    }

    /**
     * 虫に逃げられた
     */
    private bugEscaped(bug: BugInstance, collectible: CollectibleData): void {
        this._totalEscaped++;

        console.log(`[BugCatchingSystem] 逃げられました... ${collectible.nameJP}`);

        // 虫を警戒状態にして逃がす
        bug.isAlarmed = true;
        const fleeDirection = new Vec3();
        Vec3.subtract(fleeDirection, bug.position, this._playerPosition);
        fleeDirection.normalize();
        bug.moveDirection = fleeDirection;

        EventManager.instance.emit('bug_escaped', {
            bug: collectible,
        });
    }

    /**
     * プレイヤー位置を更新
     */
    public updatePlayerPosition(position: Vec3): void {
        this._playerPosition.set(position);
    }

    /**
     * 近くの虫を取得
     */
    public getNearbyBugs(position: Vec3, radius: number): BugInstance[] {
        const nearby: BugInstance[] = [];

        this._activeBugs.forEach(bug => {
            const distance = Vec3.distance(bug.position, position);
            if (distance <= radius) {
                nearby.push(bug);
            }
        });

        return nearby;
    }

    /**
     * 全ての虫を取得
     */
    public getAllBugs(): BugInstance[] {
        return Array.from(this._activeBugs.values());
    }

    /**
     * ゲッター
     */
    public getTotalCaught(): number {
        return this._totalCaught;
    }

    public getTotalEscaped(): number {
        return this._totalEscaped;
    }

    /**
     * クリーンアップ
     */
    public dispose(): void {
        this._activeBugs.clear();
        console.log('[BugCatchingSystem] 破棄しました');
    }
}
