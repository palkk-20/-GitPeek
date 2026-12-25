# GitFinder — GitHub Profile Finder

A responsive frontend project that searches GitHub users and displays their public profile information and repositories using the GitHub REST API.

## Features

- Search GitHub users by username
- Profile avatar, name, bio, location, company and join date
- Public repository, follower, following and gist counts
- Up to 12 public repositories in the results
- Sort repositories by stars, recently updated, or name (with tie-breakers so sorting remains useful when star counts match)
- Show the exact number of repositories currently displayed
- Example username shortcuts
- Loading, invalid-user and API-rate-limit messages
- Responsive dark SaaS-style interface

## Tech stack

- HTML5
- CSS3
- Vanilla JavaScript
- GitHub REST API (public endpoints)

No API key or backend is required for this version. The header's Explore GitHub link opens GitHub Explore rather than the signed-in GitHub dashboard.

## Run locally

### Option 1: Open directly
Open `index.html` in your browser.

### Option 2: VS Code Live Server
1. Open this folder in VS Code.
2. Install the **Live Server** extension if you do not already have it.
3. Right-click `index.html`.
4. Select **Open with Live Server**.

## GitHub API endpoints

- `https://api.github.com/users/{username}`
- `https://api.github.com/users/{username}/repos?per_page=100&sort=updated`

Unauthenticated GitHub API requests have a rate limit. If you search repeatedly and hit the limit, wait and try again.

## Deploy with GitHub Pages

1. Create a new public repository on GitHub, for example `github-profile-finder`.
2. In this project folder, open a terminal and run:

   ```bash
   git init
   git add .
   git commit -m "Initial commit: GitFinder project"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/github-profile-finder.git
   git push -u origin main
   ```

3. Replace `YOUR-USERNAME` with your GitHub username.
4. On GitHub, open the repository.
5. Go to **Settings → Pages**.
6. Under **Build and deployment**, choose **Deploy from a branch**.
7. Select branch **main** and folder **/(root)**, then click **Save**.
8. Wait for the Pages deployment to finish. Your site URL will be:

   `https://YOUR-USERNAME.github.io/github-profile-finder/`

## Updating the deployed project

After editing files:

```bash
git add .
git commit -m "Update GitFinder"
git push
```

GitHub Pages will publish the latest commit automatically.

## Project structure

```text
github-profile-finder/
├── index.html
├── style.css
├── script.js
├── README.md
└── assets/
```

## Notes

- This is a client-side portfolio project. It only accesses public GitHub profile and repository data.
- GitHub API data can change, and unauthenticated rate limits apply.
