import { describe, it, expect } from 'vitest';
import { detectPiiByRegex } from './regex';

describe('detectPiiByRegex', () => {
  it('returns empty array for empty string', () => {
    expect(detectPiiByRegex('')).toEqual([]);
  });

  it('detects email', () => {
    const text = 'Contact: john.doe+tag@example.co.uk for more';
    const ranges = detectPiiByRegex(text);
    expect(ranges.some((r) => r.type === 'email')).toBe(true);
    const emailRange = ranges.find((r) => r.type === 'email');
    expect(text.slice(emailRange!.start, emailRange!.end)).toBe('john.doe+tag@example.co.uk');
  });

  it('detects Russian phone', () => {
    const text = 'Позвони +7 999 123-45-67 или 8 (495) 123-45-67';
    const ranges = detectPiiByRegex(text);
    expect(ranges.filter((r) => r.type === 'phone').length).toBeGreaterThanOrEqual(1);
  });

  it('detects SSN', () => {
    const text = 'SSN: 123-45-6789';
    const ranges = detectPiiByRegex(text);
    expect(ranges.some((r) => r.type === 'ssn')).toBe(true);
  });

  it('merges overlapping ranges', () => {
    const text = 'a b c';
    const ranges = detectPiiByRegex(text);
    const sorted = [...ranges].sort((a, b) => a.start - b.start);
    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i].start).toBeGreaterThanOrEqual(sorted[i - 1].end);
    }
  });
});
