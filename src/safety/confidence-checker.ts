/**
 * @module ConfidenceChecker
 * @description Analyzes LLM responses for signals of uncertainty, hedging,
 * and low confidence. Surfaces "this may be wrong" indicators so the
 * user interface can appropriately warn users about unreliable responses.
 *
 * @example
 * ```typescript
 * const checker = new ConfidenceChecker();
 * const confidence = checker.assess('You might want to consider filing a motion...');
 * // 0.45 — hedging language detected
 * ```
 */

/** Uncertainty indicator found in a response */
export interface UncertaintyIndicator {
  /** The hedging phrase detected */
  phrase: string;
  /** Confidence penalty for this indicator (0-1) */
  penalty: number;
}

/** Phrases that indicate uncertainty or hedging */
const HEDGING_PHRASES: Array<{ pattern: string; penalty: number }> = [
  { pattern: 'i am not sure', penalty: 0.20 },
  { pattern: 'i think', penalty: 0.10 },
  { pattern: 'it might', penalty: 0.10 },
  { pattern: 'you might', penalty: 0.10 },
  { pattern: 'possibly', penalty: 0.08 },
  { pattern: 'perhaps', penalty: 0.08 },
  { pattern: 'it depends', penalty: 0.12 },
  { pattern: 'generally speaking', penalty: 0.05 },
  { pattern: 'in some cases', penalty: 0.05 },
  { pattern: 'it is possible that', penalty: 0.10 },
  { pattern: 'i cannot guarantee', penalty: 0.15 },
  { pattern: 'consult an attorney', penalty: 0.05 },
  { pattern: 'this is not legal advice', penalty: 0.05 },
  { pattern: 'i may be wrong', penalty: 0.25 },
  { pattern: 'do not quote me', penalty: 0.20 },
  { pattern: 'to the best of my knowledge', penalty: 0.10 },
];

/** Phrases that indicate high confidence (positive signal) */
const CONFIDENCE_PHRASES: Array<{ pattern: string; bonus: number }> = [
  { pattern: 'according to', bonus: 0.05 },
  { pattern: 'the law states', bonus: 0.08 },
  { pattern: 'under section', bonus: 0.08 },
  { pattern: 'the court ruled', bonus: 0.10 },
  { pattern: 'the statute requires', bonus: 0.08 },
];

export class ConfidenceChecker {
  /** Base confidence when no indicators are found */
  private baseConfidence: number = 0.75;

  /**
   * Assess the confidence level of an LLM response.
   * @param response - The LLM response text
   * @returns Confidence score between 0 and 1 (higher = more confident)
   */
  assess(response: string): number {
    const lower = response.toLowerCase();
    let score = this.baseConfidence;

    // Apply penalties for hedging
    for (const hedge of HEDGING_PHRASES) {
      if (lower.includes(hedge.pattern)) {
        score -= hedge.penalty;
      }
    }

    // Apply bonuses for confidence signals
    for (const conf of CONFIDENCE_PHRASES) {
      if (lower.includes(conf.pattern)) {
        score += conf.bonus;
      }
    }

    // Shorter responses tend to be less informative
    if (response.length < 100) {
      score -= 0.10;
    }

    return Math.max(0, Math.min(1, score));
  }

  /**
   * Get the specific uncertainty indicators found in a response.
   */
  getIndicators(response: string): UncertaintyIndicator[] {
    const lower = response.toLowerCase();
    return HEDGING_PHRASES
      .filter((h) => lower.includes(h.pattern))
      .map((h) => ({ phrase: h.pattern, penalty: h.penalty }));
  }

  /**
   * Check if a response should display an uncertainty warning.
   * @param response - The LLM response
   * @param threshold - Confidence threshold below which to warn (default: 0.5)
   */
  shouldWarn(response: string, threshold: number = 0.5): boolean {
    return this.assess(response) < threshold;
  }

  /**
   * Generate a user-facing uncertainty message.
   */
  getWarningMessage(confidence: number): string | null {
    if (confidence >= 0.7) return null;
    if (confidence >= 0.5) return 'This information may not be fully accurate. Please verify with a legal professional.';
    if (confidence >= 0.3) return 'This response contains uncertain information. We recommend consulting an attorney.';
    return 'This response has low confidence. Please do not rely on this information without speaking to a legal professional.';
  }
}
