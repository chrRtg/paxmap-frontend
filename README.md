# paxmap-frontend

**The interactive map of the MMO Pax Dei: Vue 3 single-page app for [PaxmaP](https://map.paxtools.info).**

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

Live: <https://map.paxtools.info> · Help: <https://map.paxtools.info/en/help>

> **This is only the frontend.** The API, the Discord login, the admin panel, the project documentation, the deployment guide and the contribution rules are in the backend repository:
>
> ### 👉 [chrRtg/paxmap](https://github.com/chrRtg/paxmap#readme)
>
> Please read its README first. A frontend alone shows no data.

## Stack

Vue 3, vue-router, Pinia, VueUse, Vite, Tailwind 4, shadcn-vue, lucide-vue-next, Leaflet.

## Requirements

- Node.js 22.22.2+, 24.15+ or 26+
- A running backend, locally `http://localhost:8008` (see the backend README)

Recommended IDE setup: [VS Code](https://code.visualstudio.com/) with [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (disable Vetur).

## Installation

```bash
git clone git@github.com:chrRtg/paxmap-frontend.git   # next to the backend repository
cd paxmap-frontend
npm install
npm run dev          # http://localhost:5002
```

The URLs of the backend are set in `.env.development` and `.env.production` (`VITE_API_URL`, `VITE_MAPTILES_URL`, `VITE_BASE_URL`). The Discord login only works if the backend `.env` allows this origin (`FRONTEND_URL`, `SANCTUM_STATEFUL_DOMAINS`).

## Commands

```bash
npm run dev          # development server with hot reload
npm run build        # type check and production build into dist/
npm run preview      # serve the build locally
npm run lint         # oxlint and ESLint
npm run format       # Prettier
```

Deploying to production: see the backend README, section "Deployment (PROD)".

## License

MIT, see [LICENSE](LICENSE).
