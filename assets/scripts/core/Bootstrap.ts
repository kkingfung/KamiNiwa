import { _decorator, Component, director, game } from 'cc';
const { ccclass, property } = _decorator;

/**
 * ゲーム起動・初期化スクリプト
 * このスクリプトは最初のシーンに配置し、GameManagerを初期化します
 */
@ccclass('Bootstrap')
export class Bootstrap extends Component {

    @property({ type: Boolean, tooltip: 'デバッグログを有効にする' })
    public enableDebugLogs: boolean = true;

    @property({ type: String, tooltip: 'ゲームシーンの名前' })
    public gameSceneName: string = 'MainGame';

    /**
     * 起動時に実行
     */
    async onLoad() {
        console.log('[Bootstrap] ゲームを起動しています...');

        // ゲームを永続化（シーン切り替えで破棄されない）
        game.addPersistRootNode(this.node);

        // デバッグ設定
        if (this.enableDebugLogs) {
            console.log('[Bootstrap] デバッグモード有効');
        }

        // GameManagerが子ノードとして存在することを確認
        await this.initializeGame();
    }

    /**
     * ゲーム初期化
     */
    private async initializeGame(): Promise<void> {
        console.log('[Bootstrap] ゲームシステムを初期化中...');

        // GameManagerは自動的に初期化されます（GameManager.tsのonLoad参照）
        // ここでは追加の初期化が必要な場合に使用

        console.log('[Bootstrap] 初期化完了！');

        // 少し待ってからメインゲームシーンをロード（オプション）
        // this.scheduleOnce(() => {
        //     director.loadScene(this.gameSceneName);
        // }, 1.0);
    }

    /**
     * デバッグ情報を表示
     */
    public showDebugInfo(): void {
        if (!this.enableDebugLogs) return;

        console.log('=== Game Debug Info ===');
        console.log(`Scene: ${director.getScene()?.name}`);
        console.log(`FPS: ${game.frameRate}`);
        console.log('======================');
    }
}
