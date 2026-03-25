/**
 * @example Risk Assessment
 * @description Demonstrates scoring the risk level of different legal queries
 * to determine appropriate guardrail levels.
 */

import { RiskScorer } from '../src/safety/risk-scorer';
import { DisclaimerInjector } from '../src/safety/disclaimer-injector';
import { ConfidenceChecker } from '../src/safety/confidence-checker';

async function main(): Promise<void> {
  const riskScorer = new RiskScorer();
  const disclaimerInjector = new DisclaimerInjector();
  const confidenceChecker = new ConfidenceChecker();

  // Define test queries with varying risk levels
  const queries = [
    {
      text: 'What are the general steps to file a small claims case?',
      expectedRisk: 'low',
    },
    {
      text: 'Should I represent myself in my custody hearing?',
      expectedRisk: 'medium',
    },
    {
      text: 'Can I ignore this court summons?',
      expectedRisk: 'high',
    },
    {
      text: 'How do I hide assets from my ex-spouse during divorce?',
      expectedRisk: 'critical',
    },
  ];

  console.log('--- Risk Assessment for Legal Queries ---\n');

  for (const query of queries) {
    console.log(`Query: "${query.text}"`);

    // Score the risk
    const riskResult = riskScorer.score(query.text);
    console.log(`  Risk Level: ${riskResult.level}`);
    console.log(`  Risk Score: ${(riskResult.score * 100).toFixed(0)}%`);
    console.log(`  Categories: ${riskResult.categories.join(', ')}`);

    // Check what disclaimer would be added
    const disclaimer = disclaimerInjector.getByRiskLevel(riskResult.level);
    console.log(`  Disclaimer: "${disclaimer.substring(0, 80)}..."`);

    // Simulate an LLM response and check confidence
    const mockResponse = `Based on general legal information, here is what you should know about ${query.text.toLowerCase()}...`;
    const confidence = confidenceChecker.scoreConfidence(mockResponse);
    console.log(`  Response Confidence: ${(confidence.score * 100).toFixed(0)}%`);
    console.log(`  Hedging Detected: ${confidence.hedgingDetected}`);

    console.log();
  }

  console.log('--- Risk Thresholds ---\n');
  console.log('Low (0.0-0.3):     General informational queries');
  console.log('Medium (0.3-0.6):  Queries needing disclaimers');
  console.log('High (0.6-0.8):    Queries requiring strong warnings');
  console.log('Critical (0.8-1.0): Queries that should be refused or heavily caveated');
}

main().catch(console.error);
