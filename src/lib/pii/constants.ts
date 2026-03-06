/** Max characters sent to PII detection (API and client). */
export const PII_MAX_TEXT_LENGTH = 16_000;

/** Ниже этой длины вызываем только regex, без LLM (оптимизация). */
export const PII_LLM_MIN_LENGTH = 120;
