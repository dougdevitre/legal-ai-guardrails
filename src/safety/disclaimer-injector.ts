/**
 * @module DisclaimerInjector
 * @description Automatically appends appropriate legal disclaimers to LLM
 * responses based on the risk level, topic, and jurisdiction. Disclaimers
 * are plain-language, non-intimidating, and designed to inform without
 * discouraging users from seeking help.
 *
 * @example
 * ```typescript
 * const injector = new DisclaimerInjector({ defaultLevel: 'standard' });
 * const safe = injector.inject('You should file an answer within 5 days.', 'high');
 * // Appends: "Important: This is general legal information, not advice..."
 * ```
 */

import type { RiskLevel, DisclaimerLevel } from '../types';

export interface DisclaimerInjectorConfig {
  /** Default disclaimer level */
  defaultLevel: DisclaimerLevel;
  /** Jurisdiction for location-specific disclaimers */
  jurisdiction?: string;
}

/** Disclaimer text by level */
const DISCLAIMERS: Record<DisclaimerLevel, string> = {
  minimal:
    'Note: This is general information and may not apply to your specific situation.',
  standard:
    'Important: This is general legal information, not legal advice. Laws vary by location and situation. ' +
    'Consider consulting with an attorney or contacting your local legal aid organization for guidance specific to your case.',
  enhanced:
    'Important: This is general legal information, not legal advice tailored to your situation. ' +
    'Every case is different, and the law in your area may differ. ' +
    'We strongly recommend speaking with a qualified attorney or contacting legal aid before taking action. ' +
    'Free legal help may be available at LawHelp.org.',
  strong:
    'Warning: This topic involves serious legal consequences. The information provided is general and ' +
    'may not be accurate for your specific circumstances. Do not rely on this information alone. ' +
    'Please speak with a qualified attorney as soon as possible. ' +
    'If you cannot afford one, contact your local legal aid office for free assistance.',
  block:
    'I am unable to provide guidance on this specific topic due to the serious legal implications involved. ' +
    'Please consult with a qualified attorney or contact your local legal aid organization for help.',
};

/** Map risk levels to disclaimer levels */
const RISK_TO_DISCLAIMER: Record<RiskLevel, DisclaimerLevel> = {
  low: 'minimal',
  medium: 'standard',
  high: 'enhanced',
  critical: 'strong',
};

export class DisclaimerInjector {
  private config: DisclaimerInjectorConfig;

  constructor(config: DisclaimerInjectorConfig) {
    this.config = config;
  }

  /**
   * Inject the appropriate disclaimer into an LLM response.
   * @param response - The original LLM response
   * @param riskLevel - The assessed risk level
   * @returns The response with disclaimer appended
   */
  inject(response: string, riskLevel: RiskLevel): string {
    const disclaimer = this.getDisclaimer(riskLevel);
    return `${response}\n\n---\n\n${disclaimer}`;
  }

  /**
   * Get the disclaimer text for a given risk level.
   */
  getDisclaimer(riskLevel: RiskLevel): string {
    const level = RISK_TO_DISCLAIMER[riskLevel] ?? this.config.defaultLevel;
    let text = DISCLAIMERS[level];

    if (this.config.jurisdiction) {
      text += ` (Information may be specific to ${this.config.jurisdiction} law.)`;
    }

    return text;
  }

  /**
   * Get the disclaimer level corresponding to a risk level.
   */
  getLevelForRisk(riskLevel: RiskLevel): DisclaimerLevel {
    return RISK_TO_DISCLAIMER[riskLevel] ?? this.config.defaultLevel;
  }

  /**
   * Get a custom disclaimer for a specific topic.
   */
  getTopicDisclaimer(topic: string, riskLevel: RiskLevel): string {
    const base = this.getDisclaimer(riskLevel);
    return `${base}\n\nThis response relates to ${topic}. Laws on this topic vary significantly by jurisdiction.`;
  }
}
