# HENGKY — Creative Cinematic Portfolio

Starter website for Hengky Kurniawan (DKV student).

## Run locally
1. Extract this ZIP.
2. Open `index.html` in a modern browser.
3. For best results, use VS Code + Live Server.

No build tools or paid dependencies are required. Google Fonts require an internet connection; the site otherwise runs as static files.

## Included
- Responsive single-page portfolio
- Indonesian / English language toggle
- Filterable project gallery and project detail modal
- Admin dashboard for adding, editing, deleting projects
- Image upload (stored as browser-local data)
- JSON export/import backup
- Contact form opens the visitor's email app
- Experimental cinematic styling and transitions

## Important limitations of this starter
- Admin dashboard is a local prototype, not secure online authentication.
- Projects are saved in the current browser's localStorage. They do not automatically sync to other devices or visitors.
- Uploaded images are stored in browser storage; large files can exceed browser limits.
- Contact form currently uses `mailto:` and needs your real email address.
- Replace the portrait placeholder and sample projects with your own assets.

## Before public launch
Connect a backend (for example Supabase or Firebase) for:
1. Admin authentication and authorization
2. Shared project database
3. Image/video storage bucket
4. Secure contact form handling

Do not treat the local dashboard as a secure production admin panel.
