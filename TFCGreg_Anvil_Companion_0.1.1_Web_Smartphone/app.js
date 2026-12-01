import { ACTIONS, computeTarget, parseSeed, solve, groupActions, describeRule } from "./src/engine.js";
import { DEFAULT_RECIPES } from "./src/recipes.js";
import { parseRecipeImport } from "./src/importer.js";

const STORAGE = {
  seed: "tfg-anvil-019-seed",
  pins: "tfg-anvil-019-pins",
  imported: "tfg-anvil-019-imported-recipes",
};

const byId = (id) => document.getElementById(id);
let recipes = [...DEFAULT_RECIPES];
let selectedId = "";
let pins = new Set();
let importedCount = 0;
let currentResult = null;

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function loadSavedData() {
  const savedSeed = localStorage.getItem(STORAGE.seed) || "";
  byId("seed-input").value = savedSeed;
  const savedPins = safeReadJson(STORAGE.pins, []);
  pins = new Set(Array.isArray(savedPins) ? savedPins : []);
  const savedImported = safeReadJson(STORAGE.imported, []);
  if (Array.isArray(savedImported)) {
    recipes = mergeRecipes(recipes, savedImported);
    importedCount = savedImported.length;
  }
}

function mergeRecipes(base, incoming) {
  const map = new Map(base.map(recipe => [recipe.id, recipe]));
  for (const recipe of incoming) map.set(recipe.id, recipe);
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, "ja"));
}

function currentSeedText() {
  return byId("seed-input").value.trim();
}

function selectedRecipe() {
  return recipes.find(recipe => recipe.id === selectedId) || null;
}

function currentTarget(recipe) {
  const manualText = byId("manual-target").value.trim();
  if (manualText !== "") {
    const target = Number(manualText);
    if (!Number.isInteger(target) || target < 0 || target >= 150) {
      throw new RangeError("手動目標値は0〜149の整数で入力してください。");
    }
    return { target, method: "手動入力", isManual: true };
  }
  const seed = currentSeedText();
  if (!seed) return null;
  return { target: computeTarget(seed, recipe.id), method: "ワールドシードから自動計算", isManual: false };
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined && text !== null) element.textContent = String(text);
  return element;
}

function renderSeedStatus() {
  const status = byId("seed-status");
  const seed = currentSeedText();
  if (!seed) {
    status.textContent = "シード未入力 · 手動目標値も使用できます";
    status.style.color = "var(--gold)";
    return;
  }
  try {
    parseSeed(seed);
    status.textContent = "シード形式を確認しました";
    status.style.color = "var(--teal)";
  } catch (error) {
    status.textContent = error.message;
    status.style.color = "var(--red)";
  }
}

function populateCategories() {
  const select = byId("category-filter");
  const current = select.value || "all";
  const categories = [...new Set(recipes.map(recipe => recipe.category || "その他"))].sort((a,b)=>a.localeCompare(b,"ja"));
  select.replaceChildren(new Option("すべて", "all"));
  for (const category of categories) select.add(new Option(category, category));
  select.value = categories.includes(current) ? current : "all";
}

function filteredRecipeList() {
  const search = byId("search-input").value.trim().toLocaleLowerCase();
  const category = byId("category-filter").value;
  return recipes.filter(recipe => {
    const matchesCategory = category === "all" || recipe.category === category;
    const searchText = `${recipe.name} ${recipe.id} ${recipe.material || ""} ${recipe.input || ""}`.toLocaleLowerCase();
    return matchesCategory && (!search || searchText.includes(search));
  });
}

function renderRecipeList() {
  const list = byId("recipe-list");
  const visible = filteredRecipeList();
  byId("recipe-count").textContent = `${visible.length} / ${recipes.length}`;
  list.replaceChildren();
  if (visible.length === 0) {
    list.append(makeElement("div", "no-results", "該当するレシピがありません。検索条件を変更してください。"));
    return;
  }
  for (const recipe of visible) {
    const button = makeElement("button", `recipe-item${recipe.id === selectedId ? " active" : ""}`);
    button.type = "button";
    button.setAttribute("role", "option");
    button.setAttribute("aria-selected", recipe.id === selectedId ? "true" : "false");
    const name = makeElement("span", "recipe-item-name", recipe.name);
    const meta = makeElement("span", "recipe-item-meta");
    meta.append(makeElement("span", "", `${recipe.category || "その他"} · Tier ${recipe.tier ?? "?"}`));
    meta.append(makeElement("span", "", recipe.dataStatus === "imported-unverified" ? "追加データ" : "参考データ"));
    button.append(name, meta);
    button.addEventListener("click", () => {
      selectedId = recipe.id;
      byId("manual-target").value = "";
      renderAll();
    });
    list.append(button);
  }
}

