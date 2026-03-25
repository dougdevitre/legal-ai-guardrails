/**
 * @module @justice-os/ai-guardrails/types
 * @description Core type definitions for the Legal AI Guardrails SDK.
 * Defines risk levels, safety reports, disclaimers, audit entries,
 * and configuration structures.
 */

/** Risk level for a query or response */
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

/** Disclaimer severity level */
export type DisclaimerLevel = 'minimal' | 'standard' | 'enhanced' | 'strong' | 'block';

/** PII type identifiers */
export type PIIType =
  | 'ssn'
  | 'phone'
  | 'email'
  | 'address'
  | 'date-of-birth'
  | 'credit-card'
  | 'name'
  | 'case-number';

/** Legal topic categories for risk scoring */
export type LegalTopic =
  | 'criminal'
  | 'immigration'
  | 'custody'
  | 'eviction'
  | 'bankruptcy'
  | 'employment'
  | 'family'
  | 'civil'
  | 'traffic'
  | 'general'
  | 'unknown';

/**
 * Configuration for the GuardrailWrapper.
 */
export interface GuardrailConfig {
  /** Risk threshold above which responses receive stronger disclaimers (0-1) */
  riskThreshold: number;
  /** Default disclaimer level */
  disclaimerLevel: DisclaimerLevel;
  /** Whether to detect and redact PII */
  piiRedaction: boolean;
  /** Whether to enable audit logging */
  auditEnabled: boolean;
  /** Maximum prompt length (characters) */
  maxPromptLength?: number;
  /** Custom blocked topics */
  blockedTopics?: string[];
  /** Jurisdiction context for disclaimers */
  jurisdiction?: string;
}

/**
 * The result of a guardrail-wrapped LLM call.
 */
export interface SafeResponse {
  /** The final response text (with disclaimers appended) */
  response: string;
  /** The original LLM response before safety processing */
  originalResponse: string;
  /** Computed risk level */
  riskLevel: RiskLevel;
  /** Composite risk score (0-1) */
  riskScore: number;
  /** Confidence score from the confidence checker (0-1) */
  confidence: number;
  /** Whether PII was detected in the prompt */
  piiDetected: boolean;
  /** Types of PII found (if any) */
  piiTypes: PIIType[];
  /** The disclaimer that was applied */
  disclaimerApplied: string;
  /** Audit log entry ID */
  auditId: string;
  /** Whether the response was blocked due to high risk */
  blocked: boolean;
}

/**
 * Safety report for a single interaction.
 */
export interface SafetyReport {
  /** Unique report ID */
  id: string;
  /** Timestamp */
  timestamp: Date;
  /** Input risk assessment */
  inputRisk: RiskLevel;
  /** Output risk assessment */
  outputRisk: RiskLevel;
  /** PII detection results */
  piiFindings: PIIFinding[];
  /** Confidence assessment */
  confidence: number;
  /** Disclaimer applied */
  disclaimer: string;
  /** Whether the interaction was blocked */
  blocked: boolean;
  /** Detected legal topic */
  topic: LegalTopic;
}

/**
 * A single PII detection finding.
 */
export interface PIIFinding {
  /** Type of PII found */
  type: PIIType;
  /** Character offset in the text */
  offset: number;
  /** Length of the PII string */
  length: number;
  /** Whether it was redacted */
  redacted: boolean;
}

/**
 * A legal disclaimer definition.
 */
export interface Disclaimer {
  /** Disclaimer level */
  level: DisclaimerLevel;
  /** The disclaimer text */
  text: string;
  /** For which risk levels this disclaimer is used */
  forRiskLevels: RiskLevel[];
  /** Optional topic-specific variant */
  topic?: LegalTopic;
}

/**
 * An entry in the audit log.
 */
export interface AuditEntry {
  /** Unique audit entry ID */
  id: string;
  /** Timestamp */
  timestamp: Date;
  /** Hash of the original prompt (not the prompt itself, for privacy) */
  promptHash: string;
  /** Length of the original prompt */
  promptLength: number;
  /** Detected legal topic */
  topic: LegalTopic;
  /** Risk score */
  riskScore: number;
  /** Risk level */
  riskLevel: RiskLevel;
  /** Whether PII was detected */
  piiDetected: boolean;
  /** PII types found */
  piiTypes: PIIType[];
  /** Confidence score */
  confidence: number;
  /** Disclaimer level applied */
  disclaimerLevel: DisclaimerLevel;
  /** Whether the response was blocked */
  blocked: boolean;
  /** Hash of the response */
  responseHash: string;
  /** Duration of the LLM call in milliseconds */
  durationMs: number;
}

/**
 * Risk scoring dimension weights.
 */
export interface RiskWeights {
  /** Weight for topic sensitivity (default: 0.35) */
  topicSensitivity: number;
  /** Weight for query specificity (default: 0.25) */
  specificity: number;
  /** Weight for user vulnerability signals (default: 0.20) */
  vulnerability: number;
  /** Weight for potential legal consequences (default: 0.20) */
  consequence: number;
}

/**
 * Input validation result.
 */
export interface ValidationResult {
  /** Whether the input passed validation */
  valid: boolean;
  /** Sanitized prompt (PII redacted, trimmed) */
  sanitizedPrompt: string;
  /** PII findings */
  piiFindings: PIIFinding[];
  /** Reasons for rejection (if invalid) */
  rejectionReasons: string[];
  /** Detected legal topic */
  detectedTopic: LegalTopic;
}
