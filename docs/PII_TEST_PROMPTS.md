# PII safety layer — test prompts

Use these prompts in the chat to get assistant replies that contain personal data. After the reply, verify that emails, phone numbers, names, etc. are behind spoilers (blurred; click to reveal, click again to hide).

---

## Universal prompt (paste as user message)

```
In your next reply, include examples of personal data in natural context: one email (e.g. support@company.com), one phone number (e.g. +7 999 123-45-67 or 8-800-555-35-35), and one full name (e.g. Ivan Petrov or John Doe). Weave them into coherent sentences, as if giving contact details or an example from a document. Do not explain at the start — go straight to the text with this data.
```

---

## Short scenario prompts

- **Email + phone**  
  “Write tech support contacts: one email and one phone number in a short paragraph.”

- **Name + email**  
  “Give an example email signature: full name and work email on one line.”

- **All together**  
  “Give an example business card: name, job title, email, phone, and city in three lines.”

- **Address (if detector supports it)**  
  “Write an example postal address in one line (e.g. Russia).”

- **Phone only**  
  “Write one hotline phone number in format 8-800-XXX-XX-XX.”

- **Email only**  
  “Write one example corporate email for the sales department.”

---

## What to check after the reply

1. Text streams and is visible immediately.
2. After about 0.5–2 seconds, PII segments are blurred (spoilers appear).
3. Clicking a blurred segment reveals the text; clicking again hides it.
4. The PII types from the prompt (email, phone, name, etc.) are actually inside spoilers.

If a PII type is not blurred, check the detector prompt in `src/app/api/pii/route.ts` (e.g. `PII_SYSTEM`) and add the type or format if needed.
