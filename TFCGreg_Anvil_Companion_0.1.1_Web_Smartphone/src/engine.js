/*
 * TFC / TFG anvil target calculation and shortest-path solver.
 * Seed conversion follows Minecraft 1.20.1's Xoroshiro128++ behavior.
 * See THIRD_PARTY_NOTICES.md for algorithm/reference attribution.
 */
export const ACTIONS = [
  { id: "hit_light",  name: "軽く打つ", value: -3, type: "hit" },
  { id: "hit_medium", name: "普通に打つ", value: -6, type: "hit" },
  { id: "hit_hard",   name: "強く打つ", value: -9, type: "hit" },
  { id: "draw",       name: "引き延ばす", value: -15, type: "draw" },
  { id: "punch",      name: "穴をあける", value: 2, type: "punch" },
  { id: "bend",       name: "曲げる", value: 7, type: "bend" },
  { id: "upset",      name: "短くする", value: 13, type: "upset" },
  { id: "shrink",     name: "縮める", value: 16, type: "shrink" },
];

const MASK_64 = (1n << 64n) - 1n;
const MASK_32 = 0xffffffffn;
const NONE = 8;
const STATE_SIZE = 9;
// The common TFC helper model searches work values 0..149. If later in-game
// verification establishes that 150 is valid in this exact build, this can
// be raised to 151 without changing the search algorithm.
export const WORK_LIMIT = 150;

function rotl64(value, amount) {
  const n = BigInt(amount);
  return ((value << n) | (value >> (64n - n))) & MASK_64;
}

function staffordMix13(value) {
  let v = ((value ^ (value >> 30n)) * 0xbf58476d1ce4e5b9n) & MASK_64;
  v = ((v ^ (v >> 27n)) * 0x94d049bb133111ebn) & MASK_64;
  return (v ^ (v >> 31n)) & MASK_64;
}

function upgradeSeedTo128Bit(seed) {
  const low = (seed ^ 0x6a09e667f3bcc909n) & MASK_64;
  const high = (low + 0x9e3779b97f4a7c15n) & MASK_64;
  return [staffordMix13(low), staffordMix13(high)];
}

class Xoroshiro128PlusPlus {
  constructor(low, high) {
    this.s0 = low & MASK_64;
    this.s1 = high & MASK_64;
    if (this.s0 === 0n && this.s1 === 0n) {
      this.s0 = 0x9e3779b97f4a7c15n;
      this.s1 = 0x6a09e667f3bcc909n;
    }
  }

  nextLong() {
    const s0 = this.s0;
    let s1 = this.s1;
    const result = (rotl64((s0 + s1) & MASK_64, 17) + s0) & MASK_64;
    s1 ^= s0;
    this.s0 = (rotl64(s0, 49) ^ s1 ^ ((s1 << 21n) & MASK_64)) & MASK_64;
    this.s1 = rotl64(s1, 28);
    return result;
  }

  nextInt() {
    return this.nextLong() & MASK_32;
  }

  nextIntBounded(bound) {
    if (!Number.isInteger(bound) || bound <= 0) {
      throw new RangeError("bound must be a positive integer");
    }
    const b = BigInt(bound);
    let random = this.nextInt();
    let product = random * b;
    let low = product & MASK_32;
    if (low < b) {
      const threshold = ((0x1_0000_0000n - b) % b);
      while (low < threshold) {
        random = this.nextInt();
        product = random * b;
        low = product & MASK_32;
      }
    }
    return Number(product >> 32n);
  }
}

