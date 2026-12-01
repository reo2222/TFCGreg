/*
 * Starter recipe templates for the TFC/TFG 1.20.1 anvil catalogue.
 * This is intentionally marked as a reference dataset until checked against
 * the exact 0.13.19 mod JARs. See THIRD_PARTY_NOTICES.md and README_JP.md.
 */
const MATERIALS = [
  { id:"copper", name:"銅", tier:1, armor:true, tool:true, gtTool:false, utility:true, sGear:false },
  { id:"bismuth_bronze", name:"蒼鉛青銅", tier:2, armor:true, tool:true, gtTool:false, utility:true, sGear:true },
  { id:"bronze", name:"青銅", tier:2, armor:true, tool:true, gtTool:false, utility:true, sGear:true },
  { id:"black_bronze", name:"黒青銅", tier:2, armor:true, tool:true, gtTool:false, utility:true, sGear:true },
  { id:"wrought_iron", name:"錬鉄", tier:3, armor:true, tool:true, gtTool:false, utility:true, sGear:true },
  { id:"steel", name:"鋼鉄", tier:4, armor:true, tool:true, gtTool:false, utility:true, sGear:true },
  { id:"black_steel", name:"黒鋼", tier:5, armor:true, tool:true, gtTool:false, utility:true, sGear:false },
  { id:"blue_steel", name:"青鋼", tier:6, armor:true, tool:true, gtTool:false, utility:true, sGear:false },
  { id:"red_steel", name:"赤鋼", tier:6, armor:true, tool:true, gtTool:false, utility:true, sGear:false },
  { id:"gold", name:"金", tier:1, armor:false, tool:false, gtTool:false, utility:false, sGear:false },
  { id:"bismuth", name:"蒼鉛", tier:1, armor:false, tool:false, gtTool:false, utility:false, sGear:false },
  { id:"brass", name:"黄銅", tier:2, armor:false, tool:false, gtTool:false, utility:false, sGear:true },
  { id:"nickel", name:"ニッケル", tier:1, armor:false, tool:false, gtTool:false, utility:false, sGear:false },
  { id:"rose_gold", name:"ローズゴールド", tier:1, armor:false, tool:false, gtTool:false, utility:false, sGear:false },
  { id:"silver", name:"銀", tier:1, armor:false, tool:false, gtTool:false, utility:false, sGear:false },
  { id:"tin", name:"スズ", tier:1, armor:false, tool:false, gtTool:false, utility:false, sGear:false },
  { id:"zinc", name:"亜鉛", tier:1, armor:false, tool:false, gtTool:false, utility:false, sGear:false },
  { id:"sterling_silver", name:"スターリングシルバー", tier:1, armor:false, tool:false, gtTool:false, utility:false, sGear:false },
  { id:"iron", name:"鉄", tier:3, armor:false, tool:false, gtTool:false, utility:false, sGear:false },
  { id:"redstone", name:"レッドストーン", tier:1, armor:false, tool:false, gtTool:false, utility:false, sGear:false },
  { id:"red_alloy", name:"赤合金", tier:2, armor:false, tool:false, gtTool:false, utility:false, sGear:true },
  { id:"tin_alloy", name:"スズ合金", tier:3, armor:false, tool:false, gtTool:false, utility:false, sGear:false },
  { id:"lead", name:"鉛", tier:2, armor:false, tool:false, gtTool:false, utility:false, sGear:false },
  { id:"invar", name:"インバー", tier:3, armor:false, tool:false, gtTool:true, utility:false, sGear:false },
  { id:"potin", name:"ポタン", tier:2, armor:false, tool:false, gtTool:false, utility:false, sGear:false },
  { id:"cobalt", name:"コバルト", tier:3, armor:false, tool:false, gtTool:false, utility:false, sGear:false },
  { id:"cobalt_brass", name:"コバルト黄銅", tier:3, armor:false, tool:false, gtTool:true, utility:false, sGear:false },
];

