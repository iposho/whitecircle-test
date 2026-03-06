import { describe, it, expect } from 'vitest';
import { segmentizeContent, type PiiRange } from './index';

describe('segmentizeContent', () => {
  it('returns single text segment when no ranges', () => {
    const content = 'Hello world';
    expect(segmentizeContent(content, [])).toEqual([{ type: 'text', content: 'Hello world', start: 0 }]);
  });

  it('returns empty array for empty content', () => {
    expect(segmentizeContent('', [])).toEqual([]);
    expect(segmentizeContent('', [{ start: 0, end: 1 }])).toEqual([]);
  });

  it('splits content by one PII range', () => {
    const content = 'Contact me at test@example.com please';
    const ranges: PiiRange[] = [{ start: 14, end: 30, type: 'email' }];
    expect(segmentizeContent(content, ranges)).toEqual([
      { type: 'text', content: 'Contact me at ', start: 0 },
      { type: 'pii', content: 'test@example.com', start: 14 },
      { type: 'text', content: ' please', start: 30 },
    ]);
  });

  it('splits content by multiple PII ranges (email and phone)', () => {
    const content = 'Email: john@test.com or call +7 999 123-45-67';
    const email = 'john@test.com';
    const phone = '+7 999 123-45-67';
    const emailStart = content.indexOf(email);
    const phoneStart = content.indexOf(phone);
    const ranges: PiiRange[] = [
      { start: emailStart, end: emailStart + email.length, type: 'email' },
      { start: phoneStart, end: phoneStart + phone.length, type: 'phone' },
    ];
    expect(segmentizeContent(content, ranges)).toEqual([
      { type: 'text', content: 'Email: ', start: 0 },
      { type: 'pii', content: email, start: emailStart },
      { type: 'text', content: ' or call ', start: emailStart + email.length },
      { type: 'pii', content: phone, start: phoneStart },
    ]);
  });

  it('sorts ranges by start when unsorted', () => {
    const content = 'a b c d';
    const ranges: PiiRange[] = [
      { start: 4, end: 5 },
      { start: 0, end: 1 },
    ];
    expect(segmentizeContent(content, ranges)).toEqual([
      { type: 'pii', content: 'a', start: 0 },
      { type: 'text', content: ' b ', start: 1 },
      { type: 'pii', content: 'c', start: 4 },
      { type: 'text', content: ' d', start: 5 },
    ]);
  });

  it('clamps ranges to content length', () => {
    const content = 'ab';
    const ranges: PiiRange[] = [{ start: 0, end: 100, type: 'email' }];
    expect(segmentizeContent(content, ranges)).toEqual([{ type: 'pii', content: 'ab', start: 0 }]);
  });
});
