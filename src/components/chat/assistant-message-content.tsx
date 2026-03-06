'use client';

import { usePiiRanges } from '@/hooks/use-pii-ranges';
import { MessageContent } from './message-content';

/**
 * Wrapper that runs PII detection for a single assistant message and renders content with spoilers.
 * Must be used once per message so usePiiRanges is called with stable (messageId, content).
 */
export function AssistantMessageContent({
  messageId,
  content,
  className,
}: {
  messageId: string;
  content: string;
  className?: string;
}) {
  const { ranges } = usePiiRanges(messageId, content);
  return (
    <MessageContent
      content={content}
      ranges={ranges}
      plain={false}
      className={className}
    />
  );
}
