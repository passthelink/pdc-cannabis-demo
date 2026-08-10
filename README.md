# Paul Ducey Consulting Cannabis Co. — Ops Platform Demo

![Landing page](docs/screenshots/landing.png)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/passthelink/pdc-cannabis-demo)

Click the button above to spin up your own live copy in about a minute — no
account setup beyond a free Vercel login, no database to provision, nothing to
configure.

**Live demo:** _add your Vercel URL here once deployed — see "Deploying" below_

## What I actually built

I design and build the internal operations platform for a vertically-integrated
cannabis operator — cultivation, manufacturing, and multi-site retail under one
company. Before this platform existed, production planning, retail analytics, and
wholesale account management lived in disconnected spreadsheets and manual
processes; the goal was one shared system of truth that both the operations team
and internal tooling could rely on.

**Scope** — one deployed application plus a set of headless scheduled jobs,
covering:

- **Production & PAR planning** — system-wide demand forecasting, safety-stock
  targets, and tier-priority allocation for constrained supply, replacing a legacy
  per-product spreadsheet process.
- **Retail analytics** — true sell-through velocity (accounting for stockouts),
  inventory health, and store-level intelligence across multiple retail locations.
- **Wholesale CRM** — a B2B pipeline and account system for the wholesale side of
  the business, including competitive market-intelligence gathering.
- **Traceability** — harvest-to-sale lineage and value realization across the
  production pipeline.
- **Scheduled intelligence jobs** — automated agents that generate executive
  briefings, monitor for data-integrity issues, and keep CRM data enriched, running
  on a schedule independent of the interactive app.

**Architecture**

- React (Vite) frontend + Node/Express backend, PostgreSQL via Prisma, deployed on
  Google Cloud Run.
- A staged deploy pipeline (dev → staging → production) with a mandatory staging
  sign-off before anything reaches production — staging mirrors production
  infrastructure, it isn't just a smoke test environment.
- Headless Cloud Run Jobs handle scheduled batch work (data sync, scraping,
  nightly agents) separately from the interactive app, so a slow batch job can't
  degrade the live UI.
- A **snapshot pattern** for expensive, fan-out computations: instead of
  recomputing a heavy calculation live on every page load, a scheduled job
  computes it once and writes a snapshot the UI reads from — the same principle as
  a materialized view, applied to business logic rather than just SQL.
- An **async job pattern** (submit → `202` + job id → poll for status) for any
  operation that can't complete inside a normal request/response cycle.
- **Centralized settings**: business-critical parameters (like safety-stock
  policy) live in one settings table behind one getter function, never hardcoded
  into a view or baked into a query — a policy change takes effect everywhere at
  once, immediately, with no redeploy.

## About this repo

**This repository is not that platform.** It's a **clean-room rebuild** — original
code, a fictional brand, a fully synthetic dataset — built so I can show this kind
of work publicly without exposing my employer's proprietary code, schema, or real
business data. It demonstrates the same *categories* of problem (production
planning, retail analytics, wholesale CRM, traceability) using a small, original
codebase. Specific engineering choices documented below and in
[`docs/CASE_STUDY.md`](docs/CASE_STUDY.md) are decisions made fresh for this demo,
not descriptions of the real system's internals.

## Screens

### Production / PAR Planning
System-wide demand vs. production targets: a safety-stock buffer sized against
demand across *all* stores (not the worst single store), and a tier-priority
allocation waterfall showing exactly which tier absorbs the shortfall when supply
is constrained.

![Production planning screen](docs/screenshots/production.png)

### Retail Velocity & Inventory
TRUE velocity — units sold ÷ days the product was *actually on the floor*, not
calendar days — so a stockout doesn't make a popular product look slow. Filterable
by store, with stock health computed against each store's share of system PAR.

![Retail velocity screen](docs/screenshots/retail.png)

### Wholesale CRM Pipeline
A four-stage deal-flow kanban (Prospect → Sampling → Ordering → Repeat) across 25
fictional B2B accounts, with buyer contacts and recent order value.

![Wholesale CRM screen](docs/screenshots/wholesale.png)

