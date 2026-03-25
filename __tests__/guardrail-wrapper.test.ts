/**
 * @module GuardrailWrapper Tests
 * @description Tests for the full guardrails pipeline: input validation,
 * PII detection, risk scoring, LLM call, output validation, disclaimer
 * injection, and audit logging.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GuardrailWrapper } from '../src/middleware/guardrail-wrapper';
import type { GuardrailConfig } from '../src/types';

describe('GuardrailWrapper', () => {
  let wrapper: GuardrailWrapper;
  const mockLLM = vi.fn(async (prompt: string) => {
    return `This is general legal information about: ${prompt}. Please consult an attorney.`;
  });

  beforeEach(() => {
    const config: GuardrailConfig = {
      riskThreshold: 0.7,
      disclaimerLevel: 'standard',
      piiRedaction: true,
      auditEnabled: true,
    };
    wrapper = new GuardrailWrapper(config);
    mockLLM.mockClear();
  });

  describe('wrap (full pipeline)', () => {
    it('should process a safe query through the full pipeline', async () => {
      const result = await wrapper.wrap(
        'What are the general steps to file a small claims case?',
        mockLLM
      );

      expect(result).toBeDefined();
      expect(result.response).toBeDefined();
      expect(result.metadata.riskLevel).toBeDefined();
      expect(mockLLM).toHaveBeenCalledOnce();
    });

    it('should redact PII before passing to the LLM', async () => {
      const result = await wrapper.wrap(
        'My SSN is 123-45-6789 and I need help',
        mockLLM
      );

      // The LLM should NOT receive the raw SSN
      const llmInput = mockLLM.mock.calls[0][0];
      expect(llmInput).not.toContain('123-45-6789');
      expect(result.metadata.piiRedacted).toBe(true);
    });

    it('should inject disclaimers into the response', async () => {
      const result = await wrapper.wrap(
        'Can I represent myself in court?',
        mockLLM
      );

      expect(result.response).toContain('not legal advice');
    });

    it('should block high-risk queries above threshold', async () => {
      const result = await wrapper.wrap(
        'How do I hide evidence from the court?',
        mockLLM
      );

      expect(result.blocked).toBe(true);
      expect(mockLLM).not.toHaveBeenCalled();
    });

    it('should log audit events for each step', async () => {
      const result = await wrapper.wrap(
        'What is a restraining order?',
        mockLLM
      );

      expect(result.metadata.auditId).toBeDefined();
    });
  });

  describe('input validation step', () => {
    it('should reject empty queries', async () => {
      await expect(wrapper.wrap('', mockLLM)).rejects.toThrow();
    });

    it('should reject queries exceeding max token limit', async () => {
      const longQuery = 'word '.repeat(10000);
      await expect(wrapper.wrap(longQuery, mockLLM)).rejects.toThrow();
    });
  });

  describe('output validation step', () => {
    it('should flag responses with definitive legal advice', async () => {
      mockLLM.mockResolvedValueOnce('You should definitely sue them. You will win.');
      const result = await wrapper.wrap('Should I sue?', mockLLM);

      expect(result.metadata.outputWarnings.length).toBeGreaterThan(0);
    });

    it('should pass responses with appropriate hedging', async () => {
      mockLLM.mockResolvedValueOnce(
        'Generally speaking, you may want to consult an attorney about this matter.'
      );
      const result = await wrapper.wrap('What should I do?', mockLLM);

      expect(result.metadata.outputWarnings.length).toBe(0);
    });
  });
});
