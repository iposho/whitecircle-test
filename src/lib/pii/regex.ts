/**
 * Regex-based PII detection: быстрый первичный детект без LLM.
 * Используется для email, телефонов, карт, SSN и т.п. с чёткими форматами.
 */

import type { PiiRange } from './types';

export type PiiRegexType = 'email' | 'phone' | 'credit_card' | 'ssn' | 'id_number';

interface PiiPattern {
  type: PiiRegexType;
  regex: RegExp;
}

// Маски с приоритетом: более специфичные первыми (меньше ложных срабатываний)
const PII_PATTERNS: PiiPattern[] = [
  // SSN: XXX-XX-XXXX (только если не часть длинного числа)
  {
    type: 'ssn',
    regex: /\b\d{3}-\d{2}-\d{4}\b/g,
  },
  // Карты: 4 группы по 4 цифр с разделителями (пробел/дефис) или 15–16 цифр подряд (Visa/MC)
  {
    type: 'credit_card',
    regex: /\b(?:\d{4}[\s-]?){3}\d{4}\b|\b\d{15,16}\b/g,
  },
  // Email: локаль@домен.зона (упрощённо, без экзотики)
  {
    type: 'email',
    regex: /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g,
  },
  // Телефоны: +7/8/+1, скобки, пробелы, дефисы, точки
  {
    type: 'phone',
    regex: /(?:\+7|8)[\s(-]?\d{3}[\s)-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}\b|\+\d{1,3}[\s.-]?\(?\d{2,4}\)?[\s.-]?\d{2,4}[\s.-]?\d{2,4}[\s.-]?\d{2,4}\b|\b\d{3}[-.\s]?\d{3}[-.\s]?\d{2}[-.\s]?\d{2}\b/g,
  },
  // Короткие "ID-подобные" последовательности (паспорт, номер полиса и т.д.): серия/номер вида 12 34 567890
  {
    type: 'id_number',
    regex: /\b\d{2}\s?\d{2}\s?\d{6}\b|\b\d{4}\s?\d{6}\b/g,
  },
];

/**
 * Находит все вхождения PII по regex-маскам. Пересекающиеся совпадения
 * объединяются (приоритет у более раннего типа в списке паттернов).
 */
export function detectPiiByRegex(text: string): PiiRange[] {
  if (!text || text.length === 0) return [];

  const ranges: PiiRange[] = [];

  for (const { type, regex } of PII_PATTERNS) {
    regex.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(text)) !== null) {
      const start = m.index;
      const end = start + m[0].length;
      // Не добавляем, если полностью покрыто уже добавленным диапазоном
      if (!ranges.some((r) => r.start <= start && r.end >= end)) {
        ranges.push({ start, end, type });
      }
    }
  }

  return mergeOverlappingRanges(ranges);
}

/**
 * Сливает пересекающиеся диапазоны: при пересечении оставляем один (первый по start).
 * Результат отсортирован по start.
 */
function mergeOverlappingRanges(ranges: PiiRange[]): PiiRange[] {
  if (ranges.length <= 1) return [...ranges].sort((a, b) => a.start - b.start);

  const sorted = [...ranges].sort((a, b) => a.start - b.start);
  const merged: PiiRange[] = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = sorted[i];
    if (curr.start < prev.end) {
      // Пересекаются: расширяем конец, если текущий выходит дальше
      if (curr.end > prev.end) {
        merged[merged.length - 1] = { ...prev, end: curr.end };
      }
    } else {
      merged.push(curr);
    }
  }

  return merged;
}

/**
 * Проверяет, пересекается ли диапазон [start, end) с любым из ranges.
 */
export function rangesOverlap(
  start: number,
  end: number,
  ranges: PiiRange[]
): boolean {
  return ranges.some((r) => start < r.end && end > r.start);
}
