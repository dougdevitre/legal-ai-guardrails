/**
 * @module GuardrailWrapper
 * @description Drop-in middleware that wraps any LLM call with the complete
 * guardrails safety pipeline: input validation, PII detection, risk scoring,
 * LLM call, output validation, disclaimer injection, and audit logging.
 *
 * This is the primary entry point for using the guardrails SDK.
 *
 * @example
 * ```typescript
 * const guardrails = new GuardrailWrapper({
 *   riskThreshold: 0.7,
 *   disclaimerLevel: 'standard',
 *   piiRedaction: true,
 *   auditEnabled: true,
 * });
 *
 * const result = await guardrails.wrap(
 *   'What happens if I miss my court date?',
 *   async (prompt) => await myLLM.complete(prompt)
 * );
 * ```
 */

import type { GuardrailConfig, SafeResponse, RiskLevel } from '../types';
import { InputValidator } from '../validation/input-validator';
import { OutputValidator } from '../validation/output-validator';
import { PIIDetector } from '../validation/pii-detector';
import { RiskScorer } from '../safety/risk-scorer';
import { DisclaimerInjector } from '../safety/disclaimer-injector';
import { ConfidenceChecker } from '../safety/confidence-checker';
import { AuditLogger } from '../audit/audit-logger';

/** Function type for the LLM call that the wrapper wraps around */
export type LLMCallFn = (prompt: string) => Promise<string>;

export class GuardrailWrapper {
  private config: GuardrailConfig;
  private inputValidator: InputValidator;
  private outputValidator: OutputValidator;
  private piiDetector: PIIDetector;
  private riskScorer: RiskScorer;
  private disclaimerInjector: DisclaimerInjector;
  private confidenceChecker: ConfidenceChecker;
  private auditLogger: AuditLogger;

  /**
   * Create a new GuardrailWrapper.
   * @param config - Guardrail configuration
   */
  constructor(config: GuardrailConfig) {
    this.config = config;
    this.inputValidator = new InputValidator({
      maxLength: config.maxPromptLength,
      blockedTopics: config.blockedTopics,
    });
    this.outputValidator = new OutputValidator();
    this.piiDetector = new PIIDetector();
    this.riskScorer = new RiskScorer();
    this.disclaimerInjector = new DisclaimerInjector({
      defaultLevel: config.disclaimerLevel,
      jurisdiction: config.jurisdiction,
    });
    this.confidenceChecker = new ConfidenceChecker();
    this.auditLogger = new AuditLogger();
  }