function renderSelectedRecipe() {
  const recipe = selectedRecipe();
  const pinButton = byId("pin-button");
  if (!recipe) {
    byId("selected-name").textContent = "レシピを選択してください";
    byId("selected-id").textContent = "上のレシピ一覧から選択";
    byId("selected-meta").replaceChildren();
    byId("rule-chips").replaceChildren(makeElement("span", "muted", "レシピを選択すると表示されます"));
    pinButton.disabled = true;
    pinButton.classList.remove("pinned");
    pinButton.textContent = "☆ お気に入り";
    return;
  }
  byId("selected-name").textContent = recipe.name;
  byId("selected-id").textContent = recipe.id;
  pinButton.disabled = false;
  const pinned = pins.has(recipe.id);
  pinButton.classList.toggle("pinned", pinned);
  pinButton.textContent = pinned ? "★ お気に入り登録済み" : "☆ お気に入り";

  const meta = byId("selected-meta");
  meta.replaceChildren();
  const cells = [
    ["素材", recipe.material || "未分類"],
    ["投入素材", recipe.input || "未指定"],
    ["必要金床等級", recipe.tier === -1 ? "指定なし" : `Tier ${recipe.tier ?? "?"}`],
    ["鍛造ボーナス", recipe.bonus ? "対象" : "対象外 / 不明"],
  ];
  for (const [label, value] of cells) {
    const cell = makeElement("div", "meta-cell");
    cell.append(makeElement("span", "", label), makeElement("strong", "", value));
    meta.append(cell);
  }
  const rules = byId("rule-chips");
  rules.replaceChildren();
  for (const rawRule of recipe.rules || []) {
    const rule = describeRule(rawRule);
    const chip = makeElement("span", "rule-chip");
    chip.append(makeElement("b", "", rule.type), makeElement("small", "", rule.order));
    rules.append(chip);
  }
}

function renderTargetAndSolution() {
  const recipe = selectedRecipe();
  const targetValue = byId("target-value");
  const targetMethod = byId("target-method");
  const manualInput = byId("manual-target");
  const content = byId("solution-content");
  const warning = byId("solver-warning");
  const summary = byId("solution-summary");
  warning.classList.add("hidden");
  content.replaceChildren();
  currentResult = null;

  manualInput.disabled = !recipe;
  if (!recipe) {
    targetValue.textContent = "--";
    targetMethod.textContent = "シードを入力すると自動計算します";
    summary.textContent = "レシピを選択してください";
    content.className = "solution-content empty-state";
    content.append(makeElement("div", "empty-icon", "⌁"), makeElement("div", "empty-title", "計算の準備ができています"), makeElement("div", "empty-description", "シードを入力してレシピを選ぶと、完成までの操作を表示します。"));
    return;
  }

  let calculation;
  try {
    calculation = currentTarget(recipe);
    if (!calculation) {
      targetValue.textContent = "--";
      targetMethod.textContent = "シードを入力するか、手動目標値を入力してください";
      summary.textContent = "目標値待ち";
      content.className = "solution-content empty-state";
      content.append(makeElement("div", "empty-icon", "⌁"), makeElement("div", "empty-title", "目標値が必要です"), makeElement("div", "empty-description", "ワールドシードを入力するか、下の手動入力欄に目標Workを設定してください。"));
      return;
    }
    const path = solve(calculation.target, recipe.rules || []);
    currentResult = { ...calculation, path, recipe };
    targetValue.textContent = String(calculation.target);
    targetMethod.textContent = calculation.method;
    summary.textContent = path ? `${path.length} 操作 · 最短手順` : "解が見つかりません";

    if (!path) {
      content.className = "solution-content empty-state";
      content.append(makeElement("div", "empty-title", "この条件では手順を見つけられませんでした"), makeElement("div", "empty-description", "目標値、レシピルール、Work範囲を確認してください。"));
      return;
    }
    renderSolution(path, recipe, content);
  } catch (error) {
    targetValue.textContent = "--";
    targetMethod.textContent = "入力を確認してください";
    summary.textContent = "計算できません";
    content.className = "solution-content empty-state";
    content.append(makeElement("div", "empty-title", "入力に問題があります"), makeElement("div", "empty-description", error.message));
    warning.textContent = error.message;
    warning.classList.remove("hidden");
  }
}

