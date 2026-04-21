export const APP_LOCALES = ["ja", "en"] as const;

export type AppLocale = (typeof APP_LOCALES)[number];

export const DEFAULT_APP_LOCALE: AppLocale = "ja";

export const APP_LOCALE_STORAGE_KEY = "trip-shiori-locale";

type MessageValue = string;

type MessageValues = Record<string, string | number>;

const messages = {
  ja: {
    "locale.label": "表示言語",
    "locale.ja": "日本語",
    "locale.en": "English",

    "header.tagline": "Travel Planner",
    "header.brand": "Trip Canvas",
    "header.nav.home": "トップ",
    "header.nav.plans": "旅行プラン一覧",

    "home.hero.eyebrow": "Travel Planner",
    "home.hero.title":
      "行きたい場所の整理から、見せやすい旅程づくりまでひとつにまとめる。",
    "home.hero.description":
      "URL、メモ、移動、時間、費用をまとめて整理しながら、旅のアイデア集めから共有しやすい旅程表づくりまで進められるローカルファーストの旅プランナーです。",
    "home.stat.storage.label": "保存方式",
    "home.stat.storage.value": "ブラウザ内に保存",
    "home.stat.purpose.label": "できること",
    "home.stat.purpose.value": "旅程整理と共有用出力",
    "home.stat.style.label": "使いどころ",
    "home.stat.style.value": "旅の下調べから旅程共有まで",

    "plans.meta.title": "旅行プラン一覧",
    "plans.meta.description":
      "保存した旅行プランを一覧で確認し、旅程の編集や出力につなげられるページです。",
    "plans.hero.eyebrow": "Plans",
    "plans.hero.title":
      "保存した旅行プランを見渡して、次の旅程づくりを続ける。",
    "plans.hero.description":
      "保存中のプランを一覧で確認しながら、整えたい旅程へすぐ戻れます。作成したプランはすぐ反映され、カード単位で詳細確認や削除も行えます。",
    "plans.badge.cards": "カード型で一覧表示",
    "plans.badge.mobile": "スマホでも見やすい余白",
    "plans.badge.local": "ローカル保存",

    "tripForm.eyebrow": "Create",
    "tripForm.title": "新しい旅行プランを追加する",
    "tripForm.description":
      "まずはタイトルと旅行先で土台を作り、あとから候補 URL やメモを積み上げていけます。短い旅行でも、行きたい場所の整理だけでも使えます。",
    "tripForm.field.title.label": "タイトル",
    "tripForm.field.title.placeholder": "例: 金沢 週末ひとり旅",
    "tripForm.field.destination.label": "旅行先",
    "tripForm.field.destination.placeholder": "例: 石川県 金沢市",
    "tripForm.field.startDate.label": "開始日",
    "tripForm.field.endDate.label": "終了日",
    "tripForm.required": "必須",
    "tripForm.saveErrorTitle": "保存できませんでした",
    "tripForm.helper":
      "タイトルを入れると保存できます。日付は未定のままでも構いません。",
    "tripForm.submit.idle": "旅行プランを作成",
    "tripForm.submit.loading": "保存中...",

    "tripManager.eyebrow": "Saved Plans",
    "tripManager.title": "旅行プラン一覧",
    "tripManager.description":
      "作成した旅行プランをカードで一覧表示します。行き先、日付、スポット数、最終更新をまとめて確認しながら、必要なプランへすぐ移動できます。",
    "tripManager.countSuffix": "件の旅行プラン",
    "tripManager.listRefreshFailedTitle": "一覧の更新に失敗しました",
    "tripManager.loadFailedTitle": "旅行プランを読み込めませんでした",
    "tripManager.loadFailedMessage":
      "時間をおいてからもう一度お試しください。",
    "tripManager.retry": "再読み込み",
    "tripManager.emptyTitle": "まだ旅行プランはありません",
    "tripManager.emptyDescription":
      "上のフォームから最初の旅行プランを作成すると、ここにカード形式で一覧表示されます。",
    "tripManager.emptyAction": "フォームに戻る",
    "tripManager.validation.titleRequired": "タイトルを入力してください。",
    "tripManager.validation.dateRange":
      "終了日は開始日以降の日付を選択してください。",
    "tripManager.error.load": "旅行プランの読み込みに失敗しました。",
    "tripManager.error.save": "旅行プランの保存に失敗しました。",
    "tripManager.error.delete": "旅行プランの削除に失敗しました。",
    "tripManager.confirm.delete":
      "「{title}」を削除しますか？関連するスポットもあわせて削除されます。",

    "tripCard.spotsPrefix": "スポット",
    "tripCard.updatedPrefix": "最終更新",
    "tripCard.date": "日付",
    "tripCard.spotCount": "スポット数",
    "tripCard.destination": "行き先",
    "tripCard.open": "詳細を開く",
    "tripCard.delete": "削除",
    "tripCard.deleting": "削除中...",

    "tripDetail.meta.title": "旅行プラン詳細",
    "tripDetail.meta.description":
      "旅行しおりアプリの旅行プラン詳細ページです。",
    "tripDetail.backToPlans": "旅行プラン一覧へ戻る",
    "tripDetail.loadFailedTitle": "旅行プランを読み込めませんでした",
    "tripDetail.retry": "読み込みをやり直す",
    "tripDetail.emptyTitle": "旅行プランが見つかりませんでした",
    "tripDetail.emptyDescription":
      "指定された旅行プランは存在しないか、すでに削除されています。旅行プラン一覧から別のしおりを選んでください。",
    "tripDetail.hero.eyebrow": "Travel Canvas",
    "tripDetail.hero.description":
      "{destination} のしおりを、場所・移動・予定を混ぜながら時間つきで組み立てられます。大まかな流れを先に置いて、あとから細部を育てていく使い方を想定しています。",
    "tripDetail.hero.badge.mix": "行きたい場所だけでなく移動も置ける",
    "tripDetail.hero.badge.time": "何時から何時まで滞在するかも記録",
    "tripDetail.summary.title": "旅のまとめ",
    "tripDetail.summary.moves": "移動メモ",
    "tripDetail.summary.plans": "予定ピース",
    "tripDetail.summary.priced": "値段入力済み",
    "tripDetail.summary.estimated": "概算費用",
    "tripDetail.summary.updated": "最終更新",
    "tripDetail.export.idle": "JSONを書き出す",
    "tripDetail.export.loading": "書き出し中...",
    "tripDetail.export.downloaded": "{fileName} をダウンロードしました。",
    "tripDetail.export.missingTrip":
      "旅行プランが見つからないため、エクスポートできません。",
    "tripDetail.export.failed": "JSONのエクスポートに失敗しました。",
    "tripDetail.export.itineraryIdle": "旅程まとめを出力",
    "tripDetail.export.itineraryLoading": "旅程を書き出し中...",
    "tripDetail.export.itineraryDownloaded": "{fileName} をダウンロードしました。",
    "tripDetail.export.itineraryFailed": "旅程出力に失敗しました。",
    "tripDetail.export.generatedAt": "出力日時",
    "tripDetail.export.itineraryEmptyDay": "この日はまだ予定がありません。",
    "tripDetail.stat.dates": "日付",
    "tripDetail.stat.destination": "行き先",
    "tripDetail.stat.pieces": "旅のピース",
    "tripDetail.stat.timed": "時間つき",
    "tripDetail.panel.prep.title": "準備メモ",
    "tripDetail.panel.prep.description":
      "持ち物チェックと予約メモを残しておくと、旅程を組みながら準備も同じ場所で進められます。",
    "tripDetail.panel.add.title": "旅のピース追加",
    "tripDetail.panel.add.description":
      "行きたい場所の URL だけでなく、移動や予定も追加できます。日程タグと時間帯を先に置いて、あとで下の一覧から内容を整える流れです。",
    "tripDetail.panel.board.title": "旅程キャンバス",
    "tripDetail.panel.board.description":
      "旅のピースを大きめのキャンバス上で並べ替えられます。ドラッグで日ごとの列へ移しつつ、カードの間にも差し込んで流れを整えてください。",
    "tripDetail.panel.list.title": "旅のピース一覧",
    "tripDetail.panel.list.description":
      "登録済みの {count} 件を、種類や日程タグで絞り込みながら編集できます。キャンバスで流れを作ったあと、ここで URL・時間・メモを細かく整えられます。",
    "tripDetail.panel.import.title": "JSONインポート",
    "tripDetail.panel.import.description":
      "エクスポートした JSON を読み込み、新しい旅行プランとして取り込みます。現在表示しているプランの内容は変更しません。",
    "tripDetail.emptyPieces.title": "まだ旅のピースがありません",
    "tripDetail.emptyPieces.description":
      "上のフォームから URL スポットや移動、予定を追加してください。",
    "tripDetail.emptyFilter.title": "条件に一致する旅のピースがありません",
    "tripDetail.emptyFilter.description":
      "キーワードや絞り込み条件を見直すか、条件を解除して一覧を表示してください。",
    "tripDetail.import.warningTitle": "上書きではなく新規追加です",
    "tripDetail.import.warningMessage":
      "取り込んだ内容は別の旅行プランとして保存されます。現在開いているプランはそのまま残ります。",
    "tripDetail.import.select": "JSONファイルを選ぶ",
    "tripDetail.import.idle": "新しい旅行プランとして取り込む",
    "tripDetail.import.loading": "取り込み中...",
    "tripDetail.import.none": "ファイルはまだ選択されていません。",
    "tripDetail.import.selected": "選択中: {fileName}",
    "tripDetail.import.open": "取り込んだ旅行プランを開く",
    "tripDetail.import.success":
      "「{title}」を新しい旅行プランとして取り込みました。",
    "tripDetail.import.pickFile":
      "先に取り込むJSONファイルを選択してください。",
    "tripDetail.import.failed": "JSONの取り込みに失敗しました。",
    "tripDetail.error.load": "旅行プランの読み込みに失敗しました。",
    "tripDetail.error.add": "旅のピースの追加に失敗しました。",
    "tripDetail.error.save": "旅のピースの保存に失敗しました。",
    "tripDetail.error.move": "旅程キャンバスへの移動に失敗しました。",
    "tripDetail.error.delete": "旅のピースの削除に失敗しました。",
    "tripDetail.error.tripMissingAdd":
      "旅行プランが見つからないため、追加できません。",
    "tripDetail.error.updateMissing":
      "更新対象の旅のピースが見つかりません。",
    "tripDetail.error.moveMissing":
      "移動対象の旅のピースが見つかりません。",
    "tripDetail.error.deleteMissing":
      "削除対象の旅のピースが見つかりません。",
    "tripDetail.panel.map.title": "旅程プレビュー",
    "tripDetail.panel.map.description":
      "画像のような旅程イメージに近づけるための見た目確認エリアです。アイコンや時間の流れを見ながら、全体の雰囲気を整えられます。",
    "tripDetail.map.emptyTitle": "地図表示できるスポットはまだありません",
    "tripDetail.map.emptyDescription":
      "Google Maps の URL を含むスポットを追加すると、ここに地図プレビューが表示されます。",
    "tripDetail.map.count": "地図候補 {count} 件",
    "tripDetail.map.open": "地図で開く",
    "tripDetail.map.previewTitle": "{title} の地図",
    "tripDetail.map.pinReady": "地図プレビューあり",
    "tripDetail.map.queryOnly": "単独プレビューのみ",
    "tripDetail.map.shortUrl": "短縮URL",
    "tripDetail.map.shortUrlPreviewTitle": "この短縮URLはブラウザで開いて確認します",
    "tripDetail.map.shortUrlPreviewDescription": "maps.app.goo.gl のような短縮URLは埋め込み地図として表示できないことがあります。必要に応じて新しいタブで開いて、展開後の URL を保存してください。",
    "tripDetail.map.notPinned":
      "選択中のスポットは共有地図にはまだピン表示できません。個別プレビューや地図で開く操作を使って確認できます。",
    "tripDetail.map.shortUrlNotice":
      "短縮された Google Maps URL が {count} 件あります。ローカル完結の都合で共有地図のピンには使えないことがあるため、必要なら展開後のURLを保存してください。",
    "tripDetail.map.queryNotice":
      "座標を含まない地図URLが {count} 件あります。これらは個別プレビューはできますが、複数ピンの共有地図には載りません。",
    "tripDetail.map.resolving":
      "短縮された Google Maps URL を展開しています… {count} 件を確認中です。",
    "tripDetail.map.resolveFailed":
      "短縮URLの展開に失敗したスポットがあります。{count} 件は地図表示できませんでした。",
    "tripDetail.map.hint":
      "右側の一覧から気になる場所を選ぶと、ここに地図が切り替わります。短縮URLは新しいタブで開く導線を残しています。",

    "spotQuickAdd.description.spot":
      "行きたい場所の URL を追加すると、あとで詳細を編集したりキャンバスに並べたりできます。",
    "spotQuickAdd.description.move":
      "電車・徒歩・バスなどの移動メモを追加して、日ごとの流れを作れます。",
    "spotQuickAdd.description.plan":
      "時間だけ先に押さえたい予定や、あとで詰めたいメモ的な予定を置けます。",
    "spotQuickAdd.primary.spot": "スポットURL",
    "spotQuickAdd.primary.move": "移動タイトル",
    "spotQuickAdd.primary.plan": "予定タイトル",
    "spotQuickAdd.placeholder.spot": "https://example.com/spot",
    "spotQuickAdd.placeholder.move": "例: 新宿駅から箱根湯本へ移動",
    "spotQuickAdd.placeholder.plan": "例: 朝食 / チェックイン / 海辺を散歩",
    "spotQuickAdd.httpBadge": "http / https",
    "spotQuickAdd.optionalTitle": "タイトル（任意）",
    "spotQuickAdd.optionalUrl": "補足URL（任意）",
    "spotQuickAdd.optionalTitlePlaceholder": "未設定でも追加できます",
    "spotQuickAdd.optionalUrlPlaceholder": "必要なら参考URLを添える",
    "spotQuickAdd.templates": "よく使うテンプレート",
    "spotQuickAdd.templatesDescription":
      "ホテル、移動、食事などの定番ピースを先に置いてから細かく整えられます。",
    "spotQuickAdd.category": "カテゴリ",
    "spotQuickAdd.icon": "アイコン",
    "spotQuickAdd.accentColor": "色",
    "spotQuickAdd.customLabel": "ラベル",
    "spotQuickAdd.customLabelPlaceholder": "例: CHECK IN / BREAK / BOOKED",
    "spotQuickAdd.memo": "ひとことメモ",
    "spotQuickAdd.memoPlaceholder":
      "あとで見返したいメモや移動の補足を入れておけます",
    "spotQuickAdd.panelTitle": "置き先・時間・予算",
    "spotQuickAdd.panelDescription":
      "最初にざっくり日程と時間帯、必要なら値段も決めておくと、下のキャンバスで旅の流れと予算感が見えやすくなります。",
    "spotQuickAdd.dayTag": "日程タグ",
    "spotQuickAdd.start": "開始",
    "spotQuickAdd.end": "終了",
    "spotQuickAdd.price": "値段（任意）",
    "spotQuickAdd.pricePlaceholder": "例: 1200",
    "spotQuickAdd.submit": "キャンバスに追加する",
    "spotQuickAdd.submitting": "追加中...",

    "spotBoard.pill.timeline": "大きめの旅程キャンバス",
    "spotBoard.pill.mix": "場所・移動・予定をまとめて整理",
    "spotBoard.pill.drag": "ドラッグで間に差し込む",
    "spotBoard.autoScrollHint":
      "左右端までドラッグするとキャンバスが自動で横スクロールします。遠い日付へもそのまま移動できます。",
    "spotBoard.unscheduledDescription": "まだ日程を決めていない候補",
    "spotBoard.scheduledDescription": "自由に置いて流れを組み立てる",
    "spotBoard.emptyColumn":
      "ここに旅のピースを置くと、その日の流れが見えてきます。",
    "spotBoard.insertHint": "上から下へ順番に並びます。空き位置へドロップできます。",
    "spotBoard.dropHere": "ここに入れる",
    "spotBoard.favorite": "お気に入り",
    "spotBoard.visited": "訪問済み",
    "spotBoard.countSuffix": "件",

    "daySummary.unscheduled": "未定",
    "daySummary.totalPieces": "ピース数",
    "daySummary.timedPieces": "時間つき",
    "daySummary.moves": "移動",
    "daySummary.totalPrice": "小計",
    "daySummary.timeSpan": "時間幅",
    "daySummary.overlapsCount": "重なり {count} 件",
    "daySummary.overlapsNone": "重なりなし",
    "daySummary.overlapPair": "「{left}」と「{right}」の時間が重なっています。",
    "daySummary.overlapMore": "ほかに {count} 件の重なりがあります。",

    "tripPrep.error": "準備メモの保存に失敗しました。",
    "tripPrep.validation.itemRequired": "持ち物名を入力してください。",
    "tripPrep.packing.title": "持ち物チェック",
    "tripPrep.packing.description":
      "旅程を見ながら、必要なものをチェックリストで管理できます。",
    "tripPrep.packing.progress": "{checked}/{total} 完了",
    "tripPrep.packing.input": "例: パスポート / 充電器 / 常備薬",
    "tripPrep.packing.add": "追加",
    "tripPrep.packing.adding": "追加中...",
    "tripPrep.packing.empty": "まだ持ち物は登録されていません。",
    "tripPrep.packing.remove": "削除",
    "tripPrep.packing.saved": "持ち物を追加しました。",
    "tripPrep.reservation.title": "予約メモ",
    "tripPrep.reservation.description":
      "予約番号、チェックイン方法、営業時間などを自由にまとめておけます。",
    "tripPrep.reservation.placeholder":
      "例:\n・ホテル予約番号\n・新幹線の時間\n・入場チケットの受取方法",
    "tripPrep.reservation.save": "予約メモを保存",
    "tripPrep.reservation.saving": "保存中...",
    "tripPrep.reservation.saved": "予約メモを保存しました。",

    "spotFilter.title": "検索・絞り込み",
    "spotFilter.description.empty":
      "旅のピースを追加すると、ここから検索や絞り込みができます。",
    "spotFilter.description.results":
      "全 {totalCount} 件のうち {resultCount} 件を表示しています。",
    "spotFilter.reset": "条件を解除",
    "spotFilter.keyword": "キーワード",
    "spotFilter.keywordPlaceholder": "タイトル・メモ・URL・値段で検索",
    "spotFilter.entryType": "種類",
    "spotFilter.category": "カテゴリ",
    "spotFilter.dayTag": "日程タグ",
    "spotFilter.favoriteOnly": "お気に入りのみ表示",
    "spotFilter.unvisitedOnly": "未訪問のみ表示",
    "spotFilter.allEntryTypes": "すべての種類",
    "spotFilter.allCategories": "すべてのカテゴリ",
    "spotFilter.allDayTags": "すべての日程タグ",

    "spotEditor.open": "新しいタブで開く",
    "spotEditor.save": "変更を保存",
    "spotEditor.saving": "保存中...",
    "spotEditor.delete": "削除",
    "spotEditor.deleting": "削除中...",
    "spotEditor.urlNone": "URLなしの予定・移動メモ",
    "spotEditor.field.type": "種類",
    "spotEditor.field.title": "タイトル",
    "spotEditor.field.url": "URL",
    "spotEditor.field.category": "カテゴリ",
    "spotEditor.field.icon": "アイコン",
    "spotEditor.field.accentColor": "色",
    "spotEditor.field.customLabel": "ラベル",
    "spotEditor.field.dayTag": "日程タグ",
    "spotEditor.field.start": "開始",
    "spotEditor.field.end": "終了",
    "spotEditor.field.price": "値段（任意）",
    "spotEditor.field.memo": "メモ",
    "spotEditor.pricePlaceholder": "例: 1200",
    "spotEditor.titlePlaceholder": "例: 夕方にホテルへチェックイン",
    "spotEditor.urlPlaceholder": "必要なときだけ https://...",
    "spotEditor.customLabelPlaceholder": "例: CHECK IN / BREAK / BOOKED",
    "spotEditor.memoPlaceholder":
      "持ち物や移動メモ、あとで決めたいことなど",
    "spotEditor.favoriteToggle": "お気に入りとして目立たせる",
    "spotEditor.visitedToggle": "訪問済みとして記録する",
    "spotEditor.updatedPrefix": "更新",
    "spotEditor.expand": "詳細を開く",
    "spotEditor.collapse": "閉じる",
    "spotEditor.overlap": "時間重なりあり",
    "spotEditor.overlapTitle": "時間が重なっている予定があります",
    "spotEditor.overlapMessage":
      "「{title}」({time}) と時間が重なっています。",
    "spotEditor.unsaved": "未保存の変更あり",
    "spotEditor.deleteConfirm":
      "「{title}」を削除しますか？ この{entryType}は元に戻せません。",
    "spotEditor.error.save": "旅のピースの保存に失敗しました。",
    "spotEditor.error.delete": "旅のピースの削除に失敗しました。",

    "spotEditorList.emptyTitle": "まだ旅のピースがありません",
    "spotEditorList.emptyDescription":
      "上のフォームから URL スポットや移動、予定を追加してください",

    "format.trip.destinationUnset": "旅行先未設定",
    "format.trip.dateUnset": "日付未設定",
    "format.trip.updatedUnset": "更新日時未設定",
    "format.spot.titleUnset": "タイトル未設定",
    "format.spot.memoPresent": "メモあり",
    "format.spot.memoAbsent": "メモなし",
    "format.spot.favoriteOn": "お気に入り",
    "format.spot.favoriteOff": "お気に入り未設定",
    "format.spot.visitedOn": "訪問済み",
    "format.spot.visitedOff": "未訪問",
    "format.spot.timeUnset": "時間未設定",
    "format.spot.timeFrom": "{time} から",
    "format.spot.timeUntil": "{time} まで",
    "format.spot.priceUnset": "値段未設定",
    "format.spot.category.spot": "観光",
    "format.spot.category.food": "食事",
    "format.spot.category.stay": "宿泊",
    "format.spot.category.memo": "メモ",
    "format.spot.category.その他": "その他",
    "format.spot.entryType.spot": "場所",
    "format.spot.entryType.move": "移動",
    "format.spot.entryType.plan": "予定",
    "format.spot.dayTag.day1": "1日目",
    "format.spot.dayTag.day2": "2日目",
    "format.spot.dayTag.day3": "3日目",
    "format.spot.dayTag.day4": "4日目",
    "format.spot.dayTag.day5": "5日目",
    "format.spot.dayTag.未定": "未定",
    "format.tripBoard.day": "{index}日目",

    "validation.urlRequired": "URLを入力してください。",
    "validation.urlHttpOnly": "http / https のURLのみ追加できます。",
    "validation.urlInvalid":
      "正しい形式の http / https URL を入力してください。",
    "validation.timeNeedStart":
      "終了時刻を入れる場合は、開始時刻も入力してください。",
    "validation.timeStartInvalid": "開始時刻は HH:mm 形式で入力してください。",
    "validation.timeEndInvalid": "終了時刻は HH:mm 形式で入力してください。",
    "validation.timeRangeInvalid":
      "終了時刻は開始時刻より後にしてください。",
    "validation.spotNeedsUrl": "場所を追加するときは URL を入力してください。",
    "validation.entryNeedsTitle":
      "移動や予定にはタイトルを入れてください。",
    "validation.priceInvalid": "値段は 0 以上の整数で入力してください。",
  },
  en: {
    "locale.label": "Language",
    "locale.ja": "Japanese",
    "locale.en": "English",

    "header.tagline": "Travel Planner",
    "header.brand": "Trip Canvas",
    "header.nav.home": "Home",
    "header.nav.plans": "Plans",

    "home.hero.eyebrow": "Travel Planner",
    "home.hero.title":
      "Bring together idea collecting, schedule building, and shareable itineraries in one place.",
    "home.hero.description":
      "Trip Canvas is a local-first travel planner for saving URLs, notes, moves, times, and costs while turning rough ideas into an itinerary that is easier to review and share.",
    "home.stat.storage.label": "Storage",
    "home.stat.storage.value": "Saved in your browser",
    "home.stat.purpose.label": "What it does",
    "home.stat.purpose.value": "Plan trips and export itineraries",
    "home.stat.style.label": "Best for",
    "home.stat.style.value": "From private planning to polished sharing",

    "plans.meta.title": "Trip Plans",
    "plans.meta.description":
      "Browse saved trip plans and jump back into editing or exporting your itinerary.",
    "plans.hero.eyebrow": "Plans",
    "plans.hero.title":
      "Look over your saved trip plans and continue shaping the next itinerary.",
    "plans.hero.description":
      "Review your saved plans at a glance and jump straight back into the itinerary you want to refine. New plans appear right away, and each card lets you open details or remove it.",
    "plans.badge.cards": "Card-based overview",
    "plans.badge.mobile": "Comfortable on mobile",
    "plans.badge.local": "Stored locally",

    "tripForm.eyebrow": "Create",
    "tripForm.title": "Add a new trip plan",
    "tripForm.description":
      "Start with a title and destination, then keep layering candidate URLs and notes afterward. It also works for short trips or simple place collecting.",
    "tripForm.field.title.label": "Title",
    "tripForm.field.title.placeholder": "Example: Kanazawa weekend solo trip",
    "tripForm.field.destination.label": "Destination",
    "tripForm.field.destination.placeholder": "Example: Kanazawa, Ishikawa",
    "tripForm.field.startDate.label": "Start date",
    "tripForm.field.endDate.label": "End date",
    "tripForm.required": "Required",
    "tripForm.saveErrorTitle": "Couldn't save",
    "tripForm.helper":
      "You can save once a title is entered. Dates can stay undecided for now.",
    "tripForm.submit.idle": "Create trip plan",
    "tripForm.submit.loading": "Saving...",

    "tripManager.eyebrow": "Saved Plans",
    "tripManager.title": "Trip plans",
    "tripManager.description":
      "Your saved trip plans are shown as cards. You can quickly review destination, dates, spot count, and the latest update, then jump into the plan you need.",
    "tripManager.countSuffix": "trip plans",
    "tripManager.listRefreshFailedTitle": "Couldn't refresh the list",
    "tripManager.loadFailedTitle": "Couldn't load trip plans",
    "tripManager.loadFailedMessage": "Please try again in a moment.",
    "tripManager.retry": "Retry",
    "tripManager.emptyTitle": "No trip plans yet",
    "tripManager.emptyDescription":
      "Create your first trip plan from the form above and it will appear here as a card list.",
    "tripManager.emptyAction": "Back to form",
    "tripManager.validation.titleRequired": "Please enter a title.",
    "tripManager.validation.dateRange":
      "The end date must be on or after the start date.",
    "tripManager.error.load": "Failed to load trip plans.",
    "tripManager.error.save": "Failed to save the trip plan.",
    "tripManager.error.delete": "Failed to delete the trip plan.",
    "tripManager.confirm.delete":
      'Delete "{title}"? Related spots will also be removed.',

    "tripCard.spotsPrefix": "Spots",
    "tripCard.updatedPrefix": "Updated",
    "tripCard.date": "Dates",
    "tripCard.spotCount": "Spots",
    "tripCard.destination": "Destination",
    "tripCard.open": "Open details",
    "tripCard.delete": "Delete",
    "tripCard.deleting": "Deleting...",

    "tripDetail.meta.title": "Trip details",
    "tripDetail.meta.description": "The trip details page for Trip Note.",
    "tripDetail.backToPlans": "Back to trip plans",
    "tripDetail.loadFailedTitle": "Couldn't load this trip plan",
    "tripDetail.retry": "Try again",
    "tripDetail.emptyTitle": "Trip plan not found",
    "tripDetail.emptyDescription":
      "The requested trip plan does not exist or has already been deleted. Please choose another one from the plans list.",
    "tripDetail.hero.eyebrow": "Travel Canvas",
    "tripDetail.hero.description":
      "You can shape this guide for {destination} with places, moves, and plans together on a time-based canvas. The idea is to sketch the overall flow first, then refine the details later.",
    "tripDetail.hero.badge.mix": "Places, moves, and plans together",
    "tripDetail.hero.badge.time": "Track when you stay from and to",
    "tripDetail.summary.title": "Trip summary",
    "tripDetail.summary.moves": "Move notes",
    "tripDetail.summary.plans": "Plan pieces",
    "tripDetail.summary.priced": "With price",
    "tripDetail.summary.estimated": "Estimated total",
    "tripDetail.summary.updated": "Updated",
    "tripDetail.export.idle": "Export JSON",
    "tripDetail.export.loading": "Exporting...",
    "tripDetail.export.downloaded": "Downloaded {fileName}.",
    "tripDetail.export.missingTrip": "This trip plan could not be found.",
    "tripDetail.export.failed": "Failed to export JSON.",
    "tripDetail.export.itineraryIdle": "Export itinerary",
    "tripDetail.export.itineraryLoading": "Exporting itinerary...",
    "tripDetail.export.itineraryDownloaded": "Downloaded {fileName}.",
    "tripDetail.export.itineraryFailed": "Failed to export the itinerary.",
    "tripDetail.export.generatedAt": "Generated",
    "tripDetail.export.itineraryEmptyDay": "Nothing has been scheduled for this day yet.",
    "tripDetail.stat.dates": "Dates",
    "tripDetail.stat.destination": "Destination",
    "tripDetail.stat.pieces": "Pieces",
    "tripDetail.stat.timed": "Timed",
    "tripDetail.panel.prep.title": "Prep notes",
    "tripDetail.panel.prep.description":
      "Keep a packing checklist and reservation notes here so planning and preparation stay together.",
    "tripDetail.panel.add.title": "Add a trip piece",
    "tripDetail.panel.add.description":
      "You can add not only place URLs but also moves and plans. Set a day tag and time range first, then refine the content from the list below.",
    "tripDetail.panel.board.title": "Travel canvas",
    "tripDetail.panel.board.description":
      "Arrange your pieces on a larger canvas. You can drag them into each day column and also insert them between existing cards to shape the flow.",
    "tripDetail.panel.list.title": "Trip pieces",
    "tripDetail.panel.list.description":
      "You can edit {count} saved pieces while filtering by type or day tag. After shaping the flow on the canvas, fine-tune URLs, times, and notes here.",
    "tripDetail.panel.import.title": "Import JSON",
    "tripDetail.panel.import.description":
      "Load an exported JSON file and restore it as a new trip plan. The trip currently open here will not be overwritten.",
    "tripDetail.emptyPieces.title": "No trip pieces yet",
    "tripDetail.emptyPieces.description":
      "Add place URLs, move notes, or plans from the form above.",
    "tripDetail.emptyFilter.title": "No pieces match these filters",
    "tripDetail.emptyFilter.description":
      "Adjust your keyword or filters, or clear the conditions to show the full list.",
    "tripDetail.import.warningTitle": "This creates a new plan",
    "tripDetail.import.warningMessage":
      "Imported data is saved as a separate trip plan. The current plan stays unchanged.",
    "tripDetail.import.select": "Choose JSON file",
    "tripDetail.import.idle": "Import as a new trip plan",
    "tripDetail.import.loading": "Importing...",
    "tripDetail.import.none": "No file has been selected yet.",
    "tripDetail.import.selected": "Selected: {fileName}",
    "tripDetail.import.open": "Open imported trip plan",
    "tripDetail.import.success":
      'Imported "{title}" as a new trip plan.',
    "tripDetail.import.pickFile": "Please choose a JSON file first.",
    "tripDetail.import.failed": "Failed to import JSON.",
    "tripDetail.error.load": "Failed to load this trip plan.",
    "tripDetail.error.add": "Failed to add the trip piece.",
    "tripDetail.error.save": "Failed to save the trip piece.",
    "tripDetail.error.move": "Failed to move the piece on the canvas.",
    "tripDetail.error.delete": "Failed to delete the trip piece.",
    "tripDetail.error.tripMissingAdd":
      "This trip plan could not be found, so nothing could be added.",
    "tripDetail.error.updateMissing": "The piece to update could not be found.",
    "tripDetail.error.moveMissing": "The piece to move could not be found.",
    "tripDetail.error.deleteMissing": "The piece to delete could not be found.",
    "tripDetail.panel.map.title": "Itinerary preview",
    "tripDetail.panel.map.description":
      "This area lets you shape a more polished itinerary look like the reference image, with icons and a clearer sense of time and flow.",
    "tripDetail.map.emptyTitle": "No mappable spots yet",
    "tripDetail.map.emptyDescription":
      "Add a spot that includes a Google Maps URL and its map preview will appear here.",
    "tripDetail.map.count": "{count} map item(s)",
    "tripDetail.map.open": "Open map",
    "tripDetail.map.previewTitle": "Map for {title}",
    "tripDetail.map.pinReady": "Map preview ready",
    "tripDetail.map.queryOnly": "Single preview only",
    "tripDetail.map.shortUrl": "Short URL",
    "tripDetail.map.shortUrlPreviewTitle": "Open this shortened URL in the browser",
    "tripDetail.map.shortUrlPreviewDescription": "Shortened URLs such as maps.app.goo.gl may not render as an embedded map preview. Open it in a new tab and save the expanded URL if needed.",
    "tripDetail.map.notPinned":
      "The selected spot is not pinned on the shared map yet. You can still check it with the single preview or by opening the map directly.",
    "tripDetail.map.shortUrlNotice":
      "There are {count} shortened Google Maps URLs. In this local-only app they may not work as shared-map pins, so saving the expanded URL is recommended.",
    "tripDetail.map.queryNotice":
      "There are {count} map URLs without coordinates. They can be previewed individually, but they cannot be placed on the shared multi-pin map.",
    "tripDetail.map.resolving":
      "Expanding shortened Google Maps URLs... checking {count} item(s).",
    "tripDetail.map.resolveFailed":
      "Some shortened map URLs could not be expanded. {count} item(s) could not be previewed.",
    "tripDetail.map.hint":
      "Pick a place from the list on the right to swap the preview here. Shortened URLs keep a direct open action so they are still easy to check.",

    "spotQuickAdd.description.spot":
      "Add a place URL first, then edit details later or arrange it on the canvas.",
    "spotQuickAdd.description.move":
      "Add train, walking, or bus moves to shape the flow of each day.",
    "spotQuickAdd.description.plan":
      "Drop in plans or placeholder ideas first, even before every detail is fixed.",
    "spotQuickAdd.primary.spot": "Spot URL",
    "spotQuickAdd.primary.move": "Move title",
    "spotQuickAdd.primary.plan": "Plan title",
    "spotQuickAdd.placeholder.spot": "https://example.com/spot",
    "spotQuickAdd.placeholder.move": "Example: Move from Shinjuku to Hakone-Yumoto",
    "spotQuickAdd.placeholder.plan": "Example: Breakfast / Check-in / Walk by the sea",
    "spotQuickAdd.httpBadge": "http / https",
    "spotQuickAdd.optionalTitle": "Title (optional)",
    "spotQuickAdd.optionalUrl": "Reference URL (optional)",
    "spotQuickAdd.optionalTitlePlaceholder": "You can leave it empty for now",
    "spotQuickAdd.optionalUrlPlaceholder": "Add a reference URL if you need one",
    "spotQuickAdd.templates": "Useful templates",
    "spotQuickAdd.templatesDescription":
      "Drop in common pieces like hotels, moves, and meals first, then refine them later.",
    "spotQuickAdd.category": "Category",
    "spotQuickAdd.icon": "Icon",
    "spotQuickAdd.accentColor": "Color",
    "spotQuickAdd.customLabel": "Label",
    "spotQuickAdd.customLabelPlaceholder":
      "Example: CHECK IN / BREAK / BOOKED",
    "spotQuickAdd.memo": "Quick note",
    "spotQuickAdd.memoPlaceholder":
      "Leave a small note or a move reminder you want to revisit later",
    "spotQuickAdd.panelTitle": "Placement, time, and budget",
    "spotQuickAdd.panelDescription":
      "Roughly setting the day, time range, and optional price first makes the trip flow and budget easier to grasp on the canvas below.",
    "spotQuickAdd.dayTag": "Day tag",
    "spotQuickAdd.start": "Start",
    "spotQuickAdd.end": "End",
    "spotQuickAdd.price": "Price (optional)",
    "spotQuickAdd.pricePlaceholder": "Example: 1200",
    "spotQuickAdd.submit": "Add to canvas",
    "spotQuickAdd.submitting": "Adding...",

    "spotBoard.pill.timeline": "Larger planning canvas",
    "spotBoard.pill.mix": "Organize places, moves, and plans together",
    "spotBoard.pill.drag": "Drag and insert between cards",
    "spotBoard.autoScrollHint":
      "Drag toward either edge and the canvas will auto-scroll, so you can move a piece straight to a faraway day.",
    "spotBoard.unscheduledDescription": "Ideas not assigned to a day yet",
    "spotBoard.scheduledDescription": "Freely arrange the flow",
    "spotBoard.emptyColumn":
      "Drop a trip piece here and the flow of that day starts to appear.",
    "spotBoard.insertHint":
      "Cards follow this top-to-bottom order. Drop into any gap you want.",
    "spotBoard.dropHere": "Drop here",
    "spotBoard.favorite": "Favorite",
    "spotBoard.visited": "Visited",
    "spotBoard.countSuffix": "",

    "daySummary.unscheduled": "Unscheduled",
    "daySummary.totalPieces": "Pieces",
    "daySummary.timedPieces": "Timed",
    "daySummary.moves": "Moves",
    "daySummary.totalPrice": "Subtotal",
    "daySummary.timeSpan": "Time span",
    "daySummary.overlapsCount": "{count} overlaps",
    "daySummary.overlapsNone": "No overlaps",
    "daySummary.overlapPair": '"{left}" overlaps with "{right}".',
    "daySummary.overlapMore": "{count} more overlaps.",

    "tripPrep.error": "Failed to save the prep notes.",
    "tripPrep.validation.itemRequired": "Enter a packing item first.",
    "tripPrep.packing.title": "Packing checklist",
    "tripPrep.packing.description":
      "Keep track of what you need while looking at the itinerary.",
    "tripPrep.packing.progress": "{checked}/{total} done",
    "tripPrep.packing.input": "Example: Passport / Charger / Medicine",
    "tripPrep.packing.add": "Add",
    "tripPrep.packing.adding": "Adding...",
    "tripPrep.packing.empty": "No packing items yet.",
    "tripPrep.packing.remove": "Remove",
    "tripPrep.packing.saved": "Added the packing item.",
    "tripPrep.reservation.title": "Reservation notes",
    "tripPrep.reservation.description":
      "Keep booking numbers, check-in steps, and opening hours in one place.",
    "tripPrep.reservation.placeholder":
      "Example:\n- Hotel booking number\n- Train departure time\n- How to receive the ticket",
    "tripPrep.reservation.save": "Save reservation notes",
    "tripPrep.reservation.saving": "Saving...",
    "tripPrep.reservation.saved": "Saved the reservation notes.",

    "spotFilter.title": "Search and filter",
    "spotFilter.description.empty":
      "Once you add trip pieces, you can search and filter them here.",
    "spotFilter.description.results":
      "Showing {resultCount} of {totalCount} pieces.",
    "spotFilter.reset": "Clear filters",
    "spotFilter.keyword": "Keyword",
    "spotFilter.keywordPlaceholder": "Search by title, memo, URL, or price",
    "spotFilter.entryType": "Type",
    "spotFilter.category": "Category",
    "spotFilter.dayTag": "Day tag",
    "spotFilter.favoriteOnly": "Favorites only",
    "spotFilter.unvisitedOnly": "Unvisited only",
    "spotFilter.allEntryTypes": "All types",
    "spotFilter.allCategories": "All categories",
    "spotFilter.allDayTags": "All day tags",

    "spotEditor.open": "Open in new tab",
    "spotEditor.save": "Save changes",
    "spotEditor.saving": "Saving...",
    "spotEditor.delete": "Delete",
    "spotEditor.deleting": "Deleting...",
    "spotEditor.urlNone": "A move or plan without a URL",
    "spotEditor.field.type": "Type",
    "spotEditor.field.title": "Title",
    "spotEditor.field.url": "URL",
    "spotEditor.field.category": "Category",
    "spotEditor.field.icon": "Icon",
    "spotEditor.field.accentColor": "Color",
    "spotEditor.field.customLabel": "Label",
    "spotEditor.field.dayTag": "Day tag",
    "spotEditor.field.start": "Start",
    "spotEditor.field.end": "End",
    "spotEditor.field.price": "Price (optional)",
    "spotEditor.field.memo": "Memo",
    "spotEditor.pricePlaceholder": "Example: 1200",
    "spotEditor.titlePlaceholder": "Example: Check in to the hotel in the evening",
    "spotEditor.urlPlaceholder": "Use https://... only when needed",
    "spotEditor.customLabelPlaceholder": "Example: CHECK IN / BREAK / BOOKED",
    "spotEditor.memoPlaceholder":
      "Things to bring, move notes, or details you want to decide later",
    "spotEditor.favoriteToggle": "Highlight as a favorite",
    "spotEditor.visitedToggle": "Mark as visited",
    "spotEditor.updatedPrefix": "Updated",
    "spotEditor.expand": "Open details",
    "spotEditor.collapse": "Close",
    "spotEditor.overlap": "Time overlap",
    "spotEditor.overlapTitle": "Some times overlap",
    "spotEditor.overlapMessage": 'Overlaps with "{title}" ({time}).',
    "spotEditor.unsaved": "Unsaved changes",
    "spotEditor.deleteConfirm":
      'Delete "{title}"? This {entryType} cannot be restored.',
    "spotEditor.error.save": "Failed to save the trip piece.",
    "spotEditor.error.delete": "Failed to delete the trip piece.",

    "spotEditorList.emptyTitle": "No trip pieces yet",
    "spotEditorList.emptyDescription":
      "Add place URLs, move notes, or plans from the form above",

    "format.trip.destinationUnset": "Destination not set",
    "format.trip.dateUnset": "Dates not set",
    "format.trip.updatedUnset": "Updated time not set",
    "format.spot.titleUnset": "Untitled",
    "format.spot.memoPresent": "Has memo",
    "format.spot.memoAbsent": "No memo",
    "format.spot.favoriteOn": "Favorite",
    "format.spot.favoriteOff": "Not favorite",
    "format.spot.visitedOn": "Visited",
    "format.spot.visitedOff": "Not visited",
    "format.spot.timeUnset": "No time set",
    "format.spot.timeFrom": "From {time}",
    "format.spot.timeUntil": "Until {time}",
    "format.spot.priceUnset": "No price set",
    "format.spot.category.spot": "Sightseeing",
    "format.spot.category.food": "Food",
    "format.spot.category.stay": "Stay",
    "format.spot.category.memo": "Memo",
    "format.spot.category.その他": "Other",
    "format.spot.entryType.spot": "Place",
    "format.spot.entryType.move": "Move",
    "format.spot.entryType.plan": "Plan",
    "format.spot.dayTag.day1": "Day 1",
    "format.spot.dayTag.day2": "Day 2",
    "format.spot.dayTag.day3": "Day 3",
    "format.spot.dayTag.day4": "Day 4",
    "format.spot.dayTag.day5": "Day 5",
    "format.spot.dayTag.未定": "Unscheduled",
    "format.tripBoard.day": "Day {index}",

    "validation.urlRequired": "Please enter a URL.",
    "validation.urlHttpOnly": "Only http / https URLs can be added.",
    "validation.urlInvalid": "Please enter a valid http / https URL.",
    "validation.timeNeedStart":
      "If you set an end time, please set a start time too.",
    "validation.timeStartInvalid":
      "Please enter the start time in HH:mm format.",
    "validation.timeEndInvalid":
      "Please enter the end time in HH:mm format.",
    "validation.timeRangeInvalid":
      "The end time must be later than the start time.",
    "validation.spotNeedsUrl": "Please enter a URL when adding a place.",
    "validation.entryNeedsTitle":
      "Please enter a title for a move or a plan.",
    "validation.priceInvalid":
      "Please enter a whole number greater than or equal to 0 for the price.",
  },
} as const satisfies Record<AppLocale, Record<string, MessageValue>>;

export type TranslationKey = keyof (typeof messages)["ja"];

export function isAppLocale(value: string): value is AppLocale {
  return APP_LOCALES.includes(value as AppLocale);
}

export function translate(
  locale: AppLocale,
  key: TranslationKey,
  values?: MessageValues,
): string {
  const template = messages[locale][key] ?? messages[DEFAULT_APP_LOCALE][key] ?? key;

  if (!values) {
    return template;
  }

  return template.replace(/\{(\w+)\}/g, (_, token: string) => {
    const replacement = values[token];
    return replacement === undefined ? `{${token}}` : String(replacement);
  });
}

