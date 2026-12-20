# RepoGuard

**RepoGuard** is a free, browser-based dashboard that helps maintainers inspect the public health signals of a GitHub repository.

It summarizes repository adoption, open work, recent commits, older open issues, archive status, and license presence. It is intentionally lightweight: no account, API token, backend, database, or build step is required.

## Why this exists

Open-source maintainers often have to inspect several GitHub pages to understand whether a project has an aging issue backlog, recent development activity, or basic reuse information. RepoGuard puts a few useful public signals in one place so maintainers and prospective contributors can decide what needs attention.

## Features

- Accepts `owner/repository` or a GitHub repository URL.
- Shows stars, forks, open issues, and open pull requests.
- Lists up to five recent commits.
- Highlights sampled older open issues.
- Displays simple maintenance signals for recent pushes, issue age, archived status, and license presence.
- Responsive interface; no tracking or local data storage.

## Run locally

No dependencies are required.

1. Clone this repository.
2. Open `index.html` in a browser, or run a local static server:
   ```bash
   python -m http.server 8000
   ```
3. Visit `http://localhost:8000`.
4. Enter a public repository, for example `octocat/Hello-World`.

## Deploy

This is a static website. It can be deployed using GitHub Pages, Cloudflare Pages, Netlify, or any static hosting provider. For GitHub Pages, enable Pages from the repository's Settings and select the branch containing `index.html`.

## Data and privacy

- Data is requested directly from the GitHub public REST API in the visitor's browser.
- RepoGuard does not send repository names to a RepoGuard server.
- RepoGuard does not store or sell user data.
- GitHub's unauthenticated API rate limits apply. A 403 response may mean the public rate limit has been reached.

## Limitations

- Only public repositories are supported.
- GitHub API pagination is intentionally limited in this first version. Issue age is calculated from the returned sample, not necessarily the entire issue backlog.
- The open issue metric is derived from GitHub's open issue count minus the number of open pull requests returned in the first API page.
- Activity and age indicators are heuristics, not a definitive maintainer-quality score.
- This is not a security scanner, vulnerability assessment, or substitute for maintainer judgment.

## Roadmap

- [ ] Paginate issue and pull-request results for larger repositories.
- [ ] Add configurable stale-issue thresholds.
- [ ] Add accessibility checks and automated browser tests.
- [ ] Add exportable Markdown reports.
- [ ] Add optional GitHub App authentication for higher API limits.
- [ ] Invite maintainers to review the signals and suggest improvements.

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md), open an issue before large changes, and include clear reproduction steps for bug reports.

## License

MIT. See [LICENSE](LICENSE).
