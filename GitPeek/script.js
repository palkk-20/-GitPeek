const form = document.getElementById("search-form");
const input = document.getElementById("username-input");
const searchButton = document.getElementById("search-button");
const statusBox = document.getElementById("status");
const profileSection = document.getElementById("profile-section");
const emptyState = document.getElementById("empty-state");
const repoList = document.getElementById("repo-list");
const sortSelect = document.getElementById("sort-select");

let currentRepos = [];

function setStatus(message = "", type = "") {
  statusBox.textContent = message;
  statusBox.className = `status ${type}`;
}

function formatNumber(value) {
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1
  }).format(value ?? 0);
}

function safeText(value, fallback = "Not provided") {
  return value && String(value).trim() ? value : fallback;
}

function formatDate(dateString) {
  if (!dateString) return "";
  return `Joined ${new Date(dateString).toLocaleDateString("en", {
    month: "short",
    year: "numeric"
  })}`;
}

function timeAgo(dateString) {
  if (!dateString) return "Update date unavailable";
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(dateString).getTime()) / 1000));
  const units = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60]
  ];
  for (const [unit, size] of units) {
    const amount = Math.floor(seconds / size);
    if (amount >= 1) return `Updated ${amount} ${unit}${amount === 1 ? "" : "s"} ago`;
  }
  return "Updated just now";
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { Accept: "application/vnd.github+json" }
  });

  if (response.status === 404) {
    throw new Error("That GitHub username was not found. Check the spelling and try again.");
  }
  if (response.status === 403 || response.status === 429) {
    throw new Error("GitHub API rate limit reached. Please wait a little and try again.");
  }
  if (!response.ok) {
    throw new Error(`Something went wrong (HTTP ${response.status}). Please try again.`);
  }
  return response.json();
}

function renderProfile(user) {
  document.getElementById("avatar").src = user.avatar_url;
  document.getElementById("avatar").alt = `${user.login}'s GitHub avatar`;
  document.getElementById("name").textContent = safeText(user.name, user.login);

  const usernameLink = document.getElementById("username");
  usernameLink.textContent = `@${user.login} ↗`;
  usernameLink.href = user.html_url;

  document.getElementById("bio").textContent =
    safeText(user.bio, "This developer hasn't added a bio yet.");
  document.getElementById("location").textContent = user.location ? `⌖ ${user.location}` : "";
  document.getElementById("company").textContent = user.company ? `▣ ${user.company}` : "";
  document.getElementById("joined").textContent = formatDate(user.created_at);
  document.getElementById("profile-link").href = user.html_url;

  document.getElementById("repos-count").textContent = formatNumber(user.public_repos);
  document.getElementById("followers-count").textContent = formatNumber(user.followers);
  document.getElementById("following-count").textContent = formatNumber(user.following);
  document.getElementById("gists-count").textContent = formatNumber(user.public_gists);

  const hireable = document.getElementById("hireable");
  hireable.classList.toggle("hidden", !user.hireable);

  profileSection.classList.remove("hidden");
  emptyState.classList.add("hidden");
}

function getSortedRepos() {
  const repos = [...currentRepos];
  const sortBy = sortSelect.value;

  // Tie-breakers make sorting useful even when several repositories have 0 stars.
  repos.sort((a, b) => {
    if (sortBy === "updated") {
      return new Date(b.updated_at) - new Date(a.updated_at)
        || b.stargazers_count - a.stargazers_count
        || a.name.localeCompare(b.name);
    }

    if (sortBy === "name") {
      return a.name.localeCompare(b.name);
    }

    return b.stargazers_count - a.stargazers_count
      || new Date(b.updated_at) - new Date(a.updated_at)
      || a.name.localeCompare(b.name);
  });

  return repos;
}

function renderRepos() {
  repoList.replaceChildren();

  const sortedRepos = getSortedRepos();
  const visibleRepos = sortedRepos.slice(0, 12);

  if (visibleRepos.length === 0) {
    const emptyCard = document.createElement("div");
    emptyCard.className = "repo-card";
    const message = document.createElement("p");
    message.className = "repo-description";
    message.textContent = "No public repositories found for this account.";
    emptyCard.appendChild(message);
    repoList.appendChild(emptyCard);
  }

  visibleRepos.forEach(repo => {
    const card = document.createElement("article");
    card.className = "repo-card";

    const title = document.createElement("a");
    title.className = "repo-title";
    title.href = repo.html_url;
    title.target = "_blank";
    title.rel = "noreferrer";
    title.textContent = `${repo.name} ↗`;

    const description = document.createElement("p");
    description.className = "repo-description";
    description.textContent = safeText(repo.description, "No description provided.");

    const meta = document.createElement("div");
    meta.className = "repo-meta";

    const language = document.createElement("span");
    if (repo.language) {
      const dot = document.createElement("span");
      dot.className = "language-dot";
      language.append(dot, document.createTextNode(repo.language));
    } else {
      language.textContent = "Language n/a";
    }

    const stars = document.createElement("span");
    stars.textContent = `☆ ${formatNumber(repo.stargazers_count)} stars`;

    const forks = document.createElement("span");
    forks.textContent = `⑂ ${formatNumber(repo.forks_count)} forks`;

    const updated = document.createElement("span");
    updated.textContent = timeAgo(repo.updated_at);

    meta.append(language, stars, forks, updated);
    card.append(title, description, meta);
    repoList.appendChild(card);
  });

  const actualCount = visibleRepos.length;
  const totalCount = currentRepos.length;
  const note = document.getElementById("repo-note");
  note.textContent = `Showing ${actualCount} of ${totalCount} public ${totalCount === 1 ? "repository" : "repositories"} · Sorted by ${
    sortSelect.options[sortSelect.selectedIndex].text.toLowerCase()
  }.`;
}

async function searchUser(username) {
  const cleanUsername = username.trim().replace(/^@/, "");
  if (!cleanUsername) {
    setStatus("Please enter a GitHub username.", "error");
    input.focus();
    return;
  }

  searchButton.disabled = true;
  searchButton.textContent = "Searching...";
  setStatus("Fetching profile from GitHub...");
  profileSection.classList.add("hidden");

  try {
    const encodedUsername = encodeURIComponent(cleanUsername);
    const [user, repos] = await Promise.all([
      fetchJson(`https://api.github.com/users/${encodedUsername}`),
      fetchJson(`https://api.github.com/users/${encodedUsername}/repos?per_page=100&sort=updated`)
    ]);

    renderProfile(user);
    currentRepos = repos;
    renderRepos();

    setStatus(`Found @${user.login} successfully.`, "success");
    profileSection.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    setStatus(error.message || "Unable to load this profile. Please try again.", "error");
    profileSection.classList.add("hidden");
    emptyState.classList.remove("hidden");
  } finally {
    searchButton.disabled = false;
    searchButton.innerHTML = 'Search profile <span>→</span>';
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  searchUser(input.value);
});

sortSelect.addEventListener("change", renderRepos);

document.querySelectorAll(".example-chip").forEach(button => {
  button.addEventListener("click", () => {
    input.value = button.dataset.username;
    searchUser(button.dataset.username);
  });
});
