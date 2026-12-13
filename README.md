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
4. **Live GitHub & LeetCode Feeds (`api/github.ts` & `api/leetcode.ts`)**:
   - **GitHub (`api/github.ts`)**: Fetches profile followers, paginated owned public repository star/fork aggregates (`first: 100` cursor loop), latest 6 non-fork public repositories sorted by `PUSHED_AT DESC`, and 26-week UTC `contributionsCollection` calendar via `https://api.github.com/graphql`.
   - **GitHub Authentication (`GITHUB_TOKEN`)**: Add `GITHUB_TOKEN` in `.env.local` for local dev and in Vercel **Project Settings → Environment Variables** (Production & Preview), using a fine-grained personal access token with read-only public repository access (do not grant private repo permissions and never prefix with `VITE_`).
   - **GitHub Caching & Instant Refresh**: Normal requests (`/api/github`) return `Cache-Control: public, s-maxage=60, stale-while-revalidate=300`. Clicking **Refresh** clears client-side GitHub cache keys and calls `/api/github?refresh=true&_t=...` with `cache: 'no-store'` and CDN `no-store` headers. `LIVE FEED` is displayed only for validated fresh responses; `CACHED FEED` appears only when a genuine fetch failure falls back to stored data.
   - **LeetCode (`api/leetcode.ts`)**: Fetches statistics server-side via `/api/leetcode?username=Keerthan_Y_U`, querying LeetCode's GraphQL API first with `alfa-leetcode-api` fallback and `s-maxage=300, stale-while-revalidate=600` caching.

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
