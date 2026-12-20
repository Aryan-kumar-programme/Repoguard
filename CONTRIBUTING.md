# Contributing to RepoGuard

Thanks for considering a contribution!

## Before you start

- Search existing issues and pull requests to avoid duplicate work.
- For a substantial change, open an issue first to discuss the approach.
- Keep the project dependency-free unless a dependency is clearly justified.

## Development

1. Fork the repository.
2. Create a branch: `git checkout -b fix/short-description`.
3. Make a focused change.
4. Test manually in a browser using at least one valid public repository and one invalid repository.
5. Check keyboard navigation and a narrow/mobile viewport.
6. Commit with a descriptive message and open a pull request.

## Pull request checklist

- [ ] The change solves one clearly described problem.
- [ ] No private tokens or secrets are committed.
- [ ] User-controlled content is inserted safely (prefer `textContent` over `innerHTML`).
- [ ] Error and loading states are handled.
- [ ] README or screenshots are updated when behavior changes.
