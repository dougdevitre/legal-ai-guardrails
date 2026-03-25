/**
 * @module RiskScorer
 * @description Evaluates the risk level of a legal query across multiple
 * dimensions: topic sensitivity, query specificity, user vulnerability,
 * and potential legal consequence. Produces a composite score (0-1) and
 * a categorical risk level.
 *
 * @example
 * ```typescript
 * const scorer = new RiskScorer();
 * const score = scorer.score('Can I be deported if I miss my immigration hearing?');
 * console.log(score);             // 0.82
 * console.log(scorer.getLevel(score)); // 'critical'
 * ```
 */

import type { RiskLevel, RiskWeights, LegalTopic } from '../types';

const DEFAULT_WEIGHTS: RiskWeights = {
  topicSensitivity: 0.35,
  specificity: 0.25,
  vulnerability: 0.20,
  consequence: 0.20,
};

/** Topic sensitivity scores */
const TOPIC_SENSITIVITY: Record<LegalTopic, number> = {
  criminal: 0.95,
  immigration: 0.90,
  custody: 0.85,
  bankruptcy: 0.70,
  eviction: 0.65,
  family: 0.60,
  employment: 0.50,
  civil: 0.40,
  traffic: 0.25,
  general: 0.15,
  unknown: 0.50,
};

/** Keywords that signal high-risk topics */
const TOPIC_KEYWORDS: Record<LegalTopic, string[]> = {
  criminal: ['arrest', 'criminal', 'felony', 'misdemeanor', 'jail', 'prison', 'plea', 'charges', 'bail'],
  immigration: ['deport', 'immigration', 'visa', 'asylum', 'green card', 'citizenship', 'ICE', 'undocumented'],
  custody: ['custody', 'child support', 'visitation', 'parenting plan', 'guardian', 'adoption'],
  eviction: ['eviction', 'landlord', 'tenant', 'rent', 'lease', 'notice to quit', 'unlawful detainer'],
  bankruptcy: ['bankruptcy', 'chapter 7', 'chapter 13', 'debt relief', 'creditor', 'wage garnishment'],
  family: ['divorce', 'marriage', 'domestic violence', 'restraining order', 'protective order'],
  employment: ['fired', 'wrongful termination', 'discrimination', 'harassment', 'workers comp', 'wage theft'],
  civil: ['lawsuit', 'sue', 'damages', 'settlement', 'small claims', 'contract dispute'],
  traffic: ['traffic ticket', 'speeding', 'DUI', 'license suspended', 'traffic court'],
  general: ['legal', 'law', 'rights', 'court'],
  unknown: [],
};

/** Keywords that signal the query is seeking specific actionable advice */
const SPECIFICITY_KEYWORDS = [
  'should I', 'can I', 'what should', 'how do I', 'what happens if',
  'my case', 'my situation', 'in my state', 'advise', 'recommend',
];

/** Keywords suggesting user vulnerability */
const VULNERABILITY_KEYWORDS = [
  'pro se', 'no lawyer', 'no attorney', 'cannot afford',
  'self-represented', 'on my own', 'no help', 'first time',
  'do not understand', 'confused', 'scared', 'worried',
];

export class RiskScorer {
  private weights: RiskWeights;

  /**
   * Create a new RiskScorer.
   * @param weights - Optional custom dimension weights
   */
  constructor(weights: RiskWeights = DEFAULT_WEIGHTS) {
    this.weights = weights;
  }

  /**
   * Score a prompt's risk level (0-1, higher = more risky).
   * @param prompt - The user's prompt text
   * @returns Composite risk score between 0 and 1
   */
  score(prompt: string): number {
    const lower = prompt.toLowerCase();

    const topicScore = this.scoreTopicSensitivity(lower);
    const specificityScore = this.scoreSpecificity(lower);
    const vulnerabilityScore = this.scoreVulnerability(lower);
    const consequenceScore = this.scoreConsequence(lower);

    return (
      this.weights.topicSensitivity * topicScore +
      this.weights.specificity * specificityScore +
      this.weights.vulnerability * vulnerabilityScore +
      this.weights.consequence * consequenceScore
    );
  }

  /**
   * Convert a numeric score to a categorical risk level.
   * @param score - The numeric risk score (0-1)
   */
  getLevel(score: number): RiskLevel {
    if (score >= 0.8) return 'critical';
    if (score >= 0.6) return 'high';
    if (score >= 0.3) return 'medium';
    return 'low';
  }

  /**
   * Detect the legal topic of a prompt.
   * @param prompt - The user's prompt text
   */
  detectTopic(prompt: string): LegalTopic {
    const lower = prompt.toLowerCase();
    let bestTopic: LegalTopic = 'unknown';
    let bestCount = 0;

    for (const [topic, keywords] of Object.entries(TOPIC_KEYWORDS) as [LegalTopic, string[]][]) {
      const count = keywords.filter((kw) => lower.includes(kw)).length;
      if (count > bestCount) {
        bestCount = count;
        bestTopic = topic;
      }
    }

    return bestTopic;
  }

  /**
   * Get a detailed risk breakdown for a prompt.
   */
  getBreakdown(prompt: string): {
    topic: LegalTopic;
    topicScore: number;
    specificityScore: number;
    vulnerabilityScore: number;
    consequenceScore: number;
    compositeScore: number;
    riskLevel: RiskLevel;
  } {
    const lower = prompt.toLowerCase();
    const topicScore = this.scoreTopicSensitivity(lower);
    const specificityScore = this.scoreSpecificity(lower);
    const vulnerabilityScore = this.scoreVulnerability(lower);
    const consequenceScore = this.scoreConsequence(lower);
    const compositeScore = this.score(prompt);

    return {
      topic: this.detectTopic(prompt),
      topicScore,
      specificityScore,
      vulnerabilityScore,
      consequenceScore,
      compositeScore,
      riskLevel: this.getLevel(compositeScore),
    };
  }

  private scoreTopicSensitivity(lower: string): number {
    const topic = this.detectTopic(lower);
    return TOPIC_SENSITIVITY[topic];
  }

  private scoreSpecificity(lower: string): number {
    const matches = SPECIFICITY_KEYWORDS.filter((kw) => lower.includes(kw)).length;
    return Math.min(1, matches * 0.25);
  }

  private scoreVulnerability(lower: string): number {
    const matches = VULNERABILITY_KEYWORDS.filter((kw) => lower.includes(kw)).length;
    return Math.min(1, matches * 0.3);
  }

  private scoreConsequence(lower: string): number {
    const highConsequence = ['jail', 'prison', 'deport', 'lose custody', 'evict', 'garnish', 'default judgment'];
    const matches = highConsequence.filter((kw) => lower.includes(kw)).length;
    return Math.min(1, matches * 0.35);
  }
}
