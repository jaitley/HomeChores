import { describe, it, expect } from 'vitest';
import { WAGE_PER_MINUTE, DEFAULT_SUGGESTIONS, calculateEarnings } from '../../../shared/constants/choreSuggestions';

describe('choreSuggestions constants', () => {
  it('has correct WAGE_PER_MINUTE', () => {
    expect(WAGE_PER_MINUTE).toBeCloseTo(0.25);
  });

  it('DEFAULT_SUGGESTIONS has 15 entries', () => {
    expect(DEFAULT_SUGGESTIONS).toHaveLength(15);
  });

  it('each suggestion has required fields', () => {
    DEFAULT_SUGGESTIONS.forEach(s => {
      expect(s).toHaveProperty('title');
      expect(s).toHaveProperty('durationMin');
      expect(s).toHaveProperty('category');
      expect(typeof s.title).toBe('string');
      expect(typeof s.durationMin).toBe('number');
      expect(typeof s.category).toBe('string');
    });
  });

  it('calculateEarnings returns correct values', () => {
    expect(calculateEarnings(20)).toBe(5.00);
    expect(calculateEarnings(15)).toBe(3.75);
    expect(calculateEarnings(8)).toBe(2.00);
  });

  it('calculateEarnings handles edge cases', () => {
    expect(calculateEarnings(0)).toBe(0);
    expect(calculateEarnings(null)).toBe(0);
    expect(calculateEarnings(NaN)).toBe(0);
    expect(calculateEarnings(5)).toBeCloseTo(1.25);
  });
});
