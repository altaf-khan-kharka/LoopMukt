# From a student’s words to a dependency map

Open **Loop checker → Describe a problem**. Try this example, using one requirement per sentence.

> Scholarship form ke liye admission letter chahiye. Admission letter ke liye scholarship form chahiye.

Select **Find requirements**. The first row should ask for an admission letter before the scholarship form. The next row should reverse that relationship. Edit or swap incorrect rows and add any missing requirements. **Confirm & check** should show a loop. Use **Test a change** to explore an exception. Ask the issuing office whether the exception is permitted before relying on it.

## How it works

A small vocabulary maps Hindi, English and Hinglish terms to the same items. For a sentence with two recognized items, a nearest-neighbor classifier compares the surrounding words with labelled phrases. It uses cosine similarity on word sequences of one to three tokens. Uncertain sentences go into review. Explicit short rules such as “Token needs Stamp” can also work with two unfamiliar labels. The existing graph engine checks the confirmed rows.

## Limits

- The description stays in browser memory. Leave out names, account numbers, IDs and other private information. No added dependencies, cloud requests or runtime API keys.
- Keep descriptions under 1,200 characters and confirm up to 12 requirements. There is one custom case slot. Closing the dialog discards unconfirmed changes.
- The classifier can miss or reverse a rule. Use one sentence per requirement. Avoid pronouns, lists of alternatives and indirect references. The app cannot verify an institution’s policies or approve an exception.
- A “No loop” result only covers the rules you confirmed. Check skipped sentences before drawing conclusions.

## Local verification

Run `npm test` and `npm run build`. Run `npm run offline` to generate a standalone preview from the current project, including any local examples.
