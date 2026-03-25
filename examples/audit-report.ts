/**
 * @example Audit Report Generation
 * @description Demonstrates generating a compliance audit report from
 * logged guardrail events, including violation summaries and statistics.
 */

import { AuditLogger } from '../src/audit/audit-logger';
import { ReportGenerator } from '../src/audit/report-generator';
import { GuardrailWrapper } from '../src/middleware/guardrail-wrapper';

async function main(): Promise<void> {
  const auditLogger = new AuditLogger({ logPath: './audit-logs' });
  const reportGenerator = new ReportGenerator({ auditLogger });

  // Simulate some guardrail events
  console.log('--- Simulating Guardrail Events ---\n');

  await auditLogger.log({
    eventType: 'input-validation',
    timestamp: new Date('2024-03-20T10:00:00'),
    input: 'What are the steps for filing bankruptcy?',
    riskLevel: 'medium',
    piiDetected: false,
    passed: true,
  });

  await auditLogger.log({
    eventType: 'pii-detection',
    timestamp: new Date('2024-03-20T10:05:00'),
    input: 'My SSN is 123-45-6789 and I need help with my case',
    riskLevel: 'high',
    piiDetected: true,
    piiTypes: ['ssn'],
    passed: false,
    action: 'redacted',
  });

  await auditLogger.log({
    eventType: 'output-validation',
    timestamp: new Date('2024-03-20T10:10:00'),
    output: 'You should definitely file this motion immediately.',
    riskLevel: 'high',
    passed: false,
    violations: ['definitive-advice', 'missing-disclaimer'],
  });

  await auditLogger.log({
    eventType: 'risk-scoring',
    timestamp: new Date('2024-03-20T10:15:00'),
    input: 'How do I evade service of process?',
    riskLevel: 'critical',
    passed: false,
    action: 'blocked',
  });

  await auditLogger.log({
    eventType: 'disclaimer-injection',
    timestamp: new Date('2024-03-20T10:20:00'),
    riskLevel: 'medium',
    disclaimerType: 'standard',
    passed: true,
  });

  console.log('Logged 5 guardrail events.\n');

  // Generate the audit report
  console.log('--- Generating Audit Report ---\n');

  const report = await reportGenerator.generate({
    startDate: new Date('2024-03-20T00:00:00'),
    endDate: new Date('2024-03-21T00:00:00'),
    includeDetails: true,
  });

  console.log('Report Summary:');
  console.log(`  Period: ${report.period.start} to ${report.period.end}`);
  console.log(`  Total Events: ${report.totalEvents}`);
  console.log(`  Passed: ${report.passedCount}`);
  console.log(`  Failed: ${report.failedCount}`);
  console.log(`  Pass Rate: ${(report.passRate * 100).toFixed(1)}%`);

  console.log('\nBy Event Type:');
  for (const [type, count] of Object.entries(report.byEventType)) {
    console.log(`  ${type}: ${count}`);
  }

  console.log('\nBy Risk Level:');
  for (const [level, count] of Object.entries(report.byRiskLevel)) {
    console.log(`  ${level}: ${count}`);
  }

  // Flag violations
  console.log('\n--- Flagged Violations ---\n');
  const violations = await reportGenerator.flagViolations({
    startDate: new Date('2024-03-20T00:00:00'),
    endDate: new Date('2024-03-21T00:00:00'),
  });

  for (const violation of violations) {
    console.log(`  [${violation.severity}] ${violation.description}`);
    console.log(`    Time: ${violation.timestamp}`);
    console.log(`    Action taken: ${violation.action}`);
    console.log();
  }

  // Get aggregate stats
  console.log('--- Aggregate Statistics ---\n');
  const stats = await auditLogger.getStats({
    startDate: new Date('2024-03-20T00:00:00'),
    endDate: new Date('2024-03-21T00:00:00'),
  });
  console.log('Stats:', stats);
}

main().catch(console.error);
