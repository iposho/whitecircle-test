'use client';

import { segmentizeContent, type PiiRange } from '@/lib/pii';
import { PiiSpoiler } from './pii-spoiler';

type Props = {
  content: string;
  ranges: PiiRange[];
  /** When true, render plain content without spoilers (e.g. user messages or before PII loaded). */
  plain?: boolean;
  className?: string;
};

/**
 * Renders message text. When ranges are provided and not plain, PII segments are wrapped in PiiSpoiler.
 */
export function MessageContent({ content, ranges, plain = false, className }: Props) {
  if (!content) {
    return <div className={className} style={{ minHeight: '1rem' }} />;
  }

  if (plain || !ranges.length) {
    return <span className={className}>{content}</span>;
  }

  const segments = segmentizeContent(content, ranges);
  return (
    <span className={className}>
      {segments.map((seg) =>
        seg.type === 'pii' ? (
          <PiiSpoiler key={`pii-${seg.start}`}>{seg.content}</PiiSpoiler>
        ) : (
          <span key={`text-${seg.start}`}>{seg.content}</span>
        )
      )}
    </span>
  );
}
