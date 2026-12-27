# Publishing

`pnpm release <patch|minor|major>` checks, builds, bumps both packages, tags `vX.Y.Z`, and pushes. The tag runs `.github/workflows/ci.yml`: the `pack` job builds both packages, and the `publish` job, which runs in the `release` environment, publishes `@gobrand/calendar-core` and then `@gobrand/react-calendar`.

Publishing uses npm trusted publishing: GitHub Actions gives the job an OIDC token, and npm exchanges it for a short-lived publish token. There is no npm token to store or rotate, and every release carries a provenance attestation.

## Release environment

Releases wait for approval in https://github.com/go-brand/calendar/settings/environments:

1. Open `release` (create it if it is missing).
2. Turn on **Required reviewers** and add the maintainers who may release.
3. Under **Deployment branches and tags**, choose **Selected branches and tags** and add the tag rule `v*`.

## Trusted publisher setup

Each package has its own setting on npmjs.com: **Settings → Trusted publishing → GitHub Actions**.

- Organization or user: `go-brand`
- Repository: `calendar`
- Workflow filename: `ci.yml`
- Environment: `release`
- Allowed actions: **npm publish**

A new trusted publisher must publish once within 2 days or it expires; if it does, delete it and add it again.

After the first release through the workflow, set **Settings → Publishing access** to "Require two-factor authentication and disallow tokens" on both packages.
