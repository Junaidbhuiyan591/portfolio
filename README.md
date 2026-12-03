# Junaid Bhuiyan — Smart Portfolio

A modern, responsive personal portfolio built from `Junaid_Bhuiyan_CV.pdf`.
Dark-first design with a light mode, glassmorphism, network-themed animation, and a
set of **automation** features that make the site feel "smart" and interactive.

---

## ✨ Features

**Design**
- Real profile photo in the hero card + personalized favicon
- Dark / light theme toggle (saved in `localStorage`)
- Animated particle-network canvas in the hero
- Typing role animation, scroll-reveal, animated counters & skill bars
- Fully responsive (desktop → tablet → mobile)
- Scroll progress bar, sticky navbar with active-section highlighting, back-to-top

**Automation / Smart features**
- **Operations Hub** — a single control-room section with two tabbed demos
  (Automation Lab ↔ IT Ops Center). The sticky tab bar keeps navigation close while
  scrolling, and the URL remembers which tab you opened.
- **Smart IT Ops Center** — the real responsibilities from Junaid's role (CCTV/NVR,
  network/switch, server/ERP, attendance, stock, access, reporting, remote support)
  turned into eight toggleable automation workflows with a coverage ring, auto-running
  checks, live metrics, a "Run all checks" sweep and a scrolling automation log.
- **Visual Capabilities Lab** — four animated blueprints based on Junaid's own
  skill set: multi-location network topology (moving packets), site-to-site
  VPN tunnel (GRE + IPsec), a live-typing Python automation terminal, and an
  AI surveillance feed with tracked human/vehicle boxes and people counting.
- **Live Network Monitor (demo)** — uptime, latency, device count, throughput and a
  sparkline that update automatically, plus a rolling **automation log**.
- **AI Assistant chatbot** — answers questions about skills, experience, projects,
  automation, education, certifications and contact using a built-in knowledge base
  (no API key, works offline).
- **Command palette** — press `Ctrl`/`⌘ + K` (or `/`) to jump to any section or run
  actions (download CV, email, toggle theme, open assistant).
- **Contact form automation** — validates input and opens the visitor's email app with
  the message pre-filled (no backend required).
- Auto-updating footer year.

---

## 🚀 How to open

The simplest way — **double-click `index.html`**.

For the best experience (fonts, PDF download behaviour), serve it locally:

```powershell
cd "C:\Users\Fu Info Tech\Desktop\Junaid-Portfolio"
python -m http.server 5500
```

Then open <http://localhost:5500> in your browser.

> Python 3 is already available on this machine. Any static server works
> (`npx serve`, VS Code Live Server, etc.).

---

## 📁 Structure

```
Junaid-Portfolio/
├─ index.html                 # all sections / content
├─ css/
│  └─ styles.css              # design system + responsive layout
├─ js/
│  └─ main.js                 # animations, monitor, assistant, palette, form
└─ assets/
   ├─ Junaid_Bhuiyan_CV.pdf   # downloadable CV
   ├─ junaid-profile.jpg      # hero profile photo (optimized)
   └─ favicon.png             # circular site icon
```

---

## ✏️ Customizing

| What | Where |
|------|-------|
| Text, experience, projects, links | `index.html` |
| Colors / theme | `:root` variables at the top of `css/styles.css` |
| Assistant answers | the `KB` array inside `js/main.js` |
| Monitor values & log messages | the `monitor()` function in `js/main.js` |
| Ops Center workflows, metrics & log | the `opsCenter()` function in `js/main.js` and `#ops` in `index.html` |
| Hub tabs (Automation / Ops) | the `operationsHub()` function in `js/main.js` and `#operations` in `index.html` |
| Contact email | `mailto:` links in `index.html` + `contactForm()` in `js/main.js` |
| Live demo site URLs | add real links to the project cards in `index.html` |

---

## 🌐 Deploy (free)

**Netlify Drop** (easiest)
1. Go to <https://app.netlify.com/drop>
2. Drag the whole `Junaid-Portfolio` folder onto the page.
3. Done — you get a live URL instantly.

**GitHub Pages**
1. Create a repo and push this folder.
2. Settings → Pages → Deploy from branch → `main` / root.

The CV page already references `junaidbhuiyan.netlify.app`, so Netlify is a natural fit.

---

## ℹ️ Notes

- The **Live Network Monitor** and **IT Ops Center** are front-end simulations
  (randomized data) meant to demonstrate the kind of monitoring/automation dashboards
  Junaid builds. They do not connect to real devices.
- Page order is intentionally grouped as **profile → skills → experience → projects →
  credentials → visual capabilities → operations → contact**, so background and proof
  come before the interactive demos.
- The AI assistant is a rule-based knowledge base — no external service, no tracking.
- Browser support: modern Chrome, Edge, Firefox, Safari.

---

Built with care & a little automation. ⚡