const TONG_PART_METALS = new Set([
  "bismuth", "bismuth_bronze", "black_bronze", "black_steel", "blue_steel", "brass", "bronze", "copper",
  "gold", "nickel", "red_steel", "rose_gold", "silver", "steel", "sterling_silver", "tin", "wrought_iron", "zinc",
]);

const TEMPLATES = [
  { suffix:"_sheet", label:"板材", category:"部品", rules:["hit_last","hit_second_last","hit_third_last"], bonus:false, input:"ダブルインゴット" },
  { suffix:"_rod", label:"ロッド（2本）", category:"部品", rules:["draw_last"], bonus:false, input:"インゴット" },
  { suffix:"_bolt", label:"ボルト（2本）", category:"部品", rules:["punch_last","draw_second_last","draw_third_last"], bonus:false, input:"ロッド" },
  { suffix:"_screw", label:"ねじ", category:"部品", rules:["punch_last","punch_second_last","shrink_third_last"], bonus:false, input:"ロッド" },
  { suffix:"_ring", label:"リング", category:"部品", rules:["hit_last","hit_second_last","hit_third_last"], bonus:false, input:"ロッド" },
  { suffix:"_spring", label:"スプリング", category:"部品", rules:["hit_last","bend_second_last","bend_third_last"], bonus:false, input:"ロングロッド" },
  { suffix:"_small_spring", label:"小型スプリング", category:"部品", rules:["hit_last","bend_second_last","bend_third_last"], bonus:false, input:"ロッド" },
  { suffix:"_nugget", label:"ナゲット（6個）", category:"部品", rules:["punch_last","hit_second_last","punch_third_last"], bonus:false, input:"インゴット" },
  { suffix:"_bars", label:"鉄格子（4個）", category:"ユーティリティ", rules:["upset_last","punch_second_last","punch_third_last"], bonus:false, input:"インゴット" },
  { suffix:"_bars_double", label:"鉄格子（8個）", category:"ユーティリティ", rules:["upset_last","punch_second_last","punch_third_last"], bonus:false, input:"ダブルインゴット" },
  { suffix:"_chain", label:"チェーン（16個）", category:"ユーティリティ", rules:["hit_any","hit_any","draw_last"], bonus:false, req:"utility", input:"インゴット" },
  { suffix:"_lamp", label:"未完成のランプ", category:"ユーティリティ", rules:["bend_last","bend_second_last","draw_third_last"], bonus:false, req:"utility", input:"インゴット" },
  { idFn:m=>`tfc:anvil/small_${m.id}_gear`, label:"小型歯車", category:"部品", rules:["hit_last","shrink_second_last","draw_third_last"], bonus:false, req:"sGear", input:"インゴット" },
  { suffix:"_unfinished_helmet", label:"未完成のヘルメット", category:"防具部品", rules:["hit_last","bend_second_last","bend_third_last"], bonus:false, req:"armor", input:"ダブルシート" },
  { suffix:"_unfinished_chestplate", label:"未完成のチェストプレート", category:"防具部品", rules:["hit_last","hit_second_last","upset_third_last"], bonus:false, req:"armor", input:"ダブルシート" },
  { suffix:"_unfinished_greaves", label:"未完成のレギンス", category:"防具部品", rules:["bend_any","draw_any","hit_any"], bonus:false, req:"armor", input:"ダブルシート" },
  { suffix:"_unfinished_boots", label:"未完成のブーツ", category:"防具部品", rules:["bend_last","bend_second_last","shrink_third_last"], bonus:false, req:"armor", input:"シート" },
  { suffix:"_tuyere", label:"羽口", category:"ツール部品", rules:["bend_last","bend_second_last"], bonus:false, req:"tool", input:"ダブルシート" },
  { suffix:"_shield", label:"盾", category:"ツール部品", rules:["upset_last","bend_second_last","bend_third_last"], bonus:false, req:"tool", input:"ダブルシート" },
  { suffix:"_buzzsaw_blade", label:"丸鋸刃", category:"ツール部品", rules:["bend_last","hit_second_last","draw_third_last"], bonus:false, req:"tool", input:"ダブルシート" },
  { suffix:"_fish_hook", label:"釣り針", category:"ツール部品", rules:["bend_any","hit_any","draw_not_last"], bonus:true, req:"tool", input:"シート" },
  { suffix:"_chisel_head", label:"ノミの頭", category:"ツール部品", rules:["hit_last","hit_not_last","draw_not_last"], bonus:true, req:"tool", input:"インゴット" },
  { suffix:"_propick_head", label:"鉱脈探知鎚の頭", category:"ツール部品", rules:["punch_last","draw_not_last","bend_not_last"], bonus:true, req:"tool", input:"インゴット" },
  { suffix:"_mining_hammer_head", label:"採掘ハンマーの頭", category:"ツール部品", rules:["punch_last","shrink_not_last"], bonus:true, req:"anyTool", input:"ダブルインゴット" },
  { suffix:"_spade_head", label:"スコップの頭", category:"ツール部品", rules:["punch_last","hit_not_last"], bonus:true, req:"anyTool", input:"ダブルインゴット" },
  { suffix:"_pickaxe_head", label:"ツルハシの頭", category:"ツール部品", rules:["punch_last","bend_not_last","draw_not_last"], bonus:true, req:"anyTool", input:"インゴット" },
  { suffix:"_shovel_head", label:"シャベルの頭", category:"ツール部品", rules:["punch_last","hit_not_last"], bonus:true, req:"anyTool", input:"インゴット" },
  { suffix:"_hoe_head", label:"クワの頭", category:"ツール部品", rules:["punch_last","hit_not_last","bend_not_last"], bonus:true, req:"anyTool", input:"インゴット" },
  { suffix:"_hammer_head", label:"ハンマーの頭", category:"ツール部品", rules:["punch_last","shrink_not_last"], bonus:true, req:"anyTool", input:"インゴット" },
  { suffix:"_saw_blade", label:"ノコギリ刃", category:"ツール部品", rules:["hit_last","hit_second_last"], bonus:true, req:"anyTool", input:"インゴット" },
  { suffix:"_scythe_blade", label:"大鎌の刃", category:"ツール部品", rules:["punch_last","bend_not_last","draw_not_last"], bonus:true, req:"anyTool", input:"インゴット" },
  { suffix:"_file_head", label:"やすりの頭", category:"ツール部品", rules:["upset_last","bend_not_last","punch_not_last"], bonus:true, req:"anyTool", input:"インゴット" },
  { idFn:m=>`rnr:anvil/${m.id}_mattock_head`, label:"マトックの頭", category:"ツール部品", rules:["punch_last","punch_not_last","bend_not_last"], bonus:true, req:"tool", input:"インゴット" },
  { idFn:m=>`tfchotornot:anvil/tong_part/${m.id}`, label:"トング部品", category:"ツール部品", rules:["hit_last","draw_second_last","bend_third_last"], bonus:true, req:"tongs", input:"インゴット" },
  { idFn:m=>`gtceu:anvil/${m.id}_screwdriver_tip`, label:"ドライバー先端", category:"GregTech部品", rules:["draw_last","hit_second_last","hit_third_last"], bonus:false, req:"anyTool", input:"インゴット" },
  { idFn:m=>`gtceu:anvil/${m.id}_wrench_tip`, label:"レンチ先端", category:"GregTech部品", rules:["draw_last","hit_second_last","hit_third_last"], bonus:false, req:"anyTool", input:"ダブルインゴット" },
  { idFn:m=>`gtceu:anvil/${m.id}_wire_cutter_head`, label:"ワイヤーカッターの頭", category:"GregTech部品", rules:["draw_last","hit_second_last","hit_third_last"], bonus:false, req:"anyTool", input:"ダブルインゴット" },
  { suffix:"_trapdoor", label:"トラップドア", category:"ユーティリティ", rules:["bend_last","draw_second_last","draw_third_last"], bonus:false, req:"utility", input:"シート" },
];

