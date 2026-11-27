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
- The homepage hero profile photo is stored at `assets/profile.jpg`. Replace that file to change the profile image; keep the same filename.

## Before public launch
Connect a backend (for example Supabase or Firebase) for:
1. Admin authentication and authorization
2. Shared project database
3. Image/video storage bucket
4. Secure contact form handling

Do not treat the local dashboard as a secure production admin panel.


## Visual update — Spider Red Cinematic
- High-contrast spider-inspired red, charcoal, and off-white palette
- Animated radial web-line motif and glowing rings in hero
- Floating hero portrait frame
- Scroll reveal transitions
- Hover shine and lift effects on project cards
- Respects reduced-motion accessibility preferences

The palette is inspired by bold red/black superhero-comic aesthetics; it does not include Spider-Man character artwork or logos.


## Cinematic opening intro
The opening screen shows an animated red web motif, HK monogram, portfolio title, progress line, and a Skip Intro button. It automatically closes after about 3.1 seconds. The intro respects reduced-motion preferences.


## Cloud admin (Supabase) setup
This version includes direct browser uploads for profile photos and image/video projects, plus a Spider-Red cursor trail.
GitHub Pages is static hosting; uploads require Supabase.

1. Create a Supabase project.
2. In SQL Editor, run `supabase-setup.sql`.
3. In Storage, create a PUBLIC bucket named `portfolio-media`.
4. In Authentication > Users, create your admin user (disable public sign-ups in Auth settings).
5. Copy the Project URL and anon/public key into `supabase-config.js`.
6. Commit and push the files to GitHub Pages.
7. Open the website and use ADMIN at the footer to log in.

Important:
- Never put the Supabase service_role key in frontend code.
- The SQL policies assume this is a private single-admin site; only create trusted admin accounts.
- Set storage file-size limits in Supabase appropriate to your plan. Large video uploads may require resumable uploads and a suitable storage plan.
- The profile photo uses the Supabase URL once saved; the local `assets/profile.jpg` remains a fallback.


## Full Website Update
See `PETUNJUK-FULL-UPDATE.txt` for installation and verification instructions. The content manager adds editable Skills, Services, Contact details, and a visitor-controlled light/dark theme.
