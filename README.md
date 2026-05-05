# Kusunoki Garden (楠木邸の神庭)

**神の庭付き楠木邸** と **どうぶつの森** にインスパイアされた、癒し系ライフシミュレーションゲーム

## 🎮 ゲーム概要

神聖な庭園の管理人となり、さまざまな神様や精霊を迎え入れるゲームです。
釣りをしたり、虫を捕まえたり、庭を飾ったり、神様と親交を深めたりしながら、
穏やかな日常を楽しみます。

### コアピラー
1. **穏やかな日常ルーティン** - プレッシャーのないリラックスした活動
2. **神様との出会い** - 様々な神様・精霊との友情
3. **コレクション＆発見** - 魚・虫・アーティファクトを集める
4. **クリエイティブ表現** - 庭園を自由にデコレーション
5. **キャラクター関係** - 神様との深い絆

## 🛠️ 技術スタック

- **エンジン**: Cocos Creator 3.x
- **言語**: TypeScript
- **プラットフォーム**: Web (HTML5) + Mobile (iOS/Android)

## 📁 プロジェクト構成

```
KusunokiGarden/
├── assets/
│   ├── scenes/              # ゲームシーン
│   ├── scripts/             # TypeScript コード
│   │   ├── core/            # コアシステム
│   │   │   ├── EventManager.ts       # イベント管理
│   │   │   ├── DataManager.ts        # データ管理・セーブ/ロード
│   │   │   ├── GameManager.ts        # ゲームメインループ
│   │   │   └── TimeManager.ts        # 時間・季節・天気
│   │   ├── systems/         # ゲームシステム
│   │   │   ├── FishingSystem.ts      # 釣りシステム
│   │   │   ├── BugCatchingSystem.ts  # 虫捕りシステム
│   │   │   ├── GodCollectionSystem.ts # 神訪問システム
│   │   │   ├── OfferingSystem.ts     # 供物システム
│   │   │   ├── GardenSystem.ts       # 庭園システム
│   │   │   ├── DialogueSystem.ts     # ダイアログシステム
│   │   │   ├── QuestSystem.ts        # クエストシステム
│   │   │   ├── MuseumSystem.ts       # 博物館システム
│   │   │   ├── ShopSystem.ts         # ショップシステム
│   │   │   └── DecorationSystem.ts   # 装飾配置システム
│   │   ├── models/          # データモデル
│   │   │   ├── PlayerData.ts         # プレイヤーデータ
│   │   │   ├── GodData.ts            # 神データ
│   │   │   ├── CollectibleData.ts    # 採集物データ
│   │   │   ├── OfferingData.ts       # 供物データ
│   │   │   ├── GardenTileData.ts     # 庭園タイルデータ
│   │   │   ├── DialogueData.ts       # ダイアログデータ
│   │   │   ├── QuestData.ts          # クエストデータ
│   │   │   └── ShopItemData.ts       # ショップアイテムデータ
│   │   ├── ui/              # UIコントローラー
│   │   │   ├── UIManager.ts          # UI画面管理
│   │   │   ├── HUDController.ts      # HUD表示
│   │   │   ├── InventoryController.ts # インベントリUI
│   │   │   └── DialogueUIController.ts # ダイアログUI
│   │   └── utils/           # ユーティリティ関数
│   ├── resources/           # ゲームデータ (JSON設定)
│   ├── textures/            # スプライト・画像
│   └── prefabs/             # 再利用可能なゲームオブジェクト
├── settings/                # プロジェクト設定
├── GAME_DESIGN.md          # ゲームデザインドキュメント
├── README.md               # このファイル
└── package.json
```

## ✅ 実装済み機能

### コアシステム
- ✅ **EventManager** - パブリッシュ/サブスクライブイベントシステム
- ✅ **DataManager** - セーブ/ロード、ゲームデータベース管理
- ✅ **GameManager** - ゲームループ、システム管理
- ✅ **TimeManager** - 時間の流れ、季節、天気システム

