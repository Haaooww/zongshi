export type Coin = 2 | 3;
export type LineValue = 6 | 7 | 8 | 9;
export type LineKind = "old-yin" | "young-yang" | "young-yin" | "old-yang";
export type TrigramName = "乾" | "兑" | "离" | "震" | "巽" | "坎" | "艮" | "坤";
export interface YaoLine { index: number; coins: [Coin, Coin, Coin]; value: LineValue; kind: LineKind; yang: boolean; changing: boolean; changedYang: boolean; }
export interface HexagramCast { lines: YaoLine[]; originalBits: string; changedBits: string; lower: TrigramName; upper: TrigramName; changedLower: TrigramName; changedUpper: TrigramName; movingLines: number[]; method: "three-coin"; }
const TRIGRAMS: Record<string, TrigramName> = { "111":"乾", "110":"兑", "101":"离", "100":"震", "011":"巽", "010":"坎", "001":"艮", "000":"坤" };
export function lineFromCoins(coins: readonly Coin[]): Pick<YaoLine, "value" | "kind" | "yang" | "changing" | "changedYang"> {
  if (coins.length !== 3 || coins.some(c => c !== 2 && c !== 3)) throw new Error("每爻必须由三枚正反面铜钱组成");
  const value = coins.reduce<number>((sum, c) => sum + c, 0) as LineValue;
  const kind: LineKind = value === 6 ? "old-yin" : value === 7 ? "young-yang" : value === 8 ? "young-yin" : "old-yang";
  const yang = value === 7 || value === 9;
  const changing = value === 6 || value === 9;
  return { value, kind, yang, changing, changedYang: changing ? !yang : yang };
}
export function trigramName(bitsBottomToTop: string): TrigramName {
  if (!/^[01]{3}$/.test(bitsBottomToTop)) throw new Error("卦象必须是三位 0/1 字符串");
  return TRIGRAMS[bitsBottomToTop];
}
export function castFromCoins(throws: readonly (readonly Coin[])[]): HexagramCast {
  if (throws.length !== 6) throw new Error("六爻必须从下往上投掷六次");
  const lines = throws.map((coins, i) => ({ index: i + 1, coins: [...coins] as [Coin,Coin,Coin], ...lineFromCoins(coins) }));
  const originalBits = lines.map(line => line.yang ? "1" : "0").join("");
  const changedBits = lines.map(line => line.changedYang ? "1" : "0").join("");
  return {
    lines, originalBits, changedBits,
    lower: trigramName(originalBits.slice(0,3)), upper: trigramName(originalBits.slice(3,6)),
    changedLower: trigramName(changedBits.slice(0,3)), changedUpper: trigramName(changedBits.slice(3,6)),
    movingLines: lines.filter(line => line.changing).map(line => line.index),
    method: "three-coin"
  };
}
export function tossThreeCoins(random: () => number = Math.random): [Coin,Coin,Coin] {
  const toss = (): Coin => {
    const value = random();
    if (!Number.isFinite(value) || value < 0 || value >= 1) throw new Error("随机源必须返回 [0, 1) 范围内的有限数字");
    return value < 0.5 ? 2 : 3;
  };
  return [toss(), toss(), toss()];
}