function renderSolution(path, recipe, root) {
  root.className = "solution-content";
  const flow = makeElement("div", "step-flow");
  const finalStart = Math.max(0, path.length - 3);
  for (const [index, step] of path.entries()) {
    if (index > 0) flow.append(makeElement("span", "step-arrow", "›"));
    const card = makeElement("div", `step-card${index >= finalStart ? " final-step" : ""}`);
    card.append(
      makeElement("div", "step-index", `STEP ${String(index + 1).padStart(2, "0")}`),
      makeElement("div", "step-name", step.name),
      makeElement("div", "step-value", `${step.value > 0 ? "+" : ""}${step.value}`),
      makeElement("div", "step-work", `実行後 Work ${step.workAfter}`),
    );
    flow.append(card);
  }
  root.append(flow);

  const sequence = makeElement("div", "sequence-bar");
  sequence.append(makeElement("div", "sequence-label", "まとめ表示 · 連続する同じ操作をグループ化"));
  const groups = groupActions(path);
  const text = groups.map(group => `${group.name}${group.count > 1 ? ` × ${group.count}` : ""}`).join(" → ");
  sequence.append(makeElement("div", "sequence-text", text));
  root.append(sequence);

  const note = makeElement("div", "tiny-note", `開始 Work 0 → 完成 Work ${currentResult.target}。最後の操作時点で全ルールを満たします。${recipe.bonus ? " このレシピは鍛造ボーナス対象の参考設定です。" : ""}`);
  root.append(note);
}

function renderActionReference() {
  const host = byId("action-reference");
  host.replaceChildren();
  for (const action of ACTIONS) {
    const row = makeElement("div", "action-row");
    row.append(makeElement("span", "", action.name), makeElement("strong", "", `${action.value > 0 ? "+" : ""}${action.value}`));
    host.append(row);
  }
}

function renderAll() {
  renderSeedStatus();
  renderRecipeList();
  renderSelectedRecipe();
  renderTargetAndSolution();
}

function togglePin() {
  const recipe = selectedRecipe();
  if (!recipe) return;
  if (pins.has(recipe.id)) pins.delete(recipe.id);
  else pins.add(recipe.id);
  localStorage.setItem(STORAGE.pins, JSON.stringify([...pins]));
  renderSelectedRecipe();
}

function exportRecipes() {
  const exportObject = {
    format: "tfcgreg-anvil-recipes",
    formatVersion: 1,
    targetPack: "TerraFirmaGreg Modern 0.13.19",
    note: "Recipe records should be checked against the installed mod JARs before being treated as authoritative.",
    recipes: recipes,
  };
  const blob = new Blob([JSON.stringify(exportObject, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "tfg-0.13.19-anvil-recipes.json";
  anchor.click();
  URL.revokeObjectURL(url);
}

async function importRecipes(file) {
  if (!file) return;
  try {
    const text = await file.text();
    const incoming = parseRecipeImport(text);
    recipes = mergeRecipes(recipes, incoming);
    const imported = recipes.filter(recipe => recipe.dataStatus === "imported-unverified");
    localStorage.setItem(STORAGE.imported, JSON.stringify(imported));
    importedCount = imported.length;
    populateCategories();
    byId("search-input").value = "";
    byId("category-filter").value = "all";
    renderAll();
    alert(`${incoming.length} 件のレシピを読み込みました。IDが重複したものは新しいデータで上書きしました。`);
  } catch (error) {
    alert(`読み込みに失敗しました。\n${error.message}`);
  } finally {
    byId("import-file").value = "";
  }
}

function openHelp() {
  const dialog = byId("help-dialog");
  if (typeof dialog.showModal === "function") dialog.showModal();
  else alert("シード入力 → レシピ選択 → 計算結果確認の順で使用します。");
}

function updateOfflineLabel() {
  const label = byId("offline-status");
  label.textContent = navigator.onLine ? "オフライン対応" : "オフライン動作中";
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  }
}

function wireEvents() {
  byId("seed-input").addEventListener("input", () => {
    localStorage.setItem(STORAGE.seed, currentSeedText());
    renderAll();
  });
  byId("clear-seed").addEventListener("click", () => {
    byId("seed-input").value = "";
    localStorage.removeItem(STORAGE.seed);
    renderAll();
  });
  byId("manual-target").addEventListener("input", renderTargetAndSolution);
  byId("search-input").addEventListener("input", renderRecipeList);
  byId("category-filter").addEventListener("change", renderRecipeList);
  byId("pin-button").addEventListener("click", togglePin);
  byId("import-button").addEventListener("click", () => byId("import-file").click());
  byId("import-file").addEventListener("change", event => importRecipes(event.target.files?.[0]));
  byId("export-button").addEventListener("click", exportRecipes);
  byId("help-button").addEventListener("click", openHelp);
  byId("close-help").addEventListener("click", () => byId("help-dialog").close());
  window.addEventListener("online", updateOfflineLabel);
  window.addEventListener("offline", updateOfflineLabel);
}

loadSavedData();
populateCategories();
renderActionReference();
wireEvents();
renderAll();
updateOfflineLabel();
registerServiceWorker();