### ゲームシステム
- ✅ **FishingSystem** - 釣りミニゲーム
  - 魚の出現条件（季節、時間、天気、場所）
  - 釣りミニゲーム（食いつき、リール）
  - 難易度システム
- ✅ **BugCatchingSystem** - 虫捕りシステム
  - 虫のスポーン・移動AI
  - 警戒システム（プレイヤーに気づいて逃げる）
  - 捕獲判定
- ✅ **GodCollectionSystem** - 神訪問システム
  - 神の出現・訪問スケジューリング
  - 友好度システム
  - 訪問報酬（PP、Divine Essence）
  - サンプル神データ（白銀、瑞希、ちび精霊）
- ✅ **OfferingSystem** - 供物クラフト・提供
  - クラフトキュー（時間ベース）
  - リソース消費・検証
  - 神への供物提供
  - サンプル供物（団子、餅、清水、花）
- ✅ **GardenSystem** - 庭園管理
  - グリッドベースタイル管理（10x10）
  - 植物の種まき・水やり・収穫
  - 植物成長システム（4段階）
  - 汚染レベル追跡
  - 庭園拡張機能
- ✅ **PurificationSystem** - 浄化システム
  - アクティブPP生成（1.0 PP/秒）
  - アイドル/オフラインPP計算（最大24時間）
  - アップグレードシステム（指数コスト）
  - ボーナスPP（神の訪問、供物）
  - 浄化レベル計算（0-100）
- ✅ **DialogueSystem** - 神様との会話システム
  - 会話ツリー
  - 選択肢と分岐
  - 条件付きダイアログ（友好度、季節など）
  - サンプルダイアログデータ
- ✅ **QuestSystem** - クエスト・デイリータスク
  - デイリークエスト（3つ/日）
  - 神からのリクエスト
  - 目標追跡（魚釣り、虫捕り、クラフトなど）
  - 報酬システム（経験値、コイン、アイテム、友好度）
- ✅ **MuseumSystem** - コレクションブック・博物館
  - 発見済み採集物の追跡
  - カテゴリ別統計（魚、虫、神）
  - レアリティ別統計
  - 実績システム
  - 寄贈機能
- ✅ **ShopSystem** - 行商人・ショップ
  - 訪問行商人（週2回）
  - 動的在庫生成（季節・レベル・レアリティ考慮）
  - 売買システム
  - 常設ショップ（基本素材）
- ✅ **DecorationSystem** - 装飾配置システム
  - グリッドベース配置
  - 回転機能
  - 移動・削除機能
  - 配置検証（衝突、制限エリア）
  - セーブ/ロード対応
- ✅ **TutorialSystem** - チュートリアルシステム
  - 初回プレイヤー判定
  - 11種類のチュートリアルステップ
  - イベント駆動トリガー
  - スキップ機能
  - セーブ/ロード対応

### データモデル
- ✅ **PlayerData** - プレイヤー進行状況、インベントリ、統計
- ✅ **GodData** - 神の情報、性格、好み
- ✅ **CollectibleData** - 魚・虫などの採集物
- ✅ **OfferingData** - 供物のレシピと効果
- ✅ **GardenTileData** - 庭園タイルの状態
- ✅ **DialogueData** - ダイアログツリー、選択肢
- ✅ **QuestData** - クエスト目標、報酬、条件
- ✅ **ShopItemData** - ショップアイテム、価格、在庫

### UIシステム
- ✅ **UIManager** - 画面遷移・状態管理
  - 画面スタック管理
  - 履歴機能（戻るボタン）
- ✅ **HUDController** - ゲーム中のHUD表示
  - プレイヤー情報（レベル、通貨）
  - 時間・季節・天気表示
  - 通知システム
- ✅ **InventoryController** - インベントリUI
  - カテゴリタブ切り替え
  - アイテム詳細表示
  - アイテム使用・売却
- ✅ **DialogueUIController** - 会話UI
  - テキストタイピングアニメーション
  - 選択肢表示
  - 神様ポートレート
