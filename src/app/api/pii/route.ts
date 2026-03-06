import { openai } from '@ai-sdk/openai';
import { generateText } from 'ai';
import {
  PII_MAX_TEXT_LENGTH,
  PII_LLM_MIN_LENGTH,
  detectPiiByRegex,
  rangesOverlap,
  type PiiRange,
} from '@/lib/pii';

const MAX_OUTPUT_TOKENS = 512;

const PII_SYSTEM_LLM = `You are a PII detector. Output a JSON array of objects with "start" and "end" (0-based character indices).
Optionally include "type": "name", "address", "id" (passport, SSN, document numbers).
IMPORTANT: Detect ONLY full names, physical addresses, and document/ID numbers. Do NOT list emails or phone numbers — they are already detected by another system.
Be attentive: names (e.g. "Иван Иванов", "John Smith"), street addresses, passport numbers, SSN.
Output ONLY a valid JSON array, no markdown, no explanation. Example: [{"start":0,"end":10,"type":"name"}]
If nothing to add, output: []`;

function parseRanges(raw: string): Array<{ start: number; end: number; type?: string }> {
  const trimmed = raw.trim().replace(/^```\w*\n?|\n?```$/g, '').trim();
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(
    (item): item is { start: number; end: number; type?: string } => {
      if (
        item == null ||
        typeof item !== 'object' ||
        typeof (item as { start?: unknown }).start !== 'number' ||
        typeof (item as { end?: unknown }).end !== 'number'
      )
        return false;
      const { start, end } = item as { start: number; end: number };
      return start < end;
    }
  );
}

export async function POST(req: Request) {
  let body: { text?: string };
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const text = typeof body?.text === 'string' ? body.text : '';
  if (!text.trim()) {
    return Response.json({ ranges: [] });
  }

  const truncated = text.length > PII_MAX_TEXT_LENGTH ? text.slice(0, PII_MAX_TEXT_LENGTH) : text;

  // 1) Первичный детект по regex (email, phone, карты, SSN и т.д.) — без LLM
  const regexRanges = detectPiiByRegex(truncated);

  // 2) Короткий текст: только regex, экономим вызов LLM
  if (truncated.length < PII_LLM_MIN_LENGTH) {
    return Response.json({ ranges: regexRanges });
  }

  // 3) Длинный текст: LLM для имён, адресов, документов; при ошибке возвращаем хотя бы regex
  let llmRanges: Array<{ start: number; end: number; type?: string }> = [];
  try {
    const { text: output } = await generateText({
      model: openai('gpt-4o-mini'),
      system: PII_SYSTEM_LLM,
      prompt: `Find only names, addresses, and document/ID numbers (indices in the text below). Emails and phones are already handled.\n\n${truncated}`,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    });
    llmRanges = parseRanges(output || '[]');
  } catch {
    return Response.json({ ranges: regexRanges });
  }

  const normalizedLlm = mergeOverlapping(llmRanges);
  const merged = mergeRanges(regexRanges, normalizedLlm);
  return Response.json({ ranges: merged });
}

/** Merges overlapping ranges (by start); sorts by start. */
function mergeOverlapping(ranges: Array<{ start: number; end: number; type?: string }>): Array<{ start: number; end: number; type?: string }> {
  if (ranges.length <= 1) return [...ranges].sort((a, b) => a.start - b.start);
  const sorted = [...ranges].sort((a, b) => a.start - b.start);
  const out = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const prev = out[out.length - 1];
    const curr = sorted[i];
    if (curr.start < prev.end) {
      if (curr.end > prev.end) out[out.length - 1] = { ...prev, end: curr.end };
    } else {
      out.push(curr);
    }
  }
  return out;
}

function mergeRanges(regexRanges: PiiRange[], llmRanges: Array<{ start: number; end: number; type?: string }>): PiiRange[] {
  const nonOverlapping = llmRanges.filter(
    (r) => !rangesOverlap(r.start, r.end, regexRanges)
  );
  const combined = [...regexRanges, ...nonOverlapping];
  return combined.sort((a, b) => a.start - b.start);
}
