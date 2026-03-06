'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { detectPii, detectPiiByRegex, type PiiRange } from '@/lib/pii';

/** Initial debounce before first full API call (regex masks are shown immediately). */
const DEBOUNCE_MS = 120;
/** While content keeps changing (streaming), re-run full detection every N ms. */
const STREAMING_INTERVAL_MS = 280;
const STREAMING_INTERVAL_MAX_TICKS = 8;

export type PiiRangesStatus = 'idle' | 'loading' | 'done' | 'error';

/**
 * Runs PII detection while text is streaming (not only after stream ends).
 * Uses debounce for the first run + interval during streaming so masks appear on the fly.
 */
export function usePiiRanges(messageId: string, content: string): {
  ranges: PiiRange[];
  status: PiiRangesStatus;
} {
  const [ranges, setRanges] = useState<PiiRange[]>([]);
  const [status, setStatus] = useState<PiiRangesStatus>('idle');
  const abortRef = useRef<AbortController | null>(null);
  const lastContentRef = useRef<string>('');
  const contentAtLastRunRef = useRef<string>('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const intervalTicksRef = useRef(0);

  const runDetection = useCallback((text: string) => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (!text.trim()) {
      setRanges([]);
      setStatus('idle');
      return;
    }
    setStatus('loading');
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    detectPii(text, ctrl.signal)
      .then((result) => {
        if (ctrl.signal.aborted) return;
        abortRef.current = null;
        setRanges(result);
        setStatus('done');
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        abortRef.current = null;
        setStatus('error');
      });
  }, []);

  useEffect(() => {
    if (content === lastContentRef.current) return;
    lastContentRef.current = content;

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (!content.trim()) {
      queueMicrotask(() => {
        setRanges([]);
        setStatus('idle');
      });
      return () => {};
    }

    // Show regex-based masks immediately (email, phone, SSN, cards) so PII is hidden without waiting for API.
    const regexRanges = detectPiiByRegex(content);
    queueMicrotask(() => {
      setRanges(regexRanges);
      if (regexRanges.length > 0) setStatus('done');
    });

    // Full detection (regex + LLM for names/addresses) after short debounce.
    debounceRef.current = setTimeout(() => {
      debounceRef.current = null;
      intervalTicksRef.current = 0;
      const initialContent = lastContentRef.current;
      runDetection(initialContent);
      contentAtLastRunRef.current = initialContent;
      // Re-run only while content keeps changing (streaming); stop when unchanged to avoid redundant API calls.
      intervalRef.current = setInterval(() => {
        const current = lastContentRef.current;
        if (current === contentAtLastRunRef.current) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
          return;
        }
        intervalTicksRef.current += 1;
        runDetection(current);
        contentAtLastRunRef.current = current;
        if (intervalTicksRef.current >= STREAMING_INTERVAL_MAX_TICKS && intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      }, STREAMING_INTERVAL_MS);
    }, DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
    };
  }, [messageId, content, runDetection]);

  return { ranges, status };
}
