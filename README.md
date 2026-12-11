# Keerthan Y.U. — Developer Portfolio

A high-contrast, dark obsidian developer portfolio built with **React**, **TypeScript**, **Tailwind CSS v4**, **Three.js / React Three Fiber**, **Custom GLSL Shaders**, **Framer Motion**, **GSAP**, **Lenis**, and **Recharts**.

## Architecture Overview

```
src/
├── config/env.ts                # Environment-driven API & asset configuration
├── data/                        # Isolated personal profile, projects, skills & timeline data
├── services/                    # GitHub REST API, LeetCode stats & Formspree/EmailJS integrations
├── hooks/                       # API caching hooks, scroll tracking & device/WebGL detection
├── components/
│   ├── layout/                  # Navbar, Footer, SectionWrapper
│   ├── three/                   # Custom GLSL Hero ribbon + computational core, particle field & contact globe
│   └── ui/                      # MagneticButton, SectionHeading, AnimatedCounter, ResumeModal, BackToTop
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
4. **Live GitHub & LeetCode Feeds**:
   - Configured via `VITE_GITHUB_USERNAME` (default: `KeerthanYU`), `VITE_LEETCODE_USERNAME` (default: `Keerthan_Y_U`), and optional `VITE_LEETCODE_API_URL`.
   - Responses are cached in `localStorage` with transparent unavailable/rate-limit fallbacks.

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
