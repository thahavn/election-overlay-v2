GitHub Pages Election Overlay - READY TO DEPLOY
-----------------------------------------------

Files:
- index.html    -> Overlay (for OBS), fetches data.json
- admin.html    -> Admin panel that can read/write data.json via GitHub API
- data.json     -> Demo data (3 states). Edit directly or via admin.
- style.css     -> Styles for 3D boxes, glass shine, animations
- script.js     -> Shared logic (overlay + admin + GitHub helpers)

How to use (GitHub Pages):
1) Create a GitHub repository (public or private).
2) Upload all files to repo root (or a branch). If you want GitHub Pages from 'main' branch, ensure files are in root.
3) Enable GitHub Pages in repo settings (branch 'main' / root).
4) Open https://<your-user>.github.io/<repo>/index.html in browser (or use / to match repo root). Use this URL in OBS as Browser Source.
5) Open admin.html to edit states. To save changes to the repo you must provide:
   - Owner (username/org)
   - Repo name
   - Branch (e.g., main)
   - Personal Access Token (repo scope)
   The admin will then GET and PUT data.json using the GitHub REST API.

Security notes:
- Personal Access Token is stored only in the page (local session). Keep it safe.
- For a public repo, you can skip tokens and edit data.json directly in GitHub UI.
- For private repo, PAT with repo scope is required.

If you want, I can help push these files to a repo from your machine or guide you step-by-step.
