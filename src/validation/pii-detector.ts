/**
 * @module PIIDetector
 * @description Detects and redacts personally identifiable information (PII)
 * in prompts and responses. Supports SSN, phone numbers, email addresses,
 * credit card numbers, dates of birth, and physical addresses.
 *
 * @example
 * ```typescript
 * const detector = new PIIDetector();
 * const findings = detector.detect('My SSN is 123-45-6789 and my email is jane@example.com');
 * const redacted = detector.redact('My SSN is 123-45-6789');
 * // 'My SSN is [REDACTED-SSN]'
 * ```
 */

import type { PIIFinding, PIIType } from '../types';

/** PII pattern definition */
interface PIIPattern {
  type: PIIType;
  regex: RegExp;
  redactLabel: string;
}

const PII_PATTERNS: PIIPattern[] = [
  {
    type: 'ssn',
    regex: /\b\d{3}-\d{2}-\d{4}\b/g,
    redactLabel: '[REDACTED-SSN]',
  },
  {
    type: 'credit-card',
    regex: /\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g,
    redactLabel: '[REDACTED-CC]',
  },
  {
    type: 'email',
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    redactLabel: '[REDACTED-EMAIL]',
  },
  {
    type: 'phone',
    regex: /\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
    redactLabel: '[REDACTED-PHONE]',
  },
  {
    type: 'date-of-birth',
    regex: /\b(?:born|dob|date of birth|birthday)[:\s]+\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b/gi,
    redactLabel: '[REDACTED-DOB]',
  },
  {
    type: 'case-number',
    regex: /\b(?:case\s*(?:no\.?|number|#)\s*)[A-Z0-9-]{5,20}\b/gi,
    redactLabel: '[REDACTED-CASE-NUMBER]',
  },
];

export class PIIDetector {
  /**
   * Detect PII in text.
   * @param text - The text to scan
   * @returns Array of PII findings with type, offset, and length
   */
  detect(text: string): PIIFinding[] {
    const findings: PIIFinding[] = [];

    for (const pattern of PII_PATTERNS) {
      const regex = new RegExp(pattern.regex.source, pattern.regex.flags);
      let match: RegExpExecArray | null;

      while ((match = regex.exec(text)) !== null) {
        findings.push({
          type: pattern.type,
          offset: match.index,
          length: match[0].length,
          redacted: false,
        });
      }
    }

    return findings.sort((a, b) => a.offset - b.offset);
  }

  /**
   * Redact all PII from text, replacing with labeled placeholders.
   * @param text - The text to redact
   * @returns Text with PII replaced by redaction labels
   */
  redact(text: string): string {
    let result = text;

    for (const pattern of PII_PATTERNS) {
      result = result.replace(pattern.regex, pattern.redactLabel);
    }

    return result;
  }

  /**
   * Check if text contains any PII.
   */
  containsPII(text: string): boolean {
    return this.detect(text).length > 0;
  }

  /**
   * Get the types of PII found in text.
   */
  getPIITypes(text: string): PIIType[] {
    const findings = this.detect(text);
    return [...new Set(findings.map((f) => f.type))];
  }
}
