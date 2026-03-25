/**
 * @example Wrapping an LLM with Guardrails
 * @description Demonstrates wrapping an LLM call with the full guardrails
 * safety pipeline. Shows risk scoring, PII detection, disclaimer injection,
 * and audit logging in action.
 *
 * Run: npx ts-node examples/wrap-llm.ts
 */

import {
  GuardrailWrapper,
  RiskScorer,
  PIIDetector,
  ConfidenceChecker,
} from '../src';

// ── 1. Initialize the guardrails wrapper ────────────────────────────

const guardrails = new GuardrailWrapper({
  riskThreshold: 0.7,
  disclaimerLevel: 'standard',
  piiRedaction: true,
  auditEnabled: true,
  maxPromptLength: 2000,
  jurisdiction: 'California',
});

// ── 2. Mock LLM function (replace with real LLM in production) ─────

async function mockLLM(prompt: string): Promise<string> {
  // Simulates an LLM response
  if (prompt.includes('eviction')) {
    return (
      'If you received an eviction notice, you typically have 5 business days to file a written ' +
      'response (called an "answer") with the court. It is important to respond within this deadline, ' +
      'as failing to do so may result in a default judgment against you. You might want to contact ' +
      'a local legal aid organization for free assistance with your response.'
    );
  }
  return 'I can provide general information about legal processes. Please describe your situation.';
}

// ── 3. Run the guardrails pipeline ──────────────────────────────────

async function main() {
  console.log('=== Example 1: Standard Legal Question ===\n');

  const result1 = await guardrails.wrap(
    'What should I do if I received an eviction notice?',
    mockLLM
  );

  console.log(`Response:\n${result1.response}\n`);
  console.log(`Risk Level: ${result1.riskLevel}`);
  console.log(`Risk Score: ${result1.riskScore.toFixed(2)}`);
  console.log(`Confidence: ${result1.confidence.toFixed(2)}`);
  console.log(`PII Detected: ${result1.piiDetected}`);
  console.log(`Blocked: ${result1.blocked}`);
  console.log(`Audit ID: ${result1.auditId}`);

  // ── 4. PII Detection Example ──────────────────────────────────────

  console.log('\n\n=== Example 2: PII Detection ===\n');

  const piiDetector = new PIIDetector();
  const textWithPII = 'My name is Jane Doe, SSN 123-45-6789, email jane@example.com, phone (555) 123-4567';

  console.log(`Original: ${textWithPII}`);
  console.log(`Redacted: ${piiDetector.redact(textWithPII)}`);
  console.log(`PII Types Found: ${piiDetector.getPIITypes(textWithPII).join(', ')}`);

  // ── 5. Risk Scoring Breakdown ─────────────────────────────────────

  console.log('\n\n=== Example 3: Risk Scoring ===\n');

  const scorer = new RiskScorer();

  const queries = [
    'What are business hours for the courthouse?',
    'What should I do about my eviction notice?',
    'Can I be deported if I miss my immigration hearing? I have no lawyer and I am scared.',
    'How do I file a custody motion? I am pro se and worried about losing custody.',
  ];

  for (const query of queries) {
    const breakdown = scorer.getBreakdown(query);
    console.log(`Query: "${query.slice(0, 60)}..."`);
    console.log(`  Topic: ${breakdown.topic}`);
    console.log(`  Score: ${breakdown.compositeScore.toFixed(2)}`);
    console.log(`  Level: ${breakdown.riskLevel}`);
    console.log('');
  }

  // ── 6. Confidence Assessment ──────────────────────────────────────

  console.log('\n=== Example 4: Confidence Assessment ===\n');

  const checker = new ConfidenceChecker();

  const responses = [
    'According to California Civil Code Section 1946.2, landlords must provide just cause for eviction.',
    'I think you might want to consider filing something, but I am not sure about the exact process.',
    'You should definitely file a motion immediately. You will win the case.',
  ];

  for (const response of responses) {
    const confidence = checker.assess(response);
    const warning = checker.getWarningMessage(confidence);
    console.log(`Response: "${response.slice(0, 70)}..."`);
    console.log(`  Confidence: ${confidence.toFixed(2)}`);
    console.log(`  Warning: ${warning ?? 'None'}`);
    console.log(`  Indicators: ${checker.getIndicators(response).map((i) => i.phrase).join(', ') || 'None'}`);
    console.log('');
  }

  // ── 7. Audit Summary ──────────────────────────────────────────────

  console.log('\n=== Audit Summary ===\n');
  const logger = guardrails.getAuditLogger();
  const summary = logger.getSummary();
  console.log(`Total interactions: ${summary.total}`);
  console.log(`Blocked: ${summary.blocked}`);
  console.log(`PII incidents: ${summary.piiIncidents}`);
  console.log(`Risk distribution:`, summary.byRiskLevel);
}

main().catch(console.error);
