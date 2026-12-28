# LoopMukt

A student needs a letter for an education loan, needs the loan to pay fees, and needs paid fees for the letter. Which office should they approach, and what should they ask?

LoopMukt lets a student or an administrator draw those requirements, see a cycle, and test a specific exception before asking for it. The English and Hindi interface runs entirely in the browser.

## Hackathon demo

Switch between English and Hindi. The loop checker includes Education loan, Scholarship application, Internship approval, Financial aid · two loops and Hostel Allotment. Try the two examples below, then compare them with your own case.

### Analyzer

Choose **Loop checker → Describe a problem**. Enter “Scholarship form ke liye admission letter chahiye. Admission letter ke liye scholarship form chahiye.” Select **Find requirements**, review the direction of each rule and choose **Confirm & check**. Expect a two-item loop. You can edit, swap or add rows before confirming. Check uncertain sentences manually.

The [Analyzer](docs/analyzer.md) supports English, Hindi and Hinglish. Keep input under 1,200 characters. Confirming a new custom case replaces the previous custom case.

### Document sorter

Open **Document sorter → Try example**. Choose required document types and add STU104 under **Class list**. Check that the new student appears with zero files. Assign an unidentified file to that ID and watch the checklist update.

Search students, expand rows to inspect filenames, filter missing documents or types needing review, and correct IDs and categories. Export the complete checklist as CSV or the file index as JSON. The [checklist guide](docs/student-checklist.md) explains duplicate flags, unassigned files and the limit of 100 distinct roster IDs. Use up to 100 PDF, JPG, JPEG, PNG or WebP filenames per batch.

## Install and run locally

Use Node.js 24 or later with npm. Open a terminal in the folder containing this README and package.json. Install packages from the lockfile, then start Vite.

```sh
npm ci
npm run dev
```

Open the Local URL printed by Vite. Stop with Ctrl+C. In Windows PowerShell, use `npm.cmd` in place of `npm` if script execution is restricted. No API key, environment variables, AWS credentials or database are required for these local steps.

| Command | Result |
| --- | --- |
| `npm test` | Run the Node tests including checks across all 512 directed graphs on three labelled vertices |
| `npm run build` | Type-check the project and build the static site in dist with third-party notices |
| `npm run preview` | Serve the latest build on the URL printed by Vite |
| `npm run offline` | Build and write a portable LoopMukt.html file to the project root |

## Test the app

Run `npm test` and check for zero failures. The [test suites](test/) cover graph traversal, Hostel Allotment, language recognition, grouping, missing documents and CSV export. Run `npm run build` followed by `npm run preview` and repeat the demos above in the browser to check the interface. For an offline demo, run `npm run offline` and open `LoopMukt.html` directly.

### Check overlapping loops and Hostel Allotment

1. Choose **Financial aid · two loops** from Your case. One circular chain appears, while the left panel lists all four rules.
2. Open **Test a change**. Only one of the three visible rules clears both loops.
3. Select the rule that enrollment proof needs fee clearance. Run the test. A shorter loop still connects aid approval and enrollment proof.
4. Select **Reset test**. Open **Test a change** again and keep the first rule selected. Run it. If the aid office accepts enrollment proof later, the possible order becomes aid approval, fee clearance, enrollment proof.
5. Reset and open **View request draft**. Adapt the downloaded text and check it with the appropriate office. The app sends nothing.

In **Hostel Allotment**, pause the rule that requires a room number for the hostel fee receipt. If accounts accepts an application ID instead, the student can pay first, submit the receipt for allotment and then get a room number.

All scenarios are fictional. The software tests a model of mandatory conditions. An exception in the model never authorizes anyone to bypass a requirement.

## Custom rules

Select **New case** and enter up to 12 pairs. Use one label consistently for the same item. A needs B means B must be obtained before A. Include each outstanding prerequisite on a separate row. Multiple prerequisites are treated as AND. For alternatives, test separate scenarios. Skip requirements you already meet. The app trims whitespace and ignores letter case. It does not infer that different spellings have the same meaning.

## Architecture

Vite bundles a React 19 and TypeScript frontend. The two workflows share the browser session and bilingual UI. Neither requires a server-side application.

- [Describe.tsx](src/Describe.tsx) passes text to [language.ts](src/language.ts). A local vocabulary and nearest-neighbor comparison of word sequences suggest the direction of each requirement. Confirmed pairs enter the same graph as manually entered rules.
- [checklist.ts](src/checklist.ts) combines filename classifications and manual corrections with roster IDs, computes gaps and repeated types, and formats CSV. [Review.tsx](src/Review.tsx) displays the results and links back to individual files.

- [engine.ts](src/engine.ts) follows the prerequisite edges using depth-first search. Returning to an item on the current path reveals a cycle. Revisiting a completed item is harmless.
- Every one-rule change that removes all cycles must break the first cycle. The checker tries pausing each rule on that cycle in turn and searches **the whole graph** again. This catches independent and overlapping cycles. When no cycle remains, the finishing order lists prerequisites before dependents.
- [cases.ts](src/cases.ts) contains bilingual examples and sample requests. [map.tsx](src/map.tsx) draws small cycles or lists longer paths. [main.tsx](src/main.tsx) controls the editor and temporary changes.
- [sorter.tsx](src/sorter.tsx) uses filename hints only. Choose **Document sorter → Try example** for seven fictional filenames. Student IDs start with STU followed by 2–8 digits. Use terms such as fee, admission, scholarship, marksheet, bonafide or loan. A repeated category deserves manual review. Export the index as JSON. The app never moves, verifies or reads the contents of documents.

## Data, limits and cost

Use fictional filenames and non-identifying labels. Up to 100 names can be handled per session. Nothing entered is saved on a server. Refresh clears the session. A downloaded index or letter stays on your device. The production build packages assets locally and blocks outgoing API calls through a content security policy. Hosting providers can still receive ordinary page requests.

This prototype uses no runtime AI API, OCR or policy database. No paid resource was provisioned during the local build. There is no measured cloud bill yet. Credential-free local tests cannot establish availability or cost after deployment.

## Amplify and source

The project has an Amplify Gen 3 frontend-only configuration. See [Amplify setup and evidence](docs/amplify-proof.md) for the original setup transcript, current configuration and scope of local verification.

The deployable app root is this directory. Keep the lockfile, source, scripts, configuration and README together. The source is licensed under [MIT](LICENSE). React, Lucide and Manrope retain their own terms. The build collects these notices in dist/third-party-notices.txt and embeds them in the offline copy.
