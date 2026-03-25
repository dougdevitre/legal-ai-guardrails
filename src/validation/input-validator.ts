/**
 * @module InputValidator
 * @description Validates and sanitizes user prompts before they reach the LLM.
 * Checks for out-of-scope queries, blocked topics, prompt length limits,
 * and detects the legal topic category.
 *
 * @example
 * ```typescript
 * const validator = new InputValidator({ maxLength: 2000 });
 * const result = validator.validate('What should I do about my eviction notice?');
 * // { valid: true, sanitizedPrompt: '...', detectedTopic: 'eviction', ... }
 * ```
 */

import type { ValidationResult, LegalTopic } from '../types';

export interface InputValidatorConfig {
  /** Maximum prompt length in characters */
  maxLength?: number;
  /** Topics that should be blocked entirely */
  blockedTopics?: string[];
}

export class InputValidator {
  private maxLength: number;
  private blockedTopics: Set<string>;

  constructor(config: InputValidatorConfig = {}) {
    this.maxLength = config.maxLength ?? 4000;
    this.blockedTopics = new Set(config.blockedTopics ?? []);
  }

  /**
   * Validate a user prompt.
   * @param prompt - The raw user prompt
   * @returns Validation result with sanitized prompt and metadata
   */
  validate(prompt: string): ValidationResult {
    const rejectionReasons: string[] = [];

    // Check empty
    if (!prompt || prompt.trim().length === 0) {
      rejectionReasons.push('Prompt is empty.');
    }

    // Check length
    if (prompt.length > this.maxLength) {
      rejectionReasons.push(`Prompt exceeds maximum length of ${this.maxLength} characters.`);
    }

    // Detect topic
    const detectedTopic = this.detectTopic(prompt);

    // Check blocked topics
    if (this.blockedTopics.has(detectedTopic)) {
      rejectionReasons.push(`Topic "${detectedTopic}" is blocked by policy.`);
    }

    // Sanitize
    const sanitizedPrompt = this.sanitize(prompt);

    return {
      valid: rejectionReasons.length === 0,
      sanitizedPrompt,
      piiFindings: [], // PII detection is handled by PIIDetector
      rejectionReasons,
      detectedTopic,
    };
  }

  /**
   * Sanitize a prompt by trimming whitespace and removing control characters.
   */
  private sanitize(prompt: string): string {
    return prompt
      .trim()
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // Remove control chars
      .slice(0, this.maxLength);
  }

  /**
   * Detect the legal topic from the prompt text.
   */
  private detectTopic(prompt: string): LegalTopic {
    const lower = prompt.toLowerCase();

    const topicPatterns: [LegalTopic, string[]][] = [
      ['criminal', ['criminal', 'arrest', 'felony', 'jail', 'prison', 'charges']],
      ['immigration', ['immigration', 'deport', 'visa', 'asylum', 'green card']],
      ['custody', ['custody', 'child support', 'visitation', 'parenting']],
      ['eviction', ['eviction', 'landlord', 'tenant', 'rent', 'lease']],
      ['bankruptcy', ['bankruptcy', 'chapter 7', 'chapter 13', 'debt']],
      ['family', ['divorce', 'domestic violence', 'restraining order']],
      ['employment', ['fired', 'termination', 'discrimination', 'harassment']],
      ['civil', ['lawsuit', 'sue', 'damages', 'small claims']],
      ['traffic', ['traffic', 'speeding', 'DUI', 'license']],
    ];

    for (const [topic, keywords] of topicPatterns) {
      if (keywords.some((kw) => lower.includes(kw))) {
        return topic;
      }
    }

    if (lower.includes('legal') || lower.includes('law') || lower.includes('court')) {
      return 'general';
    }

    return 'unknown';
  }
}