const FIXED_RECIPES = [
  { id:"tfc:anvil/iron_door", name:"錬鉄のドア", category:"ユーティリティ", material:"錬鉄", input:"ダブルシート", tier:3, rules:["hit_last","draw_not_last","punch_not_last"], bonus:false },
  { id:"tfc:anvil/wrought_iron_from_bloom", name:"ブルームから錬鉄", category:"製錬", material:"錬鉄", input:"ブルーム", tier:2, rules:["hit_last","hit_second_last","hit_third_last"], bonus:false },
  { id:"tfc:anvil/steel_ingot", name:"鋼鉄インゴット", category:"製錬", material:"鋼鉄", input:"インゴット", tier:3, rules:["hit_last","hit_second_last","hit_third_last"], bonus:false },
  { id:"tfc:anvil/black_steel_ingot", name:"黒鋼インゴット", category:"製錬", material:"黒鋼", input:"インゴット", tier:4, rules:["hit_last","hit_second_last","hit_third_last"], bonus:false },
  { id:"tfc:anvil/red_steel_ingot", name:"赤鋼インゴット", category:"製錬", material:"赤鋼", input:"インゴット", tier:5, rules:["hit_last","hit_second_last","hit_third_last"], bonus:false },
  { id:"tfc:anvil/blue_steel_ingot", name:"青鋼インゴット", category:"製錬", material:"青鋼", input:"インゴット", tier:5, rules:["hit_last","hit_second_last","hit_third_last"], bonus:false },
  { id:"tfc:anvil/blowpipe", name:"吹き矢筒", category:"ユーティリティ", material:"黄銅", input:"ロッド", tier:2, rules:["draw_last","draw_second_last","hit_third_last"], bonus:false },
  { id:"tfc:anvil/jar_lid", name:"瓶のふた（16個）", category:"ユーティリティ", material:"スズ", input:"インゴット", tier:1, rules:["hit_last","hit_second_last","punch_third_last"], bonus:false },
  { id:"tfc:anvil/wrought_iron_grill", name:"錬鉄のグリル", category:"ユーティリティ", material:"錬鉄", input:"ダブルシート", tier:3, rules:["draw_last","punch_second_last","punch_third_last"], bonus:false },
  { id:"tfc:anvil/refined_iron_bloom", name:"精錬鉄ブルーム", category:"製錬", material:"錬鉄", input:"ブルーム", tier:3, rules:["hit_last","hit_second_last","hit_third_last"], bonus:false },
  { id:"tfc:anvil/high_carbon_steel_ingot", name:"高炭素鋼インゴット", category:"製錬", material:"錬鉄", input:"インゴット", tier:3, rules:["hit_last","hit_second_last","hit_third_last"], bonus:false },
  { id:"afc:anvil/tree_tap", name:"樹液採取口", category:"その他", material:"銅", input:"インゴット", tier:1, rules:["hit_last","upset_second_last","upset_third_last"], bonus:false },
  { id:"firmalife:anvil/pie_pan", name:"パイ皿（4個）", category:"その他", material:"錬鉄", input:"シート", tier:3, rules:["hit_last","hit_second_last","draw_third_last"], bonus:false },
  { id:"sns:anvil/buckle", name:"バックル", category:"その他", material:"錬鉄", input:"シート", tier:3, rules:["upset_last","hit_second_last","shrink_any"], bonus:false },
  { id:"sns:anvil/buckle2", name:"バックル（2個）", category:"その他", material:"鋼鉄", input:"シート", tier:4, rules:["upset_last","hit_second_last","shrink_any"], bonus:false },
  { id:"tfg:anvil/steel_support", name:"鋼鉄サポート", category:"ユーティリティ", material:"鋼鉄", input:"ダブルインゴット", tier:4, rules:["upset_last","shrink_any"], bonus:false },
  { id:"tfg:anvil/soaked_unrefined_paper", name:"浸漬した未精製紙", category:"その他", material:"その他", input:"粉末", tier:0, rules:["hit_last","hit_second_last","hit_third_last"], bonus:false },
];

