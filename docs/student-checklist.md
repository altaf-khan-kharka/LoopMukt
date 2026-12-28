# Student document checklist

An admissions office wants to know which students to contact, including students for whom it has received no files. This view compares a list of fictional IDs with document types suggested from filenames.

## One-minute demo

1. Open **Document sorter → Try example**. The first checklist asks for admission and fee receipt. Select any of the six types to change the list. Keep at least one selected.
2. STU101 has both types listed. STU102 has two possible fee receipts and no admission document. STU103 has neither of the two selected types. The file without an ID stays separate.
3. Select **Class list** and add STU104. It appears with zero files. Add up to 100 distinct, fictional IDs, each at most 26 characters, separated by lines, tabs, commas or semicolons. This adds to the IDs found in the file list.
4. Choose **Assign ID** and enter STU104 for the unidentified file. Select a type once you have checked it. The checklist updates immediately. Open any student row to see the associated filenames.
5. **Missing** filters for at least one requested type without a match. **Check types** filters for repeated or unknown types. These student counts can overlap. The file count above the checklist also includes unassigned files.
6. **Export all CSV** downloads the entire checklist in the current UI language even when filtered. It includes IDs, counts and types. Files without IDs appear as a separate count. **Export index** keeps the original file-level JSON export.

## Interpretation and privacy

The default pair of documents is an example. Use the institution’s actual requirements. Only filenames and manual edits contribute to the report. A repeated type may be two different documents. A name alone cannot prove receipt, authenticity, approval or eligibility. Review unmatched files before contacting students.

The file picker accepts up to 100 PDF, JPG, JPEG, PNG or WebP filenames per batch. No file contents are opened or uploaded. Use fictional IDs and filenames for a public demo. The app keeps entries in memory. Refreshing clears them, while downloaded reports remain on the device. No new API, backend or packages are needed.

Run `npm test` for the checklist and existing regression tests. Run `npm run build` for the production build.
