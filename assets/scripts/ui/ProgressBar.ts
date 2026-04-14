import { _decorator, Component, Sprite, Label, Color, UITransform, math } from 'cc';

const { ccclass, property } = _decorator;

/**
 * プログレスバー
 * 進行状況を視覚的に表示する汎用コンポーネント
 */
@ccclass('ProgressBar')
export class ProgressBar extends Component {

    @property(Sprite)
    public backgroundSprite: Sprite | null = null;

    @property(Sprite)
    public fillSprite: Sprite | null = null;

    @property(Label)
    public progressLabel: Label | null = null;

    @property({ type: Boolean, tooltip: 'パーセンテージを表示する' })
    public showPercentage: boolean = true;

    @property({ tooltip: '進行状況 (0.0 - 1.0)' })
    private _progress: number = 0;

    @property({ tooltip: 'アニメーション速度 (0 = 即座に変更)' })
    public animationSpeed: number = 2.0;

    @property(Color)
    public fillColor: Color = new Color(0, 255, 0, 255); // デフォルト: 緑

    @property(Color)
    public backgroundColor: Color = new Color(50, 50, 50, 255); // デフォルト: ダークグレー

    private _targetProgress: number = 0;
    private _maxWidth: number = 0;

    onLoad() {
        this.initializeProgressBar();
    }

    start() {
        this.updateProgressBar();
    }

    /**
     * プログレスバーを初期化
     */
    private initializeProgressBar(): void {
        // 色を設定
        if (this.backgroundSprite) {
            this.backgroundSprite.color = this.backgroundColor;
        }

        if (this.fillSprite) {
            this.fillSprite.color = this.fillColor;

            // 最大幅を取得
            const fillTransform = this.fillSprite.node.getComponent(UITransform);
            if (fillTransform) {
                this._maxWidth = fillTransform.width;
            }
        }
    }

    update(dt: number) {
        // アニメーション付きで進行状況を更新
        if (this.animationSpeed > 0 && Math.abs(this._progress - this._targetProgress) > 0.001) {
            this._progress = math.lerp(this._progress, this._targetProgress, dt * this.animationSpeed);
            this.updateProgressBar();
        }
    }

    /**
     * 進行状況を設定 (0.0 - 1.0)
     */
    public setProgress(value: number): void {
        this._targetProgress = math.clamp01(value);

        // アニメーションが無効な場合は即座に反映
        if (this.animationSpeed <= 0) {
            this._progress = this._targetProgress;
            this.updateProgressBar();
        }
    }

    /**
     * 進行状況をパーセンテージで設定 (0 - 100)
     */
    public setProgressPercentage(percentage: number): void {
        this.setProgress(percentage / 100);
    }

    /**
     * 現在の進行状況を取得 (0.0 - 1.0)
     */
    public getProgress(): number {
        return this._progress;
    }

    /**
     * 現在の進行状況をパーセンテージで取得 (0 - 100)
     */
    public getProgressPercentage(): number {
        return this._progress * 100;
    }

    /**
     * プログレスバーの表示を更新
     */
    private updateProgressBar(): void {
        // フィルスプライトの幅を更新
        if (this.fillSprite) {
            const fillTransform = this.fillSprite.node.getComponent(UITransform);
            if (fillTransform) {
                fillTransform.width = this._maxWidth * this._progress;
            }
        }

        // ラベルを更新
        if (this.progressLabel && this.showPercentage) {
            const percentage = Math.floor(this._progress * 100);
            this.progressLabel.string = `${percentage}%`;
        }
    }

    /**
     * フィル色を変更
     */
    public setFillColor(color: Color): void {
        this.fillColor = color;
        if (this.fillSprite) {
            this.fillSprite.color = color;
        }
    }

    /**
     * 背景色を変更
     */
    public setBackgroundColor(color: Color): void {
        this.backgroundColor = color;
        if (this.backgroundSprite) {
            this.backgroundSprite.color = color;
        }
    }

    /**
     * プログレスバーをリセット
     */
    public reset(): void {
        this._progress = 0;
        this._targetProgress = 0;
        this.updateProgressBar();
    }

    /**
     * 完了状態にする
     */
    public complete(): void {
        this.setProgress(1.0);
    }

    /**
     * 完了しているかチェック
     */
    public isComplete(): boolean {
        return this._progress >= 1.0;
    }

    /**
     * ラベルテキストをカスタム設定
     */
    public setLabelText(text: string): void {
        if (this.progressLabel) {
            this.progressLabel.string = text;
        }
    }

    /**
     * 時間ベースの進行状況を設定
     * @param currentTime 現在時刻（ミリ秒）
     * @param startTime 開始時刻（ミリ秒）
     * @param endTime 終了時刻（ミリ秒）
     */
    public setTimeBasedProgress(currentTime: number, startTime: number, endTime: number): void {
        const duration = endTime - startTime;
        const elapsed = currentTime - startTime;

        if (duration <= 0) {
            this.setProgress(1.0);
            return;
        }

        const progress = elapsed / duration;
        this.setProgress(progress);

        // 残り時間をラベルに表示
        if (this.progressLabel && !this.showPercentage) {
            const remaining = Math.max(0, endTime - currentTime);
            const remainingSeconds = Math.ceil(remaining / 1000);
            this.setLabelText(this.formatTime(remainingSeconds));
        }
    }

    /**
     * 秒数を mm:ss 形式にフォーマット
     */
    private formatTime(seconds: number): string {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    /**
     * プリセット: 成功（緑）
     */
    public applySuccessStyle(): void {
        this.setFillColor(new Color(0, 255, 0, 255));
    }

    /**
     * プリセット: 警告（黄色）
     */
    public applyWarningStyle(): void {
        this.setFillColor(new Color(255, 255, 0, 255));
    }

    /**
     * プリセット: 危険（赤）
     */
    public applyDangerStyle(): void {
        this.setFillColor(new Color(255, 0, 0, 255));
    }

    /**
     * プリセット: 情報（青）
     */
    public applyInfoStyle(): void {
        this.setFillColor(new Color(0, 100, 255, 255));
    }
}
