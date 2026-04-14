import { resources, JsonAsset } from 'cc';

/**
 * リソースローダーユーティリティ
 * JSON データなどのリソースを読み込むヘルパー
 */
export class ResourceLoader {

    /**
     * JSON ファイルを読み込む
     * @param path リソースパス（resources フォルダ内の相対パス）
     * @returns JSON データ、またはnull
     */
    public static loadJSON<T = any>(path: string): Promise<T | null> {
        return new Promise((resolve) => {
            resources.load(path, JsonAsset, (err, asset) => {
                if (err) {
                    console.error(`[ResourceLoader] JSONの読み込みに失敗: ${path}`, err);
                    resolve(null);
                    return;
                }

                if (asset && asset.json) {
                    console.log(`[ResourceLoader] JSON読み込み成功: ${path}`);
                    resolve(asset.json as T);
                } else {
                    console.warn(`[ResourceLoader] JSONが空です: ${path}`);
                    resolve(null);
                }
            });
        });
    }

    /**
     * 複数のJSONファイルを読み込む
     * @param paths リソースパスの配列
     * @returns JSON データの配列
     */
    public static async loadMultipleJSON<T = any>(paths: string[]): Promise<T[]> {
        const promises = paths.map(path => this.loadJSON<T>(path));
        const results = await Promise.all(promises);
        return results.filter(result => result !== null) as T[];
    }
}