### Harvest-to-Sale Traceability
Every gram traced from harvest batch → processing step → product tier → sale
channel, rendered with a **hand-written SVG Sankey layout** — no charting library.
See [`lib/sankey.ts`](lib/sankey.ts) and the write-up in the case study.

![Traceability screen](docs/screenshots/traceability.png)

## Demo architecture

No database, no external services. A seeded generator produces the entire dataset
once; everything downstream is a pure function over committed JSON.

```mermaid
flowchart LR
    subgraph gen ["Build time (once, deterministic)"]
        seed["lib/generateFixtures.ts\n(mulberry32-seeded PRNG)"]
        fixtures[("data/fixtures/*.json\n(committed to git)")]
        seed --> fixtures
    end
    subgraph app ["Request time (Next.js Server Components)"]
        data["lib/data.ts\naggregation layer"]
        metrics["lib/metrics.ts\nvelocity · PAR · allocation"]
        pages["app/*/page.tsx"]
        data --> pages
        metrics --> data
    end
    fixtures --> data
```

Why no database *for this demo specifically*: it's a **display demo, not a CRUD
app** — there's nothing to write. Removing the database removes an entire class of
deploy failure (connection strings, migrations, cold starts, a service that can go
down) from something whose only job is to look good when a recruiter clicks a
link. (The real platform this demo is patterned after is a full CRUD system with a
production Postgres database — see "What I actually built" above.)

## Tech stack (this demo)

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 16 (App Router) + TypeScript | Server Components do the data aggregation server-side; one deployable unit |
| Styling | Tailwind CSS 4 | Design tokens as CSS custom properties, dark-mode-aware |
| Charts | Recharts (bar charts) + a from-scratch SVG Sankey | Recharts for standard charts; Sankey needed control Recharts doesn't offer |
| Data | Committed JSON fixtures, generated by a seeded PRNG | Zero infrastructure; fully reproducible |
| Hosting | Vercel free tier | Zero config for a database-less Next.js app |

## Key engineering decisions (this demo)

Full rationale in [`docs/CASE_STUDY.md`](docs/CASE_STUDY.md) — highlights:

- **TRUE velocity, not raw units/day** — dividing by calendar days penalizes
  products that were simply out of stock, making them look unpopular instead of
  understocked. See `trueVelocity()` in [`lib/metrics.ts`](lib/metrics.ts).
- **System-wide safety stock, not per-store max** — sizing the buffer off the
  worst store inflates it everywhere; pooling demand and buffering the total is
  both cheaper and statistically correct.
- **A tier-priority allocation waterfall** — when supply is short, the shortfall
  should land predictably on one tier, not blend invisibly across all of them.
- **A hand-written Sankey layout** (`lib/sankey.ts`) — no d3-sankey dependency.
  Node height by conserved flow, link stacking to avoid overlap, single global
  pixel scale across all four columns.
- **A deterministic seeded dataset** — regenerating the fixtures produces byte-
  identical output, so the dataset is reviewable in a git diff like any other code.

## Running locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. To regenerate the synthetic dataset (deterministic —
identical output every run):

```bash
npx tsx lib/generateFixtures.ts
```

## Deploying

Use the "Deploy with Vercel" button at the top of this README to launch your own
copy instantly, or from the CLI (zero-config — no environment variables, no
database to provision):

```bash
npx vercel --prod
```

## Project structure

```
app/                    Next.js App Router pages (one per screen)
components/
  charts/               Recharts wrappers + the custom Sankey renderer
  ui/                    Shared Card, Table, Nav, Badge
lib/
  generateFixtures.ts    Deterministic synthetic dataset generator (run once)
  metrics.ts             Original business logic: velocity, PAR, allocation
  sankey.ts              From-scratch Sankey layout algorithm
  data.ts                Server-side aggregation layer consumed by pages
data/fixtures/           Committed JSON — the entire "backend"
docs/
  screenshots/           Screenshots used in this README
  CASE_STUDY.md          Engineering write-up: decisions and trade-offs (this demo)
```
