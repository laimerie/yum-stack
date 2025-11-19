
/**
 * 料理食材シノニム辞書 (Cooking Synonym Master)
 * 検索ヒット率を上げるためのグループ定義です。
 * ユーザーがこの中のどれかを入力したら、グループ内の他の語彙も検索対象にします。
 */
const SYNONYM_GROUPS: string[][] = [
  // 肉類
  ['豚肉', '豚バラ', '豚ばら', '豚ロース', 'ポーク', '豚こま', '豚ひき肉'],
  ['鶏肉', '鶏むね', '鶏もも', 'チキン', 'とり肉', 'ささみ'],
  ['牛肉', 'ビーフ', '牛こま', '牛すじ'],
  ['ひき肉', '挽き肉', '挽肉', 'ミンチ', '合い挽き'],

  // 野菜類 - 一般的な表記ゆれ
  ['玉ねぎ', 'タマネギ', 'たまねぎ', 'オニオン', 'ネギ'],
  ['トマト', 'ミニトマト', 'プチトマト'],
  ['じゃがいも', 'ジャガイモ', 'ポテト', '馬鈴薯'],
  ['人参', 'ニンジン', 'にんじん', 'キャロット'],
  ['ピーマン', 'パプリカ'],
  ['なす', 'ナス', '茄子'],
  ['キャベツ', 'きゃべつ'],
  ['レタス', 'サラダ菜'],
  ['きゅうり', 'キュウリ', '胡瓜'],
  ['ほうれん草', 'ホウレン草', 'ほうれんそう'],
  ['きのこ', 'キノコ', 'しいたけ', '椎茸', 'しめじ', 'エリンギ', 'マッシュルーム'],
  ['大根', 'ダイコン', 'だいこん'],
  ['レンコン', 'れんこん', '蓮根'],

  // 炭水化物
  ['パスタ', 'スパゲッティ', 'スパゲッティー', '麺'],
  ['うどん', '饂飩'],
  ['パン', '食パン', 'トースト'],
  ['ご飯', 'ごはん', '米', 'ライス'],

  // 調味料・その他（検索されそうなもの）
  ['卵', 'たまご', 'タマゴ', '玉子'],
  ['チーズ', 'ピザ用チーズ', 'とろけるチーズ'],
  ['牛乳', 'ミルク'],
  ['豆乳', 'ソイミルク'],
];

/**
 * ひらがなをカタカナに変換するヘルパー関数
 * 辞書にない未知の食材（例: "あぼかど"）に対応するため
 */
const hiraToKata = (str: string): string => {
  return str.replace(/[\u3041-\u3096]/g, (match) => {
    return String.fromCharCode(match.charCodeAt(0) + 0x60);
  });
};

/**
 * カタカナをひらがなに変換するヘルパー関数
 */
const kataToHira = (str: string): string => {
  return str.replace(/[\u30a1-\u30f6]/g, (match) => {
    return String.fromCharCode(match.charCodeAt(0) - 0x60);
  });
};

/**
 * 検索クエリ拡張関数
 * 入力された単語から、検索すべきタグの候補リストを生成します。
 * 
 * 例: "豚ばら" -> ["豚ばら", "豚バラ", "豚肉", ...]
 * 例: "とまと" -> ["とまと", "トマト", "ミニトマト", ...]
 */
export const expandSearchTerm = (term: string): string[] => {
  const normalizedTerm = term.trim();
  if (!normalizedTerm) return [];

  const candidates = new Set<string>();
  candidates.add(normalizedTerm);

  // 1. ひらがな/カタカナ変換の追加
  candidates.add(hiraToKata(normalizedTerm));
  candidates.add(kataToHira(normalizedTerm));

  // 2. 辞書（シノニムグループ）からの展開
  // 入力された用語（またはそのカナ変換）が含まれるグループを探し、すべて追加する
  const searchKeys = Array.from(candidates);
  
  for (const group of SYNONYM_GROUPS) {
    // グループ内に候補のいずれかが含まれていれば
    if (group.some(item => searchKeys.includes(item))) {
      group.forEach(item => candidates.add(item));
    }
  }

  return Array.from(candidates);
};
