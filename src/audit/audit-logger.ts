/**
 * @module AuditLogger
 * @description Records every guardrail interaction for compliance, security
 * review, and safety monitoring. Logs prompt hashes (not raw prompts),
 * risk scores, PII detections, disclaimer applications, and response metadata.
 *
 * @example
 * ```typescript
 * const logger = new AuditLogger();
 * const auditId = logger.log({
 *   prompt: 'What about my eviction?',
 *   response: 'You should file an answer...',
 *   riskScore: 0.65,
 *   riskLevel: 'high',
 *   piiDetected: false,
 *   piiTypes: [],
 *   confidence: 0.72,
 *   disclaimerLevel: 'enhanced',
 *   blocked: false,
 *   topic: 'eviction',
 *   durationMs: 450,
 * });
 * ```
 */

import type { AuditEntry, RiskLevel, DisclaimerLevel, LegalTopic, PIIType } from '../types';

export interface AuditLogInput {
  prompt: string;
  response: string;
  riskScore: number;
  riskLevel: RiskLevel;
  piiDetected: boolean;
  piiTypes: PIIType[];
  confidence: number;
  disclaimerLevel: DisclaimerLevel;
  blocked: boolean;
  topic: LegalTopic;
  durationMs: number;
}

export class AuditLogger {
  /** In-memory audit log (replace with persistent storage in production) */
  private entries: AuditEntry[] = [];

  /**
   * Log a guardrail interaction.
   * @param input - The interaction details
   * @returns The audit entry ID
   */
  log(input: AuditLogInput): string {
    const entry: AuditEntry = {
      id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: new Date(),
      promptHash: this.hash(input.prompt),
      promptLength: input.prompt.length,
      topic: input.topic,
      riskScore: input.riskScore,
      riskLevel: input.riskLevel,
      piiDetected: input.piiDetected,
      piiTypes: input.piiTypes,
      confidence: input.confidence,
      disclaimerLevel: input.disclaimerLevel,
      blocked: input.blocked,
      responseHash: this.hash(input.response),
      durationMs: input.durationMs,
    };

    this.entries.push(entry);
    return entry.id;
  }

  /**
   * Query audit entries by risk level.
   */
  queryByRiskLevel(riskLevel: RiskLevel): AuditEntry[] {
    return this.entries.filter((e) => e.riskLevel === riskLevel);
  }

  /**
   * Get all blocked interactions.
   */
  getBlocked(): AuditEntry[] {
    return this.entries.filter((e) => e.blocked);
  }

  /**
   * Get all entries with PII detections.
   */
  getPIIIncidents(): AuditEntry[] {
    return this.entries.filter((e) => e.piiDetected);
  }

  /**
   * Get an entry by ID.
   */
  getEntry(id: string): AuditEntry | undefined {
    return this.entries.find((e) => e.id === id);
  }

  /**
   * Get total entry count.
   */
  getCount(): number {
    return this.entries.length;
  }

  /**
   * Get summary statistics.
   */
  getSummary(): {
    total: number;
    byRiskLevel: Record<RiskLevel, number>;
    blocked: number;
    piiIncidents: number;
    avgDurationMs: number;
    avgConfidence: number;
  } {
    const byRiskLevel: Record<RiskLevel, number> = { low: 0, medium: 0, high: 0, critical: 0 };
    let totalDuration = 0;
    let totalConfidence = 0;

    for (const entry of this.entries) {
      byRiskLevel[entry.riskLevel]++;
      totalDuration += entry.durationMs;
      totalConfidence += entry.confidence;
    }

    return {
      total: this.entries.length,
      byRiskLevel,
      blocked: this.getBlocked().length,
      piiIncidents: this.getPIIIncidents().length,
      avgDurationMs: this.entries.length > 0 ? totalDuration / this.entries.length : 0,
      avgConfidence: this.entries.length > 0 ? totalConfidence / this.entries.length : 0,
    };
  }

  /**
   * Export all entries as JSON (for compliance reporting).
   */
  exportJSON(): string {
    return JSON.stringify(this.entries, null, 2);
  }

  /** Simple hash function for privacy-preserving logging */
  private hash(input: string): string {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      const char = input.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return `hash-${Math.abs(hash).toString(36)}`;
  }
}
