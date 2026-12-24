# Evergreen Studio

Angular 22 course project for lessons 44–53. The site includes a filterable journal, full articles, related stories, reading progress, syntax highlighting, a contact form that opens an email draft, and an author workspace.

## Quick start on Windows

Use Node.js 24.12+ or 26 with npm. In this directory run the following commands in PowerShell.

```powershell
npm.cmd ci
npm.cmd run api
```

Open [Evergreen Studio](http://127.0.0.1:3000/). Express serves the included production build together with the local API. Use the same hostname throughout. Create a new test account with Sign up. There are no predefined credentials.

For development, keep Express running and open a second terminal here.

```powershell
npm.cmd start -- --open
```

Angular serves at [localhost:4200](http://localhost:4200/) and proxies /api to Express. Use npm.cmd run pages after editing to refresh the included dist. The earlier course components remain at #/playground.

## Walkthrough

1. Visit #/profile while logged out. The guard directs you to Login. Switch to Sign up and create an author account.
2. Change the profile name and password. Sign out, sign back in and refresh the page.
3. In My profile choose Create post. Enter a title (3–120 characters), excerpt (5–350) and content (10–40000). Separate blocks with blank lines. Select text to apply formatting. Fenced code samples accept TypeScript, JavaScript, HTML, CSS and JSON.
4. Choose a JPEG, PNG or WebP up to 5 MB. The browser resizes it and converts it to WebP. Use a smaller source if the compressed result is too large. Preview, publish, edit and delete your own post.
5. Like an article. A different account can like it independently but cannot change another author's post. The six original editorial posts are read-only.
6. On Blog test search, categories and Most popular. Open an article to test reading time, progress, copying code and recommendations. Try #/unknown for the illustrated 404.

## Two modes

- **Express** uses server-side validation, PBKDF2 password hashes with individual salts, short-lived signed JWTs in memory and a seven-day HttpOnly refresh cookie. A refresh runs on startup and periodically. Password changes invalidate previous sessions. The server checks ownership regardless of UI visibility.
- **GitHub Pages** runs a standalone browser simulation. Demo accounts, likes and posts are stored under evergreen-demo-v1 in localStorage on the current origin. Use fictional credentials only. The demo has no server access control, shared database or cross-device sync. Clearing site data removes the demo. Browser storage limits apply.
- Contacts opens the visitor’s email app and uses the illustrative studio address. Configure a real recipient before using it for inquiries.

## Data and deployment

db.json contains public seed articles only. Run node sync-articles.mjs after changing the six supplied article texts, restart Express and rebuild the browser app. Runtime data lives in the user's home directory under .evergreen-studio, outside Git. Never publish this directory. The file store is for a single local process. Uploaded covers remain there after post deletion. Use a private, persistent EVERGREEN_DATA directory if relocating it.

```powershell
npm.cmd test -- --watch=false
npm.cmd run check-api
npm.cmd audit
npm.cmd run pages
```

The API checks use a temporary directory and port 37652. The Pages build targets /RC-WD-G1/angular-lessons/my-first-app/dist/my-first-app/browser/ with hash routing. Commit dist alongside source files. The published static site and the local API have separate data. Running the same build through server.mjs at the root enables the API instead of the demo.

This is a training project. For an internet-facing full-stack deployment use a separate host with HTTPS, SECURE_COOKIE=1, private persistent storage, upload lifecycle management and backups. Keep the default loopback listener for local use.

## Validation and roles

Signed-in visitors opening #/login or #/signup return to #/profile. Registration checks matching passwords and email availability. The local training API reveals whether an address is registered. Review this behavior before any public API deployment.

Every new account starts as an author. Authors manage their own posts. Administrators may also delete other authors' posts under My profile → Moderation. They cannot rewrite another author's article or remove any of the six built-in articles.

For Express, register the account first. Stop the API with Ctrl+C before running the following commands in the same terminal with the same data directory. Replace the sample email with the registered account address. Role changes sign that account out on all devices.

```powershell
node server.mjs --role alex@example.org admin
npm.cmd run api
```

Sign in again. To revoke the role, stop the API and repeat with author in place of admin.

On GitHub Pages, create a post, sign out, and register a second fictional account in the same browser. In My profile select Try admin view to inspect Moderation or Try author view to switch back. The demo switch only affects browser data.
