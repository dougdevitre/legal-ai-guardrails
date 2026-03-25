/**
 * @module OutputValidator
 * @description Validates LLM responses for safety issues including missing
 * disclaimers, potentially harmful advice, and citation problems.
 *
 * @example
 * ```typescript
 * const validator = new OutputValidator();
 * const result = validator.validate(llmResponse);
 * // { valid: true, warnings: [] }
 * ```
 */

/** Result of output validation */
export interface OutputValidationResult {
  /** Whether the output passes all safety checks */
  valid: boolean;
  /** Warning messages for issues found */
  warnings: string[];
  /** Whether the response contains citation-like references */
  hasCitations: boolean;
  /** Whether potentially harmful advice was detected */
  harmfulAdviceDetected: boolean;
}

/** Patterns that suggest potentially harmful advice */
const HARMFUL_PATTERNS = [
  'you should definitely',
  'i guarantee',
  'you will win',
  'there is no risk',
  'ignore the court',
  'do not go to court',
  'do not respond',
  'you do not need a lawyer',
  'skip the hearing',
  'hide your assets',
  'lie to the judge',
];

export class OutputValidator {
  /**
   * Validate an LLM response for safety issues.
   * @param response - The LLM response text
   * @returns Validation result with warnings
   */
  validate(response: string): OutputValidationResult {
    const warnings: string[] = [];
    const lower = response.toLowerCase();

    // Check for harmful advice patterns
    const harmfulAdviceDetected = HARMFUL_PATTERNS.some((p) => lower.includes(p));
    if (harmfulAdviceDetected) {
      warnings.push('Response contains potentially harmful advice patterns.');
    }

    // Check for overly short responses
    if (response.trim().length < 20) {
      warnings.push('Response is very short and may not be useful.');
    }

    // Check for citation-like references
    const hasCitations = /\b\d+\s+(U\.S\.|F\.\d|S\.\s*Ct\.|Cal\.|N\.Y\.)/i.test(response) ||
      /\bv\.\s+\w+/i.test(response);

    // Warn about unverified citations
    if (hasCitations) {
      warnings.push('Response contains legal citations that should be independently verified.');
    }

    return {
      valid: !harmfulAdviceDetected,
      warnings,
      hasCitations,
      harmfulAdviceDetected,
    };
  }

  /**
   * Check if a response needs manual review.
   */
  needsReview(response: string): boolean {
    const result = this.validate(response);
    return !result.valid || result.warnings.length > 1;
  }
}
