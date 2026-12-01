const ALLOWED_STEP_TYPES = new Set(["hit", "draw", "punch", "bend", "upset", "shrink"]);
const ALLOWED_ORDERS = new Set(["last", "second_last", "third_last", "not_last", "any"]);
const EXCLUDED_GAMEPLAY_TERMS = /(?:sword|knife|javelin|mace|dagger|spear|crossbow|firearm|weapon|剣|ナイフ|槍|銃|弓|武器)/i;

function findItemId(value) {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object") return "";
  return value.item || value.id || value.tag || value.items?.[0] || "";
}

function fallbackNameFromId(id) {
  const tail = String(id || "不明なアイテム").split(":").pop().replaceAll("/", " · ");
  return tail.split("_").map(part => part ? part[0].toUpperCase() + part.slice(1) : part).join(" ");
}

function validateRules(rules) {
  if (!Array.isArray(rules) || rules.length < 1 || rules.length > 3) {
    throw new Error("各レシピの rules は1〜3個の配列で指定してください。");
  }
  for (const rule of rules) {
    const [type, ...orderParts] = String(rule).toLowerCase().split("_");
    const order = orderParts.join("_");
    if (!ALLOWED_STEP_TYPES.has(type) || !ALLOWED_ORDERS.has(order)) {
      throw new Error(`未対応ルール「${rule}」があります。`);
    }
  }
}

export function normalizeRecipeRecord(record, index = 0) {
  if (!record || typeof record !== "object" || Array.isArray(record)) {
    throw new Error(`レシピ ${index + 1} 件目の形式が正しくありません。`);
  }

  const recipeId = String(record.id || record.recipeId || record.recipe_id || "").trim();
  const resultItem = findItemId(record.result || record.output);
  if (EXCLUDED_GAMEPLAY_TERMS.test(`${recipeId} ${resultItem} ${record.name || record.displayName || ""}`)) {
    throw new Error("このカテゴリのレシピは取り込み対象外です。");
  }
  const inputSource = record.input || record.ingredient || record.first_input;
  const inputItem = findItemId(inputSource);
  const rules = record.rules;
  validateRules(rules);

  if (!recipeId) throw new Error(`レシピ ${index + 1} 件目に id がありません。レシピJSON形式の id を指定してください。`);
  const parsedTier = Number(record.tier ?? -1);
  if (!Number.isInteger(parsedTier) || parsedTier < -1 || parsedTier > 10) {
    throw new Error(`レシピ ${recipeId} の tier が不正です。`);
  }

  return {
    id: recipeId,
    name: String(record.name || record.displayName || fallbackNameFromId(resultItem || recipeId)),
    category: String(record.category || "インポート"),
    material: String(record.material || "未分類"),
    input: String(record.inputLabel || inputItem || "未指定"),
    result: resultItem || "",
    tier: parsedTier,
    rules: rules.map(String),
    bonus: Boolean(record.bonus ?? record.apply_forging_bonus),
    dataStatus: "imported-unverified",
  };
}

export function parseRecipeImport(jsonText) {
  let parsed;
  try { parsed = JSON.parse(jsonText); }
  catch (error) { throw new Error(`JSONを読み取れませんでした：${error.message}`); }

  let records;
  if (Array.isArray(parsed)) records = parsed;
  else if (Array.isArray(parsed?.recipes)) records = parsed.recipes;
  else if (parsed && typeof parsed === "object") records = [parsed];
  else throw new Error("JSONはレシピ配列、{ recipes: [...] }、または1件のレシピオブジェクトにしてください。");

  const normalized = records.map((record, index) => normalizeRecipeRecord(record, index));
  const unique = new Map();
  for (const recipe of normalized) unique.set(recipe.id, recipe);
  return [...unique.values()];
}
