# Paul Ducey Consulting Cannabis Co. — Ops Platform Demo

A portfolio demo of a cannabis retail & production operations platform. **This is a
clean-room rebuild**: original code, a fictional brand, and a fully synthetic dataset,
built to demonstrate the kind of multi-site retail and production intelligence tooling
I build professionally at a real cannabis operator. **No proprietary code, schema, or
real business data from that job is included anywhere in this project.**

**Live demo:** _add your Vercel URL here after deploying_

## What this demonstrates

| Screen | Skill |
|---|---|
| [Production / PAR Planning](./app/production) | Inventory planning math (safety stock, lead time), a tier-priority allocation waterfall for constrained supply |
| [Retail Velocity & Inventory](./app/retail) | TRUE velocity analytics (units sold ÷ days actually on the floor, not calendar days), multi-site data modeling |
| [Wholesale CRM Pipeline](./app/wholesale) | B2B deal-flow pipeline design, account data modeling |
| [Harvest-to-Sale Traceability](./app/traceability) | Data visualization — a hand-written SVG Sankey layout (`lib/sankey.ts`), no charting library |

## Stack

- **Next.js 16 (App Router) + TypeScript + Tailwind CSS 4** — one deployable app.
- **No database.** A deterministic seed script (`lib/generateFixtures.ts`, seeded PRNG)
  generates the entire synthetic dataset once into committed JSON fixtures under
  `data/fixtures/`. Server Components read them directly — nothing to provision,
  nothing that can go down.
- **Recharts** for bar charts; a small original SVG Sankey renderer for the
  traceability view.
- All business logic (`lib/metrics.ts`) — velocity, PAR/safety-stock targets, tier
  allocation — is written fresh to express general operations-planning concepts, not
  copied from any employer's codebase.

## Running locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. To regenerate the synthetic dataset (deterministic — same
output every time):

```bash
npx tsx lib/generateFixtures.ts
```

## Deploying

Zero-config on Vercel — no environment variables, no database to provision:

```bash
npx vercel --prod
```

or connect the GitHub repo in the Vercel dashboard for auto-deploy on push.
