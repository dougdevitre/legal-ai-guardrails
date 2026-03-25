/**
 * @example PII Redaction
 * @description Demonstrates detecting and redacting personally identifiable
 * information (PII) from legal text before sending to an LLM.
 */

import { PIIDetector } from '../src/validation/pii-detector';
import { InputValidator } from '../src/validation/input-validator';

async function main(): Promise<void> {
  const piiDetector = new PIIDetector();
  const inputValidator = new InputValidator({ piiRedaction: true });

  // Sample legal text containing various PII
  const legalText = `
    My client, John Smith (SSN: 123-45-6789), resides at
    742 Evergreen Terrace, Springfield, IL 62704. He can be reached
    at (555) 123-4567 or john.smith@email.com.

    His credit card ending in 4242 was used for the transaction
    on March 15, 2024. His driver's license number is D400-1234-5678.

    The opposing party, Jane Doe (DOB: 01/15/1985), filed the
    complaint on behalf of Acme Corp.
  `;

  console.log('--- PII Detection ---\n');

  // Detect PII in the text
  const detections = piiDetector.detect(legalText);
  console.log(`Found ${detections.length} PII instances:\n`);
  for (const detection of detections) {
    console.log(`  Type: ${detection.type}`);
    console.log(`  Value: ${detection.value}`);
    console.log(`  Confidence: ${(detection.confidence * 100).toFixed(0)}%`);
    console.log(`  Position: ${detection.start}-${detection.end}`);
    console.log();
  }

  console.log('--- PII Redaction ---\n');

  // Redact PII from the text
  const redacted = piiDetector.redact(legalText);
  console.log('Redacted text:');
  console.log(redacted);

  console.log('\n--- Input Validation with PII Check ---\n');

  // Validate input (includes PII check)
  const validation = inputValidator.validate(legalText);
  console.log('Validation result:');
  console.log('  Valid:', validation.valid);
  console.log('  PII detected:', validation.piiDetected);
  console.log('  Warnings:', validation.warnings);

  // Sanitize the input (redact PII automatically)
  const sanitized = inputValidator.sanitize(legalText);
  console.log('\nSanitized input (first 200 chars):');
  console.log(sanitized.substring(0, 200) + '...');
}

main().catch(console.error);
