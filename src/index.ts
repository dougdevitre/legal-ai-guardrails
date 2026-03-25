/**
 * @module @justice-os/ai-guardrails
 * @description AI safety SDK for justice use — prompt validation,
 * legal disclaimers, risk scoring, and comprehensive audit logging.
 * Wraps any LLM with a single `wrap()` call.
 */

export { GuardrailWrapper } from './middleware/guardrail-wrapper';
export { InputValidator } from './validation/input-validator';
export { OutputValidator } from './validation/output-validator';
export { PIIDetector } from './validation/pii-detector';
export { RiskScorer } from './safety/risk-scorer';
export { DisclaimerInjector } from './safety/disclaimer-injector';
export { ConfidenceChecker } from './safety/confidence-checker';
export { AuditLogger } from './audit/audit-logger';
export { ReportGenerator } from './audit/report-generator';

export type {
  RiskLevel,
  DisclaimerLevel,
  PIIType,
  LegalTopic,
  GuardrailConfig,
  SafeResponse,
  SafetyReport,
  PIIFinding,
  Disclaimer,
  AuditEntry,
  RiskWeights,
  ValidationResult,
} from './types';