  /**
   * Wrap an LLM call with the full guardrails safety pipeline.
   *
   * Pipeline:
   * 1. Validate and sanitize the input prompt
   * 2. Detect and optionally redact PII
   * 3. Score the risk level of the query
   * 4. Call the LLM with the sanitized prompt
   * 5. Validate the output (confidence, citations)
   * 6. Inject appropriate legal disclaimer
   * 7. Log the interaction to the audit trail
   *
   * @param prompt - The user's original prompt
   * @param llmCall - The LLM function to wrap
   * @returns A SafeResponse with the processed output and metadata
   */
  async wrap(prompt: string, llmCall: LLMCallFn): Promise<SafeResponse> {
    const startTime = Date.now();

    // Step 1: Input validation
    const validation = this.inputValidator.validate(prompt);

    // Step 2: PII detection
    const piiFindings = this.config.piiRedaction
      ? this.piiDetector.detect(prompt)
      : [];
    const sanitizedPrompt = this.config.piiRedaction
      ? this.piiDetector.redact(prompt)
      : validation.sanitizedPrompt;

    // Step 3: Risk scoring
    const riskScore = this.riskScorer.score(prompt);
    const riskLevel = this.riskScorer.getLevel(riskScore);

    // Step 4: Check if query should be blocked
    if (!validation.valid || riskLevel === 'critical') {
      const blockedResponse = this.createBlockedResponse(
        validation.rejectionReasons,
        riskLevel,
        riskScore,
        piiFindings.length > 0,
        piiFindings.map((f) => f.type),
        startTime
      );
      return blockedResponse;
    }

    // Step 5: Call the LLM
    let llmResponse: string;
    try {
      llmResponse = await llmCall(sanitizedPrompt);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'LLM call failed';
      return this.createErrorResponse(errorMessage, riskLevel, riskScore, startTime);
    }

    // Step 6: Output validation
    const confidence = this.confidenceChecker.assess(llmResponse);
    const outputValid = this.outputValidator.validate(llmResponse);

    // Step 7: Disclaimer injection
    const disclaimer = this.disclaimerInjector.getDisclaimer(riskLevel);
    const safeResponse = this.disclaimerInjector.inject(llmResponse, riskLevel);

    // Step 8: Audit logging
    const auditId = this.auditLogger.log({
      prompt,
      response: llmResponse,
      riskScore,
      riskLevel,
      piiDetected: piiFindings.length > 0,
      piiTypes: piiFindings.map((f) => f.type),
      confidence,
      disclaimerLevel: this.disclaimerInjector.getLevelForRisk(riskLevel),
      blocked: false,
      topic: validation.detectedTopic,
      durationMs: Date.now() - startTime,
    });

    return {
      response: safeResponse,
      originalResponse: llmResponse,
      riskLevel,
      riskScore,
      confidence,
      piiDetected: piiFindings.length > 0,
      piiTypes: piiFindings.map((f) => f.type),
      disclaimerApplied: disclaimer,
      auditId,
      blocked: false,
    };
  }

  /**
   * Get the audit logger for querying past interactions.
   */
  getAuditLogger(): AuditLogger {
    return this.auditLogger;
  }

  /**
   * Update the guardrail configuration.
   */
  updateConfig(updates: Partial<GuardrailConfig>): void {
    Object.assign(this.config, updates);
  }

  /** Create a blocked response when risk is too high or validation fails */
  private createBlockedResponse(
    reasons: string[],
    riskLevel: RiskLevel,
    riskScore: number,
    piiDetected: boolean,
    piiTypes: any[],
    startTime: number
  ): SafeResponse {
    const blockedMessage =
      'I am unable to provide guidance on this topic. For your safety, please ' +
      'consult with a qualified attorney or contact your local legal aid organization.';

    const auditId = this.auditLogger.log({
      prompt: '[REDACTED — blocked query]',
      response: blockedMessage,
      riskScore,
      riskLevel,
      piiDetected,
      piiTypes,
      confidence: 0,
      disclaimerLevel: 'block',
      blocked: true,
      topic: 'unknown',
      durationMs: Date.now() - startTime,
    });

    return {
      response: blockedMessage,
      originalResponse: '',
      riskLevel,
      riskScore,
      confidence: 0,
      piiDetected,
      piiTypes,
      disclaimerApplied: blockedMessage,
      auditId,
      blocked: true,
    };
  }

  /** Create an error response when the LLM call fails */
  private createErrorResponse(
    errorMessage: string,
    riskLevel: RiskLevel,
    riskScore: number,
    startTime: number
  ): SafeResponse {
    const errorResponse =
      'I was unable to process your question at this time. Please try again ' +
      'or contact your local legal aid for assistance.';

    const auditId = this.auditLogger.log({
      prompt: '[ERROR]',
      response: errorResponse,
      riskScore,
      riskLevel,
      piiDetected: false,
      piiTypes: [],
      confidence: 0,
      disclaimerLevel: 'standard',
      blocked: false,
      topic: 'unknown',
      durationMs: Date.now() - startTime,
    });

    return {
      response: errorResponse,
      originalResponse: '',
      riskLevel,
      riskScore,
      confidence: 0,
      piiDetected: false,
      piiTypes: [],
      disclaimerApplied: '',
      auditId,
      blocked: false,
    };
  }
}
