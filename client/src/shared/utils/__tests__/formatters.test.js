import { formatCurrency, formatDateTime, formatDate } from '../formatters';

describe('formatters', () => {
  describe('formatCurrency', () => {
    it('formats positive numbers', () => {
      expect(formatCurrency(100)).toBe('$100.00');
      expect(formatCurrency(100.5)).toBe('$100.50');
    });

    it('formats zero', () => {
      expect(formatCurrency(0)).toBe('$0.00');
    });

    it('formats negative numbers', () => {
      expect(formatCurrency(-50)).toBe('-$50.00');
    });
  });

  describe('formatDate', () => {
    it('formats Date objects', () => {
      const date = new Date(Date.UTC(2024, 0, 15));
      const result = formatDate(date);
      // Depending on locale, could be MM/DD/YYYY or DD/MM/YYYY
      // Using a regex to be timezone agnostic
      expect(result).toMatch(/\d{1,2}\/\d{1,2}\/2024/);
    });

    it('returns dash for null/undefined', () => {
      expect(formatDate(null)).toBe('-');
      expect(formatDate(undefined)).toBe('-');
    });
  });

  describe('formatDateTime', () => {
    it('formats Date objects with time', () => {
      const date = new Date(Date.UTC(2024, 0, 15, 10, 30, 0));
      const result = formatDateTime(date);
      expect(result).toMatch(/\d{1,2}\/\d{1,2}\/2024/);
      expect(result).toMatch(/\d{1,2}:\d{2}/);
    });

    it('returns dash for null/undefined', () => {
      expect(formatDateTime(null)).toBe('-');
      expect(formatDateTime(undefined)).toBe('-');
    });
  });
});
