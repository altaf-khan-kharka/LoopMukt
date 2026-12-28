# Build record • 23 December 2026

This note distinguishes an assisted local build from an online deployment. It makes no claim of acceptance by the competition.

## Recorded in the isolated development workspace

- An initial React, TypeScript and Vite prototype was built locally. It existed before the Amplify skill was installed.
- AWS CLI v2.44.7 was verified against the AWS CLI signing key. AWS Agent Toolkit installed aws-amplify v3 specifically for Codex. The installed skill was listed and its local SKILL.md, getting-started, core-app and backend-local-setup references were read directly. The agent did not automatically load it on a Windows machine.
- Using that guidance, the agent selected Gen 3 frontend-only, ran local initialization and kept its generated amplify.jsonc. The app has no sign-in, database, cloud model or managed backend. The source exclusions keep development output and local secrets out of the deployment. The static build includes packaged fonts, a content policy, and dependency licenses.
- The whole-graph one-change comparison, overlapping financial aid example and related tests were added before the final clean build. The configured install and build commands ran successfully. The static site and the separate offline bundle were exercised with a local Chromium browser.
- [Toolkit installation and local initialization](toolkit-session.txt) records the actual successful commands and output. The absolute scratch path prefix was shortened to &lt;workspace&gt;. An earlier TLS trust error was resolved using the workspace-provided certificate bundle, with certificate verification enabled.
- [Clean local build and tests](local-build.txt) records the local checks and SHA-256 digests. The environment-specific browser runner is separate from the Node test suite. See the README for manual reproduction.

## Still outside this record

No installation on the participant's laptop, AWS account access, remote deployment, GitHub push or public submission is established here. Keep a separate record of the participant's own work, the installed skill in the active agent, deployment and real running costs. Never publish tokens, account identifiers or private student documents.

[Official AWS Amplify agent guide](https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.html) · [AWS CLI skill management](https://docs.aws.amazon.com/agent-toolkit/latest/userguide/aws-cli.html)
