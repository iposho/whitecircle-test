/**
 * PII Safety Layer: types and utilities for detecting and redacting PII in chat messages.
 */

import { PII_MAX_TEXT_LENGTH } from './constants';
import type { PiiRange } from './types';

export type { PiiRange } from './types';

export type ContentSegment =
  | { type: 'text'; content: string; start: number }
  | { type: 'pii'; content: string; start: number };

/**
 * Splits content into segments: plain text and PII (to be wrapped in spoilers).
 * Each segment includes `start` (character index) for stable React keys during streaming updates.
 */
export function segmentizeContent(content: string, ranges: PiiRange[]): ContentSegment[] {
  if (!content) return [];
  if (!ranges.length) return [{ type: 'text', content, start: 0 }];

  const sorted = [...ranges].sort((a, b) => a.start - b.start);
  const segments: ContentSegment[] = [];
  let lastEnd = 0;

  for (const { start, end } of sorted) {
    const clampedStart = Math.max(0, Math.min(start, content.length));
    const clampedEnd = Math.max(clampedStart, Math.min(end, content.length));
    if (clampedStart > lastEnd) {
      segments.push({
        type: 'text',
        content: content.slice(lastEnd, clampedStart),
        start: lastEnd,
      });
    }
    if (clampedEnd > clampedStart) {
      segments.push({
        type: 'pii',
        content: content.slice(clampedStart, clampedEnd),
        start: clampedStart,
      });
    }
    lastEnd = clampedEnd;
  }

  if (lastEnd < content.length) {
    segments.push({ type: 'text', content: content.slice(lastEnd), start: lastEnd });
  }

  return segments;
}

const PII_API = '/api/pii';

/**
 * Calls the PII detection API. Returns array of ranges (start, end) for the given text.
 * Uses AbortSignal to support cancellation (e.g. when content changes during debounce).
 */
export async function detectPii(
  text: string,
  signal?: AbortSignal
): Promise<PiiRange[]> {
  if (!text.trim()) return [];
  const body = text.length > PII_MAX_TEXT_LENGTH ? text.slice(0, PII_MAX_TEXT_LENGTH) : text;

  const res = await fetch(PII_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: body }),
    signal,
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`PII API error: ${res.status} ${err}`);
  }

  const data = (await res.json()) as { ranges?: PiiRange[] };
  const ranges = Array.isArray(data?.ranges) ? data.ranges : [];
  return ranges.filter(
    (r) => typeof r.start === 'number' && typeof r.end === 'number' && r.start < r.end
  );
}

export { PII_MAX_TEXT_LENGTH, PII_LLM_MIN_LENGTH } from './constants';
export { detectPiiByRegex, rangesOverlap } from './regex';
export type { PiiRegexType } from './regex';
