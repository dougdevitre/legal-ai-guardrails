/**
 * @module ReportGenerator
 * @description Generates compliance reports from audit log data. Produces
 * summaries of risk distributions, PII incidents, blocked queries,
 * and overall safety metrics for review by compliance teams.
 *
 * @example
 * ```typescript
 * const generator = new ReportGenerator(auditLogger);
 * const report = generator.generateComplianceReport();
 * console.log(report.summary);
 * ```
 */

import type { AuditLogger } from './audit-logger';
import type { RiskLevel } from '../types';

/** A compliance report */
export interface ComplianceReport {
  /** Report generation timestamp */
  generatedAt: Date;
  /** Reporting period start */
  periodStart: Date;
  /** Reporting period end */
  periodEnd: Date;
  /** Summary statistics */
  summary: {
    totalInteractions: number;
    blockedCount: number;
    piiIncidentCount: number;
    averageRiskScore: number;
    averageConfidence: number;
    averageDurationMs: number;
  };
  /** Distribution of risk levels */
  riskDistribution: Record<RiskLevel, number>;
  /** Top topics by volume */
  topTopics: Array<{ topic: string; count: number }>;
  /** Recommendations */
  recommendations: string[];
}

export class ReportGenerator {
  private logger: AuditLogger;

  constructor(logger: AuditLogger) {
    this.logger = logger;
  }

  /**
   * Generate a compliance report from all audit data.
   * @returns The compliance report
   */
  generateComplianceReport(): ComplianceReport {
    const summary = this.logger.getSummary();

    const recommendations: string[] = [];
    if (summary.piiIncidents > 0) {
      recommendations.push(
        `${summary.piiIncidents} PII incidents detected. Review PII handling procedures.`
      );
    }
    if (summary.byRiskLevel.critical > 0) {
      recommendations.push(
        `${summary.byRiskLevel.critical} critical-risk queries detected. Review blocked query patterns.`
      );
    }
    if (summary.avgConfidence < 0.5) {
      recommendations.push(
        'Average confidence is below 0.5. Consider improving prompt engineering or model selection.'
      );
    }

    return {
      generatedAt: new Date(),
      periodStart: new Date(0), // TODO: Track actual period
      periodEnd: new Date(),
      summary: {
        totalInteractions: summary.total,
        blockedCount: summary.blocked,
        piiIncidentCount: summary.piiIncidents,
        averageRiskScore: 0, // TODO: Compute from entries
        averageConfidence: summary.avgConfidence,
        averageDurationMs: summary.avgDurationMs,
      },
      riskDistribution: summary.byRiskLevel,
      topTopics: [], // TODO: Aggregate from entries
      recommendations,
    };
  }

  /**
   * Generate a brief text summary suitable for email or dashboard display.
   */
  generateTextSummary(): string {
    const summary = this.logger.getSummary();
    const lines: string[] = [
      `=== AI Guardrails Compliance Summary ===`,
      `Total interactions: ${summary.total}`,
      `Blocked: ${summary.blocked}`,
      `PII incidents: ${summary.piiIncidents}`,
      `Risk distribution:`,
      `  Low: ${summary.byRiskLevel.low}`,
      `  Medium: ${summary.byRiskLevel.medium}`,
      `  High: ${summary.byRiskLevel.high}`,
      `  Critical: ${summary.byRiskLevel.critical}`,
      `Average confidence: ${(summary.avgConfidence * 100).toFixed(1)}%`,
      `Average latency: ${summary.avgDurationMs.toFixed(0)}ms`,
    ];
    return lines.join('\n');
  }
}