// Small, dependency-free MD5 implementation. Web Crypto does not expose MD5.
function md5(input) {
  const bytes = new TextEncoder().encode(input);
  const bitLength = bytes.length * 8;
  const paddedLength = bytes.length + 1 + ((55 - (bytes.length % 64) + 64) % 64) + 8;
  const buffer = new ArrayBuffer(paddedLength);
  const padded = new Uint8Array(buffer);
  const view = new DataView(buffer);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  view.setUint32(paddedLength - 8, bitLength >>> 0, true);
  view.setUint32(paddedLength - 4, Math.floor(bitLength / 0x1_0000_0000) >>> 0, true);

  const shifts = [
    7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,
    5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,
    4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,
    6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21,
  ];
  const constants = new Uint32Array(64);
  for (let i = 0; i < 64; i++) constants[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x1_0000_0000);

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;

  for (let offset = 0; offset < paddedLength; offset += 64) {
    const words = new Uint32Array(16);
    for (let j = 0; j < 16; j++) words[j] = view.getUint32(offset + j * 4, true);
    let a = a0, b = b0, c = c0, d = d0;

    for (let i = 0; i < 64; i++) {
      let f, g;
      if (i < 16) { f = (b & c) | (~b & d); g = i; }
      else if (i < 32) { f = (d & b) | (~d & c); g = (5 * i + 1) % 16; }
      else if (i < 48) { f = b ^ c ^ d; g = (3 * i + 5) % 16; }
      else { f = c ^ (b | ~d); g = (7 * i) % 16; }
      const sum = (f + a + constants[i] + words[g]) | 0;
      const rotated = (sum << shifts[i]) | (sum >>> (32 - shifts[i]));
      a = d;
      d = c;
      c = b;
      b = (b + rotated) | 0;
    }
    a0 = (a0 + a) | 0;
    b0 = (b0 + b) | 0;
    c0 = (c0 + c) | 0;
    d0 = (d0 + d) | 0;
  }

  const digest = new Uint8Array(16);
  const resultView = new DataView(digest.buffer);
  resultView.setUint32(0, a0, true);
  resultView.setUint32(4, b0, true);
  resultView.setUint32(8, c0, true);
  resultView.setUint32(12, d0, true);
  return digest;
}

function bytesToBigInt(bytes) {
  let result = 0n;
  for (const byte of bytes) result = (result << 8n) | BigInt(byte);
  return result;
}

export function parseSeed(rawSeed) {
  const value = String(rawSeed ?? "").trim();
  if (!value) throw new Error("ワールドシードを入力してください。");
  if (/^-?\d+$/.test(value)) return BigInt(value) & MASK_64;
  // Minecraft's string seed fallback uses Java String.hashCode().
  let hash = 0;
  for (let i = 0; i < value.length; i++) hash = (Math.imul(31, hash) + value.charCodeAt(i)) | 0;
  return BigInt(hash) & MASK_64;
}

export function computeTarget(seedInput, recipeId) {
  if (!recipeId || typeof recipeId !== "string") throw new Error("レシピIDが必要です。");
  const seed = typeof seedInput === "bigint" ? seedInput & MASK_64 : parseSeed(seedInput);
  const [seedLo, seedHi] = upgradeSeedTo128Bit(seed);
  const seedRng = new Xoroshiro128PlusPlus(seedLo, seedHi);
  const positionLo = seedRng.nextLong();
  const positionHi = seedRng.nextLong();
  const recipeHash = md5(recipeId);
  const hashLo = bytesToBigInt(recipeHash.slice(0, 8));
  const hashHi = bytesToBigInt(recipeHash.slice(8, 16));
  const recipeRng = new Xoroshiro128PlusPlus((hashLo ^ positionLo) & MASK_64, (hashHi ^ positionHi) & MASK_64);
  return 40 + recipeRng.nextIntBounded(74);
}

function parseRule(rule) {
  const parts = String(rule).toLowerCase().split("_");
  return { type: parts[0], order: parts.slice(1).join("_") };
}

function actionMatchesType(ruleType, actionIndex) {
  if (actionIndex === NONE) return false;
  if (ruleType === "hit") return actionIndex <= 2;
  const indexes = { draw: 3, punch: 4, bend: 5, upset: 6, shrink: 7 };
  return indexes[ruleType] === actionIndex;
}

export function rulesMatch(last, secondLast, thirdLast, rules = []) {
  for (const rule of rules) {
    const { type, order } = parseRule(rule);
    let matches = false;
    switch (order) {
      case "last": matches = actionMatchesType(type, last); break;
      case "second_last": matches = actionMatchesType(type, secondLast); break;
      case "third_last": matches = actionMatchesType(type, thirdLast); break;
      case "not_last": matches = actionMatchesType(type, secondLast) || actionMatchesType(type, thirdLast); break;
      case "any": matches = actionMatchesType(type, last) || actionMatchesType(type, secondLast) || actionMatchesType(type, thirdLast); break;
      default: return false;
    }
    if (!matches) return false;
  }
  return true;
}