const CREATE_DECO_METALS = [
  { id:"andesite", material:"スズ合金", tier:3 }, { id:"brass", material:"黄銅", tier:2 },
  { id:"iron", material:"錬鉄", tier:3 }, { id:"copper", material:"銅", tier:1 },
  { id:"industrial_iron", material:"鋼鉄", tier:4 }, { id:"zinc", material:"亜鉛", tier:1 },
];

export function buildDefaultRecipes() {
  const recipes = [];
  for (const material of MATERIALS) {
    for (const template of TEMPLATES) {
      if (template.req === "armor" && !material.armor) continue;
      if (template.req === "tool" && !material.tool) continue;
      if (template.req === "anyTool" && !material.tool && !material.gtTool) continue;
      if (template.req === "utility" && !material.utility) continue;
      if (template.req === "sGear" && !material.sGear) continue;
      if (template.req === "tongs" && !TONG_PART_METALS.has(material.id)) continue;
      const id = template.idFn ? template.idFn(material) : `tfc:anvil/${material.id}${template.suffix}`;
      recipes.push({
        id,
        name: `${material.name} ${template.label}`,
        category: template.category,
        material: material.name,
        input: template.input,
        tier: material.tier,
        rules: [...template.rules],
        bonus: Boolean(template.bonus),
        dataStatus: "reference-template",
      });
    }
  }
  recipes.push(...FIXED_RECIPES.map(recipe => ({ ...recipe, dataStatus:"reference-template" })));
  for (const metal of CREATE_DECO_METALS) {
    if (metal.id !== "iron") {
      recipes.push({ id:`createdeco:anvil/${metal.id}_bars`, name:`Create Deco ${metal.material} 鉄格子`, category:"Create Deco", material:metal.material, input:"インゴット", tier:metal.tier, rules:["shrink_last","punch_second_last","punch_third_last"], bonus:false, dataStatus:"reference-template" });
      recipes.push({ id:`createdeco:anvil/${metal.id}_door`, name:`Create Deco ${metal.material} ドア`, category:"Create Deco", material:metal.material, input:"ダブルシート", tier:metal.tier, rules:["draw_last","draw_second_last","punch_third_last"], bonus:false, dataStatus:"reference-template" });
    }
    recipes.push({ id:`createdeco:anvil/${metal.id}_bars_overlay`, name:`Create Deco ${metal.material} 鉄格子オーバーレイ`, category:"Create Deco", material:metal.material, input:"インゴット", tier:metal.tier, rules:["draw_last","punch_second_last","punch_third_last"], bonus:false, dataStatus:"reference-template" });
  }
  recipes.push(
    { id:"createdeco:anvil/brass_trapdoor", name:"Create Deco 黄銅トラップドア", category:"Create Deco", material:"黄銅", input:"インゴット", tier:2, rules:["shrink_last","draw_second_last","draw_third_last"], bonus:false, dataStatus:"reference-template" },
    { id:"createdeco:anvil/zinc_trapdoor", name:"Create Deco 亜鉛トラップドア", category:"Create Deco", material:"亜鉛", input:"インゴット", tier:1, rules:["shrink_last","draw_second_last","draw_third_last"], bonus:false, dataStatus:"reference-template" },
    { id:"createdeco:anvil/andesite_trapdoor", name:"Create Deco スズ合金トラップドア", category:"Create Deco", material:"スズ合金", input:"インゴット", tier:3, rules:["shrink_last","draw_second_last","draw_third_last"], bonus:false, dataStatus:"reference-template" },
  );
  return recipes.sort((a,b) => a.name.localeCompare(b.name, "ja"));
}

export const DEFAULT_RECIPES = buildDefaultRecipes();
