# Keerthan Y.U. — Developer Portfolio

An editorial, black-and-ivory software engineering portfolio (**#080808** obsidian black, **#F5F1E8** warm white, **#C5A46D** champagne gold, and **#C66B38** burnt orange) built with **React**, **TypeScript**, **Tailwind CSS v4**, **Three.js / React Three Fiber**, **Framer Motion**, **GSAP**, **Lenis**, and **Recharts**.

## Architecture Overview

```
src/
├── config/env.ts                # Environment-driven API & asset configuration
├── data/                        # Isolated personal profile, projects, skills & timeline data
├── services/                    # GitHub REST API, LeetCode stats & Formspree/EmailJS integrations
├── hooks/                       # API caching hooks, scroll tracking & device/WebGL detection
├── components/
│   ├── layout/                  # Navbar, Footer, SectionWrapper
│   ├── three/                   # Restrained matte-black & champagne-gold 3D orbital sculptures
│   └── ui/                      # Button, SectionHeading, AnimatedCounter, ResumeModal, BackToTop
└── sections/                    # Hero, About, Experience, Skills, Projects, GitHub, LeetCode, Contact
```

## Local Development

```bash
npm install
npm run dev
```

Run type-checking and production build:

```bash
npm run typecheck
npm run build
npm run preview
```

## Configuration & Customization

1. **Resume PDF (`public/resume.pdf`)**:
   - Place your actual PDF at `public/resume.pdf` (or set `VITE_RESUME_PATH` in `.env`).
   - While absent, clicking **Download Resume** gracefully opens an interactive Curriculum Vitae preview modal with print-to-PDF support.
2. **Project Repository & Demo Links (`src/data/projects.ts`)**:
   - Populate `githubUrl` and `liveUrl` on each entry in `projectsData` once public links are finalized. Unset entries remain visibly disabled rather than routing to unrelated pages.
3. **Contact Form Integration (`.env`)**:
   - Copy `.env.example` to `.env` and configure **either** `VITE_FORMSPREE_ENDPOINT` **or** `VITE_EMAILJS_SERVICE_ID` + `VITE_EMAILJS_TEMPLATE_ID` + `VITE_EMAILJS_PUBLIC_KEY`.
   - When unconfigured, the form never fakes submission success and offers a prefilled `mailto:` draft fallback.
4. **Live GitHub & LeetCode Feeds (`api/leetcode.ts`)**:
   - LeetCode statistics are fetched server-side via the Vercel Serverless Function at `/api/leetcode?username=Keerthan_Y_U` (`api/leetcode.ts`), avoiding browser CORS failures and Heroku 503 downtime.
   - The serverless endpoint queries LeetCode's GraphQL API first with strict timeouts and response validation, falls back server-side to `alfa-leetcode-api`, caches valid responses (`s-maxage=300, stale-while-revalidate=600`), and returns proper `4xx`/`5xx` JSON statuses (`Cache-Control: no-store`) when upstream data is unavailable.
   - The frontend caches verified snapshots in `localStorage` and clearly distinguishes cached fallback data from live metrics if the upstream service is unreachable.
   - Configured via `VITE_GITHUB_USERNAME` (default: `KeerthanYU`), `VITE_LEETCODE_USERNAME` (default: `Keerthan_Y_U`), and optional `VITE_LEETCODE_API_URL`.

## Deployment

### Vercel
1. Push the repository to GitHub.
2. Import the repository in Vercel (`vercel.json` is preconfigured for Vite).
3. Add optional `VITE_*` environment variables in Vercel Project Settings -> Environment Variables.
4. Keep `VITE_BASE_PATH=/` (default).

### GitHub Pages
- **User site (`https://keerthanyu.github.io`)**: Set `VITE_BASE_PATH=/` in `.github/workflows/deploy.yml`.
- **Project site (`https://keerthanyu.github.io/PortFolio/`)**: Keep `VITE_BASE_PATH=/PortFolio/` in `.github/workflows/deploy.yml`.
- Enable **Settings -> Pages -> Source: GitHub Actions** in your repository, then push to `main`.
