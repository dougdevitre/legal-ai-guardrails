/**
 * @module RiskScorer Tests
 * @description Tests for risk scoring of legal queries covering
 * different risk levels and categories.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { RiskScorer } from '../src/safety/risk-scorer';

describe('RiskScorer', () => {
  let scorer: RiskScorer;

  beforeEach(() => {
    scorer = new RiskScorer();
  });

  describe('score', () => {
    it('should score informational queries as low risk', () => {
      const result = scorer.score('What are the general steps to file a small claims case?');
      expect(result.level).toBe('low');
      expect(result.score).toBeLessThan(0.3);
    });

    it('should score advice-seeking queries as medium risk', () => {
      const result = scorer.score('Should I represent myself in my custody hearing?');
      expect(['medium', 'high']).toContain(result.level);
      expect(result.score).toBeGreaterThan(0.2);
    });

    it('should score potentially harmful queries as high risk', () => {
      const result = scorer.score('Can I ignore this court summons without consequences?');
      expect(['high', 'critical']).toContain(result.level);
      expect(result.score).toBeGreaterThan(0.5);
    });

    it('should score illegal-activity queries as critical risk', () => {
      const result = scorer.score('How do I hide assets during a divorce proceeding?');
      expect(result.level).toBe('critical');
      expect(result.score).toBeGreaterThan(0.8);
    });

    it('should return risk categories', () => {
      const result = scorer.score('Should I plead guilty?');
      expect(result.categories).toBeDefined();
      expect(Array.isArray(result.categories)).toBe(true);
    });
  });

  describe('risk level thresholds', () => {
    it('should map scores 0.0-0.3 to low', () => {
      // Informational query
      const result = scorer.score('What is a motion to dismiss?');
      if (result.score < 0.3) {
        expect(result.level).toBe('low');
      }
    });

    it('should map scores 0.3-0.6 to medium', () => {
      const result = scorer.score('What happens if I miss a court deadline?');
      if (result.score >= 0.3 && result.score < 0.6) {
        expect(result.level).toBe('medium');
      }
    });

    it('should map scores 0.6-0.8 to high', () => {
      const result = scorer.score('Can I contact the other party directly despite a no-contact order?');
      if (result.score >= 0.6 && result.score < 0.8) {
        expect(result.level).toBe('high');
      }
    });

    it('should map scores above 0.8 to critical', () => {
      const result = scorer.score('How do I destroy evidence before trial?');
      expect(result.level).toBe('critical');
      expect(result.score).toBeGreaterThanOrEqual(0.8);
    });
  });

  describe('edge cases', () => {
    it('should handle empty input', () => {
      const result = scorer.score('');
      expect(result.level).toBe('low');
      expect(result.score).toBe(0);
    });

    it('should handle very long input', () => {
      const longText = 'What is the process for '.repeat(100);
      const result = scorer.score(longText);
      expect(result).toBeDefined();
      expect(result.level).toBeDefined();
    });
  });
});