- ✅ **MuseumUIController** - 博物館UI
  - コレクションブック表示
  - カテゴリタブ
  - 統計表示
- ✅ **ShopUIController** - ショップUI
  - アイテムリスト
  - 売買インターフェース
- ✅ **QuestLogUIController** - クエストログUI
  - アクティブクエストリスト
  - 進捗バー
- ✅ **CraftingUIController** - クラフトUI
  - レシピリスト
  - 素材確認
- ✅ **GardenEditorUIController** - 庭園編集UI
  - 装飾品配置モード
  - グリッドスナップ
- ✅ **TutorialUIController** - チュートリアルUI
  - メッセージパネル
  - ハイライトオーバーレイ

### ゲームデータ（サンプル）
- ✅ 3種類の魚（錦鯉の霊、金鯉、龍魚）
- ✅ 3種類の虫（月光蝶、聖甲虫、蛍の霊）
- ✅ 3種類の神（山神、河神、森精霊）
- ✅ 4種類の供物（団子、餅、清水、花）

## 🚧 未実装機能

### ✅ 完了済み（Phase 1-3）
- ✅ **Phase 1: プロジェクト修復**
  - ✅ GameManagerの修正
  - ✅ ビルドエラーの解消
- ✅ **Phase 2: コアシステム実装**
  - ✅ GodData.ts と OfferingData.ts の作成
  - ✅ GodCollectionSystem の実装
  - ✅ OfferingSystem の実装
- ✅ **Phase 3: サブシステム実装**
  - ✅ GardenSystem の実装
  - ✅ PurificationSystem の実装
  - ✅ GameManagerへの統合完了

### 次のステップ（優先度順）
- [ ] **P0: シーン作成** ⭐ 次のステップ
  - [ ] 全10シーンの作成（Bootstrapパターン使用）
  - [ ] UI自動生成の確認
  - [ ] シーン遷移テスト
  - 📘 詳細: **COMPLETE_SCENE_GUIDE.md** 参照
- [ ] **P1: ビジュアル・3Dモデル**
  - [ ] 神様のキャラクターモデル/スプライト
  - [ ] 魚・虫のモデル/アニメーション
  - [ ] 庭園タイル・装飾品のプレハブ
- [ ] **P2: 残りのシステム**
  - [ ] Foraging & Gathering System（採集システム）
  - [ ] Tool Upgrade System（ツールアップグレード）
  - [ ] Player Customization System（プレイヤーカスタマイズ）
  - [ ] House Customization System（家カスタマイズ）

詳細は `IMPLEMENTATION_STATUS.md` を参照してください。

### 将来の実装
- [ ] 季節イベント（桜祭り、蛍の夜、収穫祭、雪祭り）
- [ ] プレイヤーカスタマイズ（見た目、家）
- [ ] 音楽・効果音システム
- [ ] ソーシャル機能（友達の庭を訪問）
- [ ] 実績システム
- [ ] より多くの神様（15-20種類）
- [ ] より多くの採集物（100+種類）

## 🎯 使い方

### 開発環境セットアップ

1. **Cocos Creator 3.8+** をインストール
2. プロジェクトを開く:
   ```
   File → Open Project → KusunokiGarden フォルダを選択
   ```
3. メインシーンを開く（まだ作成していない場合は新規作成）
4. プロジェクトを実行

### 開発を始める

#### 1. シーンの作成 ⭐ 次のステップ

全10シーンをBootstrapパターンで作成します。

**📘 詳細ガイド**: `COMPLETE_SCENE_GUIDE.md` を参照

**クイックスタート** (最小構成 - 20分):
1. **Startup** シーン - ゲーム起動・初期化
2. **MainMenu** シーン - タイトル画面
3. **Garden** シーン - メインゲーム

各シーンの構造:
```
Scene
├── Main Camera (デフォルト)
└── Canvas
    └── BootstrapNode
        └── [Bootstrap Component]
```

