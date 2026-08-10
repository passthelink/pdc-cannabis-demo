import Link from "next/link";
import { Card } from "@/components/ui/Card";

const SCREENS = [
  {
    href: "/production",
    title: "Production / PAR Planning",
    description: "System-wide demand vs. production targets, safety-stock buffers, and a tier-priority allocation waterfall for constrained supply.",
    skill: "Inventory planning math, allocation algorithms",
  },
  {
    href: "/retail",
    title: "Retail Velocity & Inventory",
    description: "Per-store TRUE velocity (units sold ÷ days actually on the floor), stock health, and low-stock flags across three locations.",
    skill: "Retail analytics, multi-site data modeling",
  },
  {
    href: "/wholesale",
    title: "Wholesale CRM Pipeline",
    description: "A deal-flow kanban across 25 B2B accounts — prospecting through repeat orders — with buyer contacts and order history.",
    skill: "B2B pipeline design, account data modeling",
  },
  {
    href: "/traceability",
    title: "Harvest-to-Sale Traceability",
    description: "A Sankey trace of harvest batches through processing, product tier, and sale channel — hand-built SVG, no charting library.",
    skill: "Data visualization, custom SVG rendering",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col gap-10">
      <section className="pt-6 pb-2">
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-ink">
          A cannabis retail &amp; production operations platform, rebuilt as a portfolio demo.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-secondary">
          This is a clean-room rebuild — original code, a fictional brand, and a fully synthetic dataset — that
          demonstrates the kind of multi-site retail and production intelligence tooling I build professionally.
          No proprietary code, schema, or real business data is included anywhere in this project.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {SCREENS.map((screen) => (
          <Link key={screen.href} href={screen.href} className="group">
            <Card className="h-full transition-colors group-hover:border-series-1/60">
              <h2 className="text-base font-semibold text-ink">{screen.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{screen.description}</p>
              <p className="mt-3 text-xs font-medium uppercase tracking-wide text-ink-muted">{screen.skill}</p>
            </Card>
          </Link>
        ))}
      </section>
    </div>
  );
}
