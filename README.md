# Trip Canvas

Trip Canvas は、行きたい場所の URL、移動、予定、時間、費用、メモをまとめて整理し、旅程として整えていくローカルファーストの旅行プランナーです。  
このリポジトリには、GitHub 公開、Vercel デプロイ、Search Console、GA4、AdSense 申請まで進めやすい公開向けの土台が入っています。

## 追加済みの公開向け機能

- `app/robots.ts` による `robots.txt`
- `app/sitemap.ts` による `sitemap.xml`
- `app/manifest.ts` による Web Manifest
- `app/ads.txt/route.ts` による `ads.txt`
- `privacy` / `terms` / `contact` ページ
- ルートレイアウトへの GA4 / AdSense 差し込み
- Search Console 用の verification meta 対応
- 公開向けフッターとトップ説明の強化
- `plans` と `trips/[tripId]` の `noindex`

## ローカル開発

```bash
npm install
copy .env.example .env.local
npm run dev
```

ブラウザで `http://localhost:3000` を開いて確認してください。

## 環境変数

`.env.example` を `.env.local` にコピーして使います。

| 変数名 | 役割 | 必須度 |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | 本番の公開 URL。canonical / sitemap / robots / metadataBase に使います。 | 本番では必須 |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | GA4 の測定 ID (`G-XXXXXXXXXX`) | GA4 を使うなら必須 |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Search Console の HTML タグ検証コード | Search Console を meta タグで検証するなら必須 |
| `NEXT_PUBLIC_ADSENSE_CLIENT_ID` | AdSense の publisher ID (`ca-pub-...`) | AdSense を使うなら必須 |
| `ADSENSE_ADS_TXT_LINE` | 独自の `ads.txt` 行。未設定でも `NEXT_PUBLIC_ADSENSE_CLIENT_ID` から自動生成されます。 | 任意 |

お問い合わせは、サイト内の Google フォーム導線を使う構成です。

## コード上の反映先

- GA4: `src/components/analytics/site-scripts.tsx`
- AdSense スクリプト / meta: `src/app/layout.tsx`
- `ads.txt`: `src/app/ads.txt/route.ts`
- `robots.txt`: `src/app/robots.ts`
- `sitemap.xml`: `src/app/sitemap.ts`
- `manifest.webmanifest`: `src/app/manifest.ts`
- 公開向けページ: `src/app/privacy`, `src/app/terms`, `src/app/contact`

## 公開までの順番

### 1. GitHub に上げる

`.env.local` はコミットしないようにしつつ、通常通り push します。

```bash
git status
git add .
git commit -m "Prepare site for public launch"
```

GitHub 側で空のリポジトリを作り、URL を取得したら:

```bash
git remote add origin https://github.com/YOUR_NAME/YOUR_REPO.git
git branch -M main
git push -u origin main
```

### 2. Vercel で公開する

1. Vercel にログイン
2. `Add New` → `Project`
3. GitHub リポジトリを選択して `Import`
4. Framework Preset は Next.js のままで OK
5. `Environment Variables` に `.env.example` の値を入れる
6. `Deploy`

最初は最低でも次を入れるのがおすすめです。

- `NEXT_PUBLIC_SITE_URL`

GA4 や AdSense は、公開後に追加しても問題ありません。

### 3. 本番 URL を確定する

公開 URL が決まったら `NEXT_PUBLIC_SITE_URL` をその値に合わせて更新してください。

例:

```env
NEXT_PUBLIC_SITE_URL=https://tripcanvas.example.com
```

この値は以下に使われます。

- canonical
- Open Graph の URL 基準
- `robots.txt`
- `sitemap.xml`

### 4. Search Console を設定する

1. Search Console で `URL prefix` プロパティを追加
2. 公開 URL を入力
3. 検証方法で `HTML タグ` を選ぶ
4. `content="..."` の値だけをコピー
5. Vercel の環境変数 `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` に設定
6. 再デプロイ
7. Search Console に戻って `確認`

このコードでは、verification meta は `layout.tsx` の metadata に自動で入ります。

### 5. GA4 を設定する

1. Google Analytics でアカウントを作成
2. GA4 プロパティを作成
3. `Data Streams` で `Web` を追加
4. 測定 ID (`G-XXXXXXXXXX`) を取得
5. Vercel の環境変数 `NEXT_PUBLIC_GA_MEASUREMENT_ID` に設定
6. 再デプロイ
7. GA4 の `Realtime` レポートでアクセスを確認

### 6. AdSense 申請前の確認

次の状態にしておくのがおすすめです。

- サイトが一般公開されている
- ログインなしで閲覧できる
- トップページにサービス説明がある
- `privacy` / `terms` / `contact` が見られる
- エラーや未完成表示が目立ちすぎない

### 7. AdSense を接続して申請する

1. AdSense にログイン
2. `Sites` で新しいサイトを追加
3. 公開 URL を登録
4. Publisher ID (`ca-pub-...`) を確認
5. Vercel の環境変数 `NEXT_PUBLIC_ADSENSE_CLIENT_ID` に設定
6. 再デプロイ
7. `https://YOUR_DOMAIN/ads.txt` が開けることを確認
8. AdSense 側で確認チェックを進めて `Request review`

このコードでは以下が自動で入ります。

- AdSense の script
- `<meta name="google-adsense-account" ...>`
- `ads.txt`

## デプロイ前チェックリスト

- [ ] `NEXT_PUBLIC_SITE_URL` を本番 URL にした
- [ ] `privacy` / `terms` / `contact` が表示できる
- [ ] `robots.txt` と `sitemap.xml` が開ける
- [ ] Search Console の verification を設定した
- [ ] GA4 の `Realtime` で計測を確認した
- [ ] AdSense 用に `google-adsense-account` と `ads.txt` を確認した

---

次に相性がいいのは、`OGP 画像の追加`、`404 ページの整備`、`手動 AdSense 枠の配置` です。