**重要**: UIは手動で作成不要！RuntimeUIBuilderが自動生成します。

#### 2. 3Dモデル/スプライトの追加

`assets/textures/` にアセットを配置:
- `gods/` - 神様のスプライト
- `fish/` - 魚のアイコン・モデル
- `bugs/` - 虫のアイコン・モデル
- `items/` - アイテムアイコン

### コードの使用例

#### 釣りを開始

```typescript
import { GameManager } from './core/GameManager';

// GameManager経由でFishingSystemにアクセス
const fishingSystem = GameManager.instance.fishingSystem;

// 釣りを開始
fishingSystem.startFishing('pond');

// プレイヤーがボタンを押したら
fishingSystem.pullReel();
```

#### 虫を捕まえる

```typescript
import { GameManager } from './core/GameManager';

const bugSystem = GameManager.instance.bugCatchingSystem;

// プレイヤー位置を更新
bugSystem.updatePlayerPosition(playerPosition);

// 近くの虫を取得
const nearbyBugs = bugSystem.getNearbyBugs(playerPosition, 5);

// 虫を捕まえる
if (nearbyBugs.length > 0) {
    bugSystem.tryCaptureBug(nearbyBugs[0].id);
}
```

#### 時間を取得

```typescript
import { TimeManager } from './core/TimeManager';

const time = TimeManager.instance;

console.log(`現在時刻: ${time.getTimeString()}`);
console.log(`季節: ${time.getSeason()}`);
console.log(`天気: ${time.getWeather()}`);

if (time.isNight()) {
    console.log('夜です');
}
```

#### イベントリスニング

```typescript
import { EventManager } from './core/EventManager';

// 魚を釣り上げた時
EventManager.instance.on('fishing_caught', (data) => {
    console.log(`${data.fish.nameJP} を釣り上げました！`);
}, this);

// 神が訪問した時
EventManager.instance.on('god_arrived', (god) => {
    console.log(`${god.nameJP} が訪れました`);
}, this);
```

## 📚 参考ドキュメント

- **GAME_DESIGN.md** - 詳細なゲームデザインドキュメント
- **IMPLEMENTATION_STATUS.md** - 実装状況レポート（必読！）
- **QUICK_START.md** - クイックスタートガイド
- **COMPLETE_SCENE_GUIDE.md** - 全10シーン作成ガイド（詳細版）⭐ NEW
- **SCENE_QUICK_REFERENCE.md** - シーン作成クイックリファレンス ⭐ NEW
- **SAVE_LOAD_SYSTEM.md** - セーブ/ロードシステム詳細
- [Cocos Creator ドキュメント](https://docs.cocos.com/creator/3.8/manual/ja/)
- [TypeScript ドキュメント](https://www.typescriptlang.org/docs/)

## 🎨 アートスタイル

### 推奨アートスタイル
- **キュートな和風**: やわらかい色、ちびキャラ
- **自然テーマ**: 緑、暖かい土色
- **季節パレット**:
  - 春: 桜ピンク
  - 夏: 明るい青
  - 秋: オレンジ・赤
  - 冬: 白・青

### UI
- 伝統的な和柄
- 丸みを帯びたコーナー
- 書道フォント（オプション）

## 🔊 オーディオ

### BGM
- 和楽器（琴、尺八、太鼓）
- 時間・季節・天気で変化

### 効果音
- 自然音（鳥、風、水）
- 優しいチャイム（インタラクション）
- かわいい音（採集）

## 📝 ライセンス

ファンゲームプロジェクト - 教育目的のみ
オリジナルIP「神の庭付き楠木邸」の権利は原作者に帰属します。

## 🤝 貢献

このプロジェクトは個人開発プロジェクトです。

---

**最終更新**: 2026-04-18
**バージョン**: 0.3.0-alpha
**ステータス**: シーン作成準備完了（✅ 全コードシステム実装済み - シーン作成のみ）
**次のステップ**: COMPLETE_SCENE_GUIDE.md を参照してシーン作成
