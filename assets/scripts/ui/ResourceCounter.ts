import { _decorator, Component, Label, Sprite, tween, Vec3, Color } from 'cc';

const { ccclass, property } = _decorator;

/**
 * リソースカウンター
 * リソースの増減をアニメーション付きで表示
 */
@ccclass('ResourceCounter')
export class ResourceCounter extends Component {

    @property(Label)
    public countLabel: Label | null = null;

    @property(Label)
    public nameLabel: Label | null = null;

    @property(Sprite)
    public iconSprite: Sprite | null = null;

    @property({ tooltip: 'カウントアップアニメーション速度' })
    public animationDuration: number = 0.5;

    @property({ tooltip: '増加時のパルスアニメーション' })
    public enablePulseAnimation: boolean = true;

    @property({ tooltip: '増加時のカラーフラッシュ' })
    public enableColorFlash: boolean = true;

    @property(Color)
    public increaseColor: Color = new Color(0, 255, 0, 255); // 緑

    @property(Color)
    public decreaseColor: Color = new Color(255, 0, 0, 255); // 赤

    @property(Color)
    public normalColor: Color = new Color(255, 255, 255, 255); // 白

    private _currentValue: number = 0;
    private _targetValue: number = 0;
    private _isAnimating: boolean = false;

    onLoad() {
        this.updateDisplay();
    }

    /**
     * リソース名を設定
     */
    public setName(name: string): void {
        if (this.nameLabel) {
            this.nameLabel.string = name;
        }
    }

    /**
     * 現在値を設定（アニメーションなし）
     */
    public setValue(value: number): void {
        this._currentValue = value;
        this._targetValue = value;
        this.updateDisplay();
    }

    /**
     * 目標値を設定（アニメーション付き）
     */
    public setValueAnimated(newValue: number): void {
        const oldValue = this._currentValue;
        this._targetValue = newValue;

        if (this._isAnimating) {
            // 既にアニメーション中の場合は即座に更新
            this._currentValue = newValue;
            this.updateDisplay();
            return;
        }

        this._isAnimating = true;

        // カウントアップ/ダウンアニメーション
        this.animateCount(oldValue, newValue);

        // 増加/減少に応じたエフェクト
        if (newValue > oldValue) {
            this.playIncreaseEffect();
        } else if (newValue < oldValue) {
            this.playDecreaseEffect();
        }
    }

    /**
     * 値を追加（増減）
     */
    public addValue(amount: number): void {
        const newValue = this._currentValue + amount;
        this.setValueAnimated(newValue);
    }

    /**
     * 現在値を取得
     */
    public getValue(): number {
        return this._currentValue;
    }

    /**
     * カウントアニメーション
     */
    private animateCount(from: number, to: number): void {
        const counter = { value: from };

        tween(counter)
            .to(this.animationDuration, { value: to }, {
                onUpdate: () => {
                    this._currentValue = Math.floor(counter.value);
                    this.updateDisplay();
                }
            })
            .call(() => {
                this._currentValue = to;
                this._isAnimating = false;
                this.updateDisplay();
            })
            .start();
    }

    /**
     * 表示を更新
     */
    private updateDisplay(): void {
        if (this.countLabel) {
            this.countLabel.string = this.formatNumber(this._currentValue);
        }
    }

    /**
     * 数値をフォーマット（千の位にカンマ）
     */
    private formatNumber(value: number): string {
        return value.toLocaleString();
    }

    /**
     * 増加エフェクトを再生
     */
    private playIncreaseEffect(): void {
        if (this.enablePulseAnimation && this.countLabel) {
            this.playPulseAnimation();
        }

        if (this.enableColorFlash && this.countLabel) {
            this.playColorFlash(this.increaseColor);
        }
    }

    /**
     * 減少エフェクトを再生
     */
    private playDecreaseEffect(): void {
        if (this.enablePulseAnimation && this.countLabel) {
            this.playPulseAnimation();
        }

        if (this.enableColorFlash && this.countLabel) {
            this.playColorFlash(this.decreaseColor);
        }
    }

    /**
     * パルスアニメーション
     */
    private playPulseAnimation(): void {
        if (!this.countLabel) return;

        const originalScale = this.countLabel.node.scale.clone();
        const pulseScale = originalScale.clone().multiplyScalar(1.2);

        tween(this.countLabel.node)
            .to(0.1, { scale: pulseScale })
            .to(0.2, { scale: originalScale })
            .start();
    }

    /**
     * カラーフラッシュアニメーション
     */
    private playColorFlash(flashColor: Color): void {
        if (!this.countLabel) return;

        const originalColor = this.normalColor.clone();

        tween(this.countLabel)
            .to(0.1, { color: flashColor })
            .to(0.4, { color: originalColor })
            .start();
    }

    /**
     * プリセット: パーセンテージ表示
     */
    public setValueAsPercentage(value: number): void {
        if (this.countLabel) {
            this.countLabel.string = `${Math.floor(value)}%`;
        }
    }

    /**
     * プリセット: 大きな数値を短縮表示（例: 1.5K, 2.3M）
     */
    public formatLargeNumber(value: number): string {
        if (value >= 1000000) {
            return (value / 1000000).toFixed(1) + 'M';
        } else if (value >= 1000) {
            return (value / 1000).toFixed(1) + 'K';
        } else {
            return value.toString();
        }
    }

    /**
     * プリセット: 時間表示（秒を mm:ss 形式）
     */
    public setValueAsTime(seconds: number): void {
        if (this.countLabel) {
            const mins = Math.floor(seconds / 60);
            const secs = seconds % 60;
            this.countLabel.string = `${mins}:${secs.toString().padStart(2, '0')}`;
        }
    }

    /**
     * プリセット: 分数表示（例: 5/10）
     */
    public setValueAsFraction(current: number, max: number): void {
        if (this.countLabel) {
            this.countLabel.string = `${current}/${max}`;
        }
    }

    /**
     * プリセット: 小数点表示
     */
    public setValueAsDecimal(value: number, decimalPlaces: number = 1): void {
        if (this.countLabel) {
            this.countLabel.string = value.toFixed(decimalPlaces);
        }
    }

    /**
     * リソースアイコンの可視性を設定
     */
    public setIconVisible(visible: boolean): void {
        if (this.iconSprite) {
            this.iconSprite.node.active = visible;
        }
    }

    /**
     * 全体の可視性を設定
     */
    public setVisible(visible: boolean): void {
        this.node.active = visible;
    }
}