export function solve(target, rules = []) {
  if (!Number.isInteger(target) || target < 0 || target >= WORK_LIMIT) {
    throw new RangeError(`目標Workは0〜${WORK_LIMIT - 1}の整数で入力してください。`);
  }
  if (!Array.isArray(rules) || rules.length > 3) throw new Error("鍛造ルールは0〜3個で指定してください。");
  const parsedRules = rules.map(parseRule);
  const validTypes = new Set(["hit", "draw", "punch", "bend", "upset", "shrink"]);
  const validOrders = new Set(["last", "second_last", "third_last", "not_last", "any"]);
  for (const rule of parsedRules) {
    if (!validTypes.has(rule.type) || !validOrders.has(rule.order)) throw new Error("未対応の鍛造ルールが含まれています。");
  }

  const encode = (work, last, second, third) => (((work * STATE_SIZE + last) * STATE_SIZE + second) * STATE_SIZE + third);
  const totalStates = WORK_LIMIT * STATE_SIZE * STATE_SIZE * STATE_SIZE;
  const visited = new Uint8Array(totalStates);
  const parent = new Int32Array(totalStates).fill(-1);
  const previousAction = new Int8Array(totalStates).fill(-1);
  const queue = new Int32Array(totalStates);
  let queueHead = 0;
  let queueTail = 0;

  const start = encode(0, NONE, NONE, NONE);
  visited[start] = 1;
  queue[queueTail++] = start;

  while (queueHead < queueTail) {
    const state = queue[queueHead++];
    const third = state % STATE_SIZE;
    const second = Math.floor(state / STATE_SIZE) % STATE_SIZE;
    const last = Math.floor(state / (STATE_SIZE * STATE_SIZE)) % STATE_SIZE;
    const work = Math.floor(state / (STATE_SIZE * STATE_SIZE * STATE_SIZE));

    if (work === target && rulesMatch(last, second, third, rules)) {
      const path = [];
      let cursor = state;
      while (previousAction[cursor] !== -1) {
        path.push(ACTIONS[previousAction[cursor]]);
        cursor = parent[cursor];
      }
      path.reverse();
      let runningWork = 0;
      return path.map((action, index) => {
        runningWork += action.value;
        return { ...action, index: index + 1, workAfter: runningWork };
      });
    }

    for (let actionIndex = 0; actionIndex < ACTIONS.length; actionIndex++) {
      const nextWork = work + ACTIONS[actionIndex].value;
      if (nextWork < 0 || nextWork >= WORK_LIMIT) continue;
      const nextState = encode(nextWork, actionIndex, last, second);
      if (visited[nextState]) continue;
      visited[nextState] = 1;
      parent[nextState] = state;
      previousAction[nextState] = actionIndex;
      queue[queueTail++] = nextState;
    }
  }
  return null;
}

export function groupActions(path) {
  if (!Array.isArray(path)) return [];
  const groups = [];
  for (const item of path) {
    const previous = groups.at(-1);
    if (previous && previous.id === item.id) {
      previous.count++;
      previous.lastWork = item.workAfter;
    } else {
      groups.push({ id: item.id, name: item.name, value: item.value, count: 1, firstWork: item.workAfter - item.value, lastWork: item.workAfter });
    }
  }
  return groups;
}

export const RULE_LABELS = {
  last: "最後", second_last: "最後から2番目", third_last: "最後から3番目",
  not_last: "最後以外", any: "直近3回のどこでも",
};
export const RULE_TYPE_LABELS = {
  hit: "打撃系", draw: "引き延ばす", punch: "穴をあける", bend: "曲げる", upset: "短くする", shrink: "縮める",
};
export function describeRule(rule) {
  const parsed = parseRule(rule);
  return { type: RULE_TYPE_LABELS[parsed.type] || parsed.type, order: RULE_LABELS[parsed.order] || parsed.order };
}
