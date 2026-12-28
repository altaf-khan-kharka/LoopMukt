# LoopMukt and AWS Amplify

LoopMukt is configured for Amplify Gen 3 frontend-only hosting. The available evidence covers local setup and validation. No hosted URL, deployment result or billing status was verified.

## Original setup on 23 December 2026

The [saved terminal transcript](toolkit-session.txt) records AWS CLI 2.44.7, installation of the aws-amplify v3 skill for Codex, the installed skill listing and local initialization. The recorded commands were

```sh
aws agent-toolkit add-skill --skill-name aws-amplify --agent codex
aws agent-toolkit list-installed-skills --agent codex
aws amplifygen3 local init --app loopmukt --type frontend-only --skip-install
```

The initialization result reports creation of `amplify.jsonc`. The suggested next step in that output is not evidence of execution. The [original build notes](BUILD.md) state that the prototype preceded skill installation. The [historical build log](local-build.txt) predates the Analyzer and checklist updates, so its hashes apply only to that earlier build.

## Submission review on 28 December 2026

The installed skill's generation selection and static build guidance were used to identify Gen 3 from [amplify.jsonc](../amplify.jsonc) and compare its settings with [package.json](../package.json) and [.amplifyignore](../.amplifyignore).

| Setting | Local evidence |
| --- | --- |
| App and environments | `loopmukt` with empty `preview` and `production` objects |
| Install | `npm ci` uses [package-lock.json](../package-lock.json) |
| Build | `npm run build` runs TypeScript checks, Vite and `scripts/notices.mjs` |
| Static output | `dist` |
| Backend | The example backend block is commented out. No managed auth or database is configured. |
| Source exclusions | Dependencies, build output, offline HTML, Git metadata, docs and common credential paths are excluded by .amplifyignore. |

Local verification used `npm.cmd test` with 28 passes and zero failures. The local Sorter update also passed `npm.cmd run build`. These checks exercised local code only. Submission preparation did not rerun initialization, access an AWS account or provision resources.
