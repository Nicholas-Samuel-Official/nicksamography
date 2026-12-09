# Nick Samography — Editorial Photography Portfolio & Admin Studio

A monochrome, editorial photography portfolio and live studio management suite for **Nick Samography** (Chennai, India).

---

## Project Structure

```text
nicksamography/
├── nickfrontend/          # Public editorial portfolio (Vite + React + TypeScript + Tailwind CSS)
│   ├── public/images/     # Static assets, profile portrait, backpack portrait, and 35mm reel frames
│   └── src/
│       ├── components/
│       │   ├── background/    # Multi-layered photographic backdrop utilities
│       │   ├── cursor/        # Viewfinder reticle & camera cursor with shutter audio & flash
│       │   ├── footer/        # Editorial footer
│       │   ├── hero/          # 35mm film strips, 45° lens-splitting portrait, miniature studio
│       │   ├── miniatures/    # Articulated monochrome miniature photography scenes
│       │   ├── navigation/    # Sticky navbar & film-strip scroll progress bar
│       │   ├── portfolio/     # Dense bento album grid, natural-aspect masonry, lightbox (zoom/download/share)
│       │   └── sections/      # Book a Shoot, Featured Work, About, Philosophy, Services, Contact
│       └── context/           # CursorContext & PortfolioSyncContext (real-time SSE sync)
│
└── nickadmin/             # Admin Studio UI (Vite + React, port 5174)
    └── src/App.tsx        # Monochrome Admin UI

└── nickapi/               # Sync API & File Upload Server (Node.js HTTP/SSE, port 4000)
    ├── server.mjs         # Zero-dependency Node.js sync API & static upload server
    ├── package.json
    ├── data/store.json    # Persistent albums, photos, 35mm reel selection & client inquiries
    └── uploads/           # Uploaded high-resolution photographs
```

---

## Key Features

### Portfolio (`nickfrontend`)
- **Cinematic Hero**:
  - High-contrast black-and-white portrait of the photographer holding a Sony Alpha camera with an integrated photography backpack.
  - Scroll-driven **45-degree lens disassembly** separating the lens mount, rear glass, 9-blade aperture iris, internal optical elements, outer barrel, front glass, and lens hood along the optical axis (reversing cleanly on scroll up).
  - Three alternating **35mm running film strips** with sprocket holes, frame numbers, and fine analog film grain.
  - Responsive mobile magazine-cover layout (`100svh`) with safe-area support for iOS and Android.
- **Book a Shoot**: Printed editorial booking form with service selection, preferred date, client name, email, phone number, and project brief—synced directly to Admin Studio.
- **Featured Work**: 3D perspective 35mm moving film reel showcasing top photographs.
- **Portfolio Exhibition**:
  - Dense bento album grid across **Landscapes, Portraits, Street, Wildlife, Architecture, and Automotive**.
  - Natural-aspect masonry gallery preserving full original photograph colors, with pure full-bleed presentation on the second frame of each category.
  - Full-screen **Lightbox** with touch swipe navigation, zoom (`100%` / `150%` / `200%`), direct download, fullscreen toggle, and social sharing (WhatsApp, X, Facebook, LinkedIn, Pinterest, Copy Link).
- **Articulated Miniature Scenes**: Subtle monochrome scale-diorama scenes integrated into the Hero, Booking, Portfolio categories, and Contact sections.
- **Interactive Camera Cursor**: Custom viewfinder/camera cursor with synthesized Web Audio API shutter click and strobe flash on click.

### Admin Studio (`nickadmin`)
- **Folder Thumbnails**: Upload or assign cover thumbnails for each portfolio album.
- **Upload & Photos**: Upload new photographs with camera used, lens used, focal length, aperture, shutter speed, and ISO metadata, plus inline gear editing.
- **Top Photos**: Customize which photographs appear in the Featured Work 35mm reel.
- **35mm Film Photos**: Choose portfolio frames or upload new images to display in the Hero's running 35mm film strips.
- **Inquiries Inbox**: Receives Booking and Contact form submissions in real time via Server-Sent Events (`SSE`), with one-click email/call actions and status tracking.

---

## Running Locally

### 1. Start the Sync API Server (`port 4000`)
```bash
cd nickapi
npm start
```

### 2. Start the Admin Studio (`port 5174`)
```bash
cd nickadmin
npm install
npm run dev
```

### 3. Start the Portfolio Website (`port 5173`)
```bash
cd nickfrontend
npm install
npm run dev -- --host
```

- **Portfolio:** `http://localhost:5173/`
- **Admin Studio:** `http://localhost:5174/`
- **Sync API:** `http://localhost:4000/`

*(Both apps automatically resolve `window.location.hostname:4000` for seamless LAN / mobile testing over Wi-Fi.)*

---

## Contact

- **Photographer:** Nick Samography
- **Location:** Chennai, India
- **Email:** nicholassamuel2006@gmail.com
- **Phone:** 7604897672
- **Instagram:** [@nicksamography](https://instagram.com/nicksamography)
