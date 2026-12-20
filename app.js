const form = document.querySelector("#repo-form");
const input = document.querySelector("#repo-input");
const button = document.querySelector("#analyze-button");
const status = document.querySelector("#status");
const results = document.querySelector("#results");

const number = value => new Intl.NumberFormat().format(value ?? 0);
const daysSince = date => Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 86400000));

function parseRepository(value) {
  const trimmed = value.trim().replace(/\/+$/, "");
  const match = trimmed.match(/(?:github\.com\/)?([^/\s]+)\/([^/\s?#]+)/i);
  if (!match) throw new Error("Enter a repository as owner/name or a GitHub URL.");
  const owner = match[1];
  const repo = match[2].replace(/\.git$/i, "");
  if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(owner) || !/^[a-z\d._-]+$/i.test(repo)) {
    throw new Error("That repository name doesn't look valid.");
  }
  return { owner, repo };
}

async function github(path) {
  const response = await fetch(`https://api.github.com${path}`, {
    headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }
  });
  if (!response.ok) {
    if (response.status === 404) throw new Error("Repository not found, or it is private.");
    if (response.status === 403) throw new Error("GitHub API rate limit reached. Wait a little and try again.");
    throw new Error(`GitHub returned ${response.status}. Please try again.`);
  }
  return response.json();
}

function addSignal(list, level, title, detail) {
  const li = document.createElement("li");
  const label = document.createElement("span");
  label.className = `signal-label ${level}`;
  label.textContent = `${title} `;
  li.append(label, document.createTextNode(detail));
  list.append(li);
}

function safeLink(url, text) {
  const a = document.createElement("a");
  a.href = url; a.textContent = text; a.target = "_blank"; a.rel = "noreferrer";
  return a;
}

function renderIssues(items) {
  const target = document.querySelector("#issue-list");
  target.replaceChildren();
  if (!items.length) {
    const p = document.createElement("p"); p.className = "muted"; p.textContent = "No open issues found."; target.append(p); return;
  }
  for (const issue of items) {
    const row = document.createElement("div"); row.className = "issue-row";
    const title = safeLink(issue.html_url, `#${issue.number} ${issue.title}`);
    const age = document.createElement("span"); age.className = "issue-age";
    age.textContent = `${daysSince(issue.created_at)} days open`;
    row.append(title, age); target.append(row);
  }
}

async function analyze(owner, repo) {
  const root = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const [meta, pulls, issues, commits] = await Promise.all([
    github(root),
    github(`${root}/pulls?state=open&per_page=100`),
    github(`${root}/issues?state=open&per_page=100&sort=created&direction=asc`),
    github(`${root}/commits?per_page=5`)
  ]);
  const realIssues = issues.filter(item => !item.pull_request);
  document.querySelector("#repo-name").textContent = `${meta.full_name}`;
  document.querySelector("#repo-description").textContent = meta.description || "No repository description has been added yet.";
  const repoLink = document.querySelector("#repo-link"); repoLink.href = meta.html_url;
  document.querySelector("#stars").textContent = number(meta.stargazers_count);
  document.querySelector("#forks").textContent = number(meta.forks_count);
  document.querySelector("#issues").textContent = number(meta.open_issues_count - pulls.length);
  document.querySelector("#pulls").textContent = number(pulls.length);

  const signals = document.querySelector("#signals"); signals.replaceChildren();
  const updatedDays = daysSince(meta.pushed_at || meta.updated_at);
  addSignal(signals, updatedDays <= 30 ? "good" : updatedDays <= 90 ? "warn" : "neutral",
    updatedDays <= 30 ? "Recently active:" : updatedDays <= 90 ? "Activity slowing:" : "No recent push:",
    ` last push was ${updatedDays} day(s) ago.`);
  const oldest = realIssues.length ? Math.max(...realIssues.map(issue => daysSince(issue.created_at))) : 0;
  addSignal(signals, oldest > 180 ? "warn" : "good",
    oldest > 180 ? "Aged issue backlog:" : "Issue backlog:",
    realIssues.length ? `${realIssues.length} sampled open issue(s); oldest sampled issue is ${oldest} day(s) old.` : "No open issues in the returned sample.");
  addSignal(signals, meta.archived ? "warn" : "good",
    meta.archived ? "Archived repository:" : "Repository status:",
    meta.archived ? " GitHub marks this repository as archived." : " repository is not marked as archived.");
  addSignal(signals, meta.license ? "good" : "warn",
    meta.license ? "License detected:" : "License missing:",
    meta.license ? ` ${meta.license.spdx_id || meta.license.name}.` : " consider adding an open-source license so reuse terms are clear.");

  const activity = document.querySelector("#activity"); activity.replaceChildren();
  if (!commits.length) {
    const li = document.createElement("li"); li.textContent = "No recent commits returned."; activity.append(li);
  } else {
    for (const commit of commits) {
      const li = document.createElement("li");
      const msg = commit.commit.message.split("\n")[0];
      li.append(safeLink(commit.html_url, msg.length > 90 ? `${msg.slice(0, 87)}…` : msg));
      const date = document.createElement("div"); date.className = "muted";
      date.textContent = `${commit.commit.author?.name || "Unknown author"} · ${daysSince(commit.commit.author?.date || commit.commit.committer?.date)} days ago`;
      li.append(date); activity.append(li);
    }
  }
  renderIssues(realIssues.slice(0, 8));
  results.classList.remove("hidden");
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  status.textContent = "";
  button.disabled = true; button.textContent = "Analyzing…";
  try {
    const { owner, repo } = parseRepository(input.value);
    await analyze(owner, repo);
    status.textContent = "Analysis complete. Signals are estimates based on public repository data.";
    results.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    status.textContent = error.message;
    results.classList.add("hidden");
  } finally {
    button.disabled = false; button.innerHTML = 'Analyze repository <span aria-hidden="true">→</span>';
  }
});
