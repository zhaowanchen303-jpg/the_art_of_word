
import { PolicyFragment, CardType, AnalystTool, Rarity } from './types';

export const NOUNS: Partial<PolicyFragment>[] = [
  { text: '房地产', chips: 50, mult: 1, intensity: 3 },
  { text: '算法推荐', chips: 40, mult: 1.2, intensity: 4 },
  { text: '新质生产力', chips: 120, mult: 2.2, intensity: 1 },
  { text: '碳中和', chips: 60, mult: 1.5, intensity: 2 },
  { text: '数字化转型', chips: 70, mult: 1.3, intensity: 1 },
  { text: '普惠金融', chips: 50, mult: 1.1, intensity: 1 },
  { text: '数据安全', chips: 80, mult: 1.4, intensity: 4 },
  { text: '人工智能', chips: 90, mult: 1.6, intensity: 2 },
  { text: '隐性债务', chips: 100, mult: 0.8, intensity: 5 },
  { text: '用户权益', chips: 45, mult: 1.1, intensity: 2 },
];

export const VERBS: Partial<PolicyFragment>[] = [
  { text: '引导', chips: 30, mult: 1.2, intensity: 1 },
  { text: '规范', chips: 40, mult: 1.4, intensity: 2 },
  { text: '限制', chips: 50, mult: 1.6, intensity: 3 },
  { text: '约束', chips: 60, mult: 1.8, intensity: 4 },
  { text: '严禁', chips: 150, mult: 2.5, intensity: 5 },
  { text: '重拳出击', chips: 200, mult: 3.0, intensity: 5 },
  { text: '优化', chips: 35, mult: 1.5, intensity: 1 },
  { text: '深化', chips: 45, mult: 1.7, intensity: 2 },
  { text: '审慎', chips: 60, mult: 1.2, intensity: 4 },
];

export const MODIFIERS: Partial<PolicyFragment>[] = [
  { text: '大力', chips: 50, mult: 2.5, intensity: 3 },
  { text: '适度', chips: 20, mult: 1.2, intensity: 2 },
  { text: '原则上', chips: 15, mult: 0.8, intensity: 1 },
  { text: '坚决', chips: 100, mult: 3.5, intensity: 5 },
  { text: '全面', chips: 70, mult: 2.0, intensity: 4 },
  { text: '在一定范围内', chips: 10, mult: 0.6, intensity: 1 },
];

export const CONJUNCTIONS: Partial<PolicyFragment>[] = [
  { text: '应当', chips: 10, mult: 1.1, intensity: 1 },
  { text: '尽管', chips: 15, mult: 1.2, intensity: 1 },
  { text: '但是', chips: 20, mult: 1.8, intensity: 2 },
  { text: '既要', chips: 10, mult: 1.2, intensity: 1 },
  { text: '又要', chips: 10, mult: 1.2, intensity: 1 },
];

export const ANALYST_TOOLS: AnalystTool[] = [
  {
    id: 'eye-of-hawk',
    name: '鹰眼',
    description: '打出“程度强化”组合时，额外 +3 倍率',
    rarity: Rarity.RARE,
    price: 8,
    effect: (score, hand) => score
  },
  {
    id: 'mind-reader',
    name: '揣摩圣意',
    description: '当组合包含强度为5的词汇时，声望获取翻倍',
    rarity: Rarity.LEGENDARY,
    price: 15,
    effect: (score, hand) => score
  },
  {
    id: 'compliance-expert',
    name: '合规专家',
    description: '每次打出包含“规范”或“引导”的组合，声望 +1',
    rarity: Rarity.UNCOMMON,
    price: 6,
    effect: (score, hand) => score
  },
  {
    id: 'market-speculator',
    name: '投机客',
    description: '如果单次得分超过目标分的 50%，额外奖励 5 声望',
    rarity: Rarity.RARE,
    price: 10,
    effect: (score, hand) => score
  }
];

export const BLINDS = [
  { id: 'b1', title: 'Q3 货币政策报告', description: '基础监管力度，观察措辞微调。', targetScore: 1200, reward: 5, isBoss: false },
  { id: 'b2', title: '新数据安全法草案', description: '行业关注度极高，重点关注“严禁”字样。', targetScore: 5000, reward: 10, isBoss: false },
  { id: 'b3', title: '重磅行业监管通稿', description: '字字千金，措辞从“引导”转向“严控”。', targetScore: 15000, reward: 20, isBoss: true },
];
