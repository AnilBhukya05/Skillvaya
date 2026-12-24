# Skillvaya — Learn with direction (v3)

A learning roadmap platform designed for digital and technology careers. Start with **START_HERE.md** for the Windows/VS Code workflow and safe upgrade instructions.

## Structure

```text
Skillvaya/
├── frontend/
│   ├── public/
│   │   ├── brand/
│   │   ├── fonts/
│   │   └── images/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Shared.jsx
│   │   │   └── Motion.jsx
│   │   ├── pages/
│   │   │   ├── Public.jsx
│   │   │   ├── Auth.jsx
│   │   │   └── Workspace.jsx
│   │   ├── data/
│   │   ├── catalog.js
│   │   ├── state.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── src/index.js
│   ├── data/               # Authoritative curriculum, practice and planning logic
│   ├── scripts/
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── README.md
└── START_HERE.md
```

No TypeScript application source or tsconfig is used. React components use JSX, regular JavaScript, Tailwind CSS utility classes and a small global stylesheet for locally hosted fonts, theme tokens, base accessibility and reduced-motion behavior. Motion is included for scroll reveals, staggered appearance, reading progress, animated counters, career preview transitions, accordion expansion, password feedback and layout interactions. React Flow provides the interactive roadmap map.

## Features

- Responsive home page with selectable career preview, category links and catalog-derived counters.
- Search and category filters, sort by effort/name, comparison of two paths, learning sequence accordions, and estimation slider.
- Three-step personal roadmap wizard, including prior knowledge and weekly time.
- Dedicated split login/signup layout, a password show/hide toggle, matching confirmation, a simple password composition indicator and validation.
- Role-specific personal dashboard, prerequisites, module detail, practice quiz, self-reflection, lesson bookmarks, project evidence, progress and privacy settings.
- Real user accounts with JWT access and bcrypt password hashing. The same schema and endpoint contracts as the preceding version are retained.
- 29 technology and digital starter roadmaps, 152 modules, 152 practice questions and 33 project briefs. These are curated educational plans. External links lead to provider documentation; not every external page was audited for availability. Estimates are not claims of complete job readiness.
- User records and counters are not fabricated. The optional demo is explicitly separate from actual authentication.

## Technology

Frontend: React 19, JavaScript/JSX, Vite, Tailwind CSS, Motion, React Router, Axios, React Flow and Lucide React. Backend: Node.js, Express, MongoDB, Mongoose, bcryptjs, JWT, validation, Helmet and rate limiting. Package lockfiles are included separately.

## Edit the website

- Home, explore, resources, onboarding, information pages: frontend/src/pages/Public.jsx.
- Authentication: frontend/src/pages/Auth.jsx.
- Learner dashboard, roadmap, projects, assessment, settings: frontend/src/pages/Workspace.jsx.
- Header, footer, buttons, cards, shared layout: frontend/src/components/Shared.jsx.
- Animated behavior: frontend/src/components/Motion.jsx, relevant Motion properties in page components.
- Palette, Poppins and Caveat font registrations: frontend/src/styles.css.
- Client API calls and app state: frontend/src/state.jsx.
- Backend API and MongoDB schema: backend/src/index.js.
- Catalog: backend/data/catalog.json; practice questions: backend/data/practice.json; prerequisite algorithm: backend/data/planner.mjs.

When editing catalog files, keep role and module identifiers stable for existing accounts. From backend run npm run sync:catalog to update the frontend's generated mirror. Both frontend and backend remain independently deployable; the mirror allows public browsing without an API connection and supports demo mode. Backend validates IDs using the authoritative copy.

## Verify

From frontend: npm run build.

From backend: npm test (10 catalog and planner tests); npm run test:live (requires your configured test database running on port 4000).

The browser-only preview can be enabled explicitly via frontend/.env. A live MongoDB connection should always be verified separately in your local environment. Password reset, email verification, OAuth, a content admin dashboard and production-grade security audits are not implemented in this version.

## Deployment

Frontend Vercel: root directory frontend, build command npm run build, output dist. Before building set VITE_API_URL to your deployed Render API URL ending in /api and VITE_DEMO_MODE=false.

Backend Render: root directory backend, build npm ci, start npm start. Set private MONGODB_URI, JWT_SECRET, and the exact frontend origin(s) via CLIENT_ORIGIN. Use a securely configured MongoDB Atlas database for public deployment, HTTPS and reviewed network controls. Use the same database only when you deliberately intend to reuse it.

The API preserves the previous routes: public /api/health, /api/careers, /api/careers/:id/roadmap, /api/resources; registration/login; private /api/me, /api/roadmaps, /api/bookmarks, /api/projects/:id, /api/assessments/self-check, /api/assessments/practice, /api/progress. See backend/src/index.js.

Approved logo and self-hosted Poppins and Caveat fonts are included with their licenses. Teal #165B59; mint #70CBA8; pale canvas #F7FAF8; ink #172E2C.
