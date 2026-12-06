# DaffoMart (Next.js static export + Firebase)
- `npm run build` writes the website into `out/` (Netlify publishes it). No server, no PHP.
- Firebase config: `public/assets/js/firebase-config.js`. Rules: `firestore.rules`. Admin: `/admin`.
- First admin login creates the default settings, delivery areas and categories. Then add products in the admin panel.
