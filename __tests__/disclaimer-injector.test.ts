/**
 * @module DisclaimerInjector Tests
 * @description Tests for disclaimer injection by risk level.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { DisclaimerInjector } from '../src/safety/disclaimer-injector';
import type { RiskLevel } from '../src/types';

describe('DisclaimerInjector', () => {
  let injector: DisclaimerInjector;

  beforeEach(() => {
    injector = new DisclaimerInjector();
  });

  describe('inject', () => {
    it('should append a disclaimer to the response', () => {
      const response = 'You can file a motion to dismiss.';
      const result = injector.inject(response, 'medium');

      expect(result).toContain(response);
      expect(result.length).toBeGreaterThan(response.length);
    });

    it('should include "not legal advice" wording', () => {
      const result = injector.inject('Some response text.', 'medium');
      expect(result.toLowerCase()).toContain('not legal advice');
    });

    it('should add stronger disclaimers for higher risk levels', () => {
      const lowResult = injector.inject('Response.', 'low');
      const highResult = injector.inject('Response.', 'high');

      // High risk disclaimer should be longer/stronger
      expect(highResult.length).toBeGreaterThan(lowResult.length);
    });
  });

  describe('getDisclaimer', () => {
    it('should return a disclaimer string', () => {
      const disclaimer = injector.getDisclaimer('standard');
      expect(typeof disclaimer).toBe('string');
      expect(disclaimer.length).toBeGreaterThan(0);
    });
  });

  describe('getByRiskLevel', () => {
    it('should return appropriate disclaimer for low risk', () => {
      const disclaimer = injector.getByRiskLevel('low');
      expect(disclaimer).toBeDefined();
      expect(disclaimer.length).toBeGreaterThan(0);
    });

    it('should return appropriate disclaimer for medium risk', () => {
      const disclaimer = injector.getByRiskLevel('medium');
      expect(disclaimer).toBeDefined();
      expect(disclaimer).toContain('not legal advice');
    });

    it('should return appropriate disclaimer for high risk', () => {
      const disclaimer = injector.getByRiskLevel('high');
      expect(disclaimer).toBeDefined();
      expect(disclaimer.toLowerCase()).toContain('attorney');
    });

    it('should return the strongest disclaimer for critical risk', () => {
      const disclaimer = injector.getByRiskLevel('critical');
      expect(disclaimer).toBeDefined();
      expect(disclaimer.length).toBeGreaterThan(
        injector.getByRiskLevel('low').length
      );
    });
  });

  describe('customize', () => {
    it('should allow setting a custom disclaimer template', () => {
      injector.customize('custom', 'CUSTOM DISCLAIMER: {{text}}');
      const disclaimer = injector.getDisclaimer('custom');
      expect(disclaimer).toContain('CUSTOM DISCLAIMER');
    });
  });
});
