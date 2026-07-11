import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Cloud,
  Database,
  LineChart,
  Lock,
  Menu,
  MessageSquare,
  MousePointer2,
  PieChart,
  Plug,
  Radio,
  ShieldCheck,
  Sparkles,
  Users,
  Workflow,
  X,
  Zap,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { APP_ROUTES } from "@/constants/appRoutes";

const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "Collaboration", href: "#collaboration" },
  { label: "Technology", href: "#technology" },
  { label: "FAQ", href: "#faq" },
];

const FEATURES = [
  {
    icon: BarChart3,
    title: "Charts that build themselves",
    description:
      "Drop in a CSV, Excel, or JSON file and map columns to axes. Bar, line, pie, area, or scatter — the chart renders live as you configure it.",
  },
  {
    icon: Radio,
    title: "Every change, everywhere, instantly",
    description:
      "Socket.IO keeps every open tab in sync. Edit a chart's color scheme and your teammate's screen updates before you've let go of the mouse.",
  },
  {
    icon: Users,
    title: "Real workspace roles",
    description:
      "Admins manage membership, editors build, viewers review. Access is checked on every request against the workspace you're actually in — not a client-side guess.",
  },
  {
    icon: Workflow,
    title: "Version history, not version anxiety",
    description:
      "Every save snapshots the full dashboard state. Nothing is ever truly lost to an overzealous edit.",
  },
  {
    icon: MessageSquare,
    title: "Chat next to the data",
    description:
      "A live workspace chat sits beside the canvas, so context never has to leave the tab for Slack.",
  },
  {
    icon: Lock,
    title: "Invite links with real approval",
    description:
      "Share a link, and the workspace admin approves each request with a role attached — no accidental over-sharing.",
  },
];

const TECHNOLOGY = [
  { icon: Zap, label: "React + Vite", note: "Instant HMR, production-grade build" },
  { icon: Radio, label: "Socket.IO", note: "Bidirectional real-time sync" },
  { icon: Database, label: "MongoDB", note: "Flexible schema for chart configs" },
  { icon: Cloud, label: "Cloudinary", note: "Durable file storage for datasets" },
  { icon: ShieldCheck, label: "JWT Auth", note: "Stateless, workspace-scoped roles" },
  { icon: Plug, label: "REST + WebSocket", note: "One clean API, one live channel" },
];

const TESTIMONIALS = [
  {
    quote:
      "We stopped emailing spreadsheets around. Now the dataset gets uploaded once and everyone's dashboard is looking at the same numbers, live.",
    name: "Priya Nambiar",
    role: "Ops Lead, freight analytics team",
  },
  {
    quote:
      "The soft-lock on charts is such a small thing, but it's the difference between two people quietly fighting over a config and actually collaborating.",
    name: "Daniel Ruiz",
    role: "Data analyst",
  },
  {
    quote:
      "Invite link, approve as editor, done. Onboarding a new teammate to a dashboard used to be a whole ordeal.",
    name: "Femi Okonjo",
    role: "Workspace admin",
  },
];

const FAQS = [
  {
    q: "What file formats can I upload?",
    a: "CSV, XLSX/XLS, and JSON. Files are parsed on upload — columns are detected automatically so you can map them straight to chart axes.",
  },
  {
    q: "How does real-time collaboration actually work?",
    a: "Every open tab holds one authenticated Socket.IO connection. When you edit a chart, the change is broadcast to everyone else in that workspace's room and persisted over the REST API at the same time.",
  },
  {
    q: "What happens if two people edit the same chart?",
    a: "Charts support a soft lock — the person editing shows as 'currently editing' to everyone else, so conflicts get avoided rather than resolved after the fact.",
  },
  {
    q: "Can I control who sees what?",
    a: "Yes. Every workspace has an admin (full control), editors (can build and upload), and viewers (read-only). Roles are enforced by the backend on every request, not just hidden in the UI.",
  },
];

function GitHubIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.94c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.36-3.87-1.36-.53-1.33-1.29-1.69-1.29-1.69-1.05-.72.08-.7.08-.7 1.17.08 1.78 1.2 1.78 1.2 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.62 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.41-5.26 5.7.42.36.78 1.06.78 2.15v3.19c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  );
}

function NavBar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to={APP_ROUTES.home} className="flex items-center gap-2 text-lg font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="size-4" aria-hidden="true" />
          </span>
          DataViz
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          <Link to={APP_ROUTES.login} className={buttonVariants({ variant: "ghost", size: "sm" })}>
            Sign in
          </Link>
          <Link to={APP_ROUTES.register} className={buttonVariants({ size: "sm" })}>
            Get started <ArrowRight className="size-4" />
          </Link>
        </div>

        <button
          type="button"
          className="flex size-9 items-center justify-center rounded-lg border border-border md:hidden"
          onClick={() => setIsOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {isOpen ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
      </nav>

      {isOpen && (
        <div className="border-t border-border px-6 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-muted-foreground"
                onClick={() => setIsOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <div className="flex items-center gap-3 pt-2">
              <ThemeToggle />
              <Link to={APP_ROUTES.login} className="text-sm font-medium">
                Sign in
              </Link>
              <Link
                to={APP_ROUTES.register}
                className="ml-auto rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              >
                Get started
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(600px circle at 20% 0%, color-mix(in srgb, var(--color-primary) 12%, transparent), transparent 60%)",
        }}
        aria-hidden="true"
      />
      <div className="mx-auto max-w-7xl px-6 pt-20 pb-16 sm:pt-28">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <Radio className="size-3.5 text-accent" aria-hidden="true" />
            Live now — real-time chart sync
          </span>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-foreground text-balance sm:text-6xl">
            Data visualization your whole team edits at once
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground">
            Upload a dataset, build a chart, and watch it update live on every
            teammate's screen. No exports, no "final_v3.xlsx", no waiting for a refresh.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to={APP_ROUTES.register} className={buttonVariants({ size: "lg" })}>
              Start building free <ArrowRight className="size-4" />
            </Link>
            <a href="#collaboration" className={buttonVariants({ size: "lg", variant: "outline" })}>
              See it in action
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mx-auto mt-16 max-w-5xl"
        >
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-popover">
            <div className="flex items-center gap-2 border-b border-border px-4 py-3">
              <span className="size-2.5 rounded-full bg-danger/60" />
              <span className="size-2.5 rounded-full bg-warning/60" />
              <span className="size-2.5 rounded-full bg-success/60" />
              <span className="ml-3 text-xs text-muted-foreground">
                workspace / Q3-revenue-dashboard
              </span>
              <span className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="flex size-2 rounded-full bg-success" />
                3 online
              </span>
            </div>
            <div className="grid gap-4 p-6 sm:grid-cols-3">
              {[BarChart3, LineChart, PieChart].map((Icon, i) => (
                <div
                  key={i}
                  className="flex h-40 flex-col items-center justify-center gap-3 rounded-xl border border-border bg-background-subtle"
                >
                  <Icon className="size-8 text-primary" aria-hidden="true" />
                  <span className="h-2 w-16 rounded-full bg-muted" />
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section id="features" className="mx-auto max-w-7xl px-6 py-24">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-foreground text-balance sm:text-4xl">
          Everything a dashboard needs, none of the busywork
        </h2>
        <p className="mt-4 text-muted-foreground">
          Built around one workspace model: upload once, visualize together, ship insight faster.
        </p>
      </div>

      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature, i) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.4, delay: (i % 3) * 0.08 }}
            className="rounded-xl border border-border bg-card p-6 shadow-card"
          >
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary-wash">
              <feature.icon className="size-5 text-primary" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-semibold text-foreground">{feature.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function Collaboration() {
  return (
    <section id="collaboration" className="border-y border-border bg-background-subtle">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <span className="text-sm font-semibold text-primary">Collaboration</span>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground text-balance sm:text-4xl">
            Built for the moment two people look at the same chart
          </h2>
          <p className="mt-4 text-muted-foreground">
            Presence, soft locking, and live updates aren't bolted on — they're the reason the
            product exists. Open a dashboard with a teammate and you'll feel it immediately.
          </p>
          <ul className="mt-8 space-y-4">
            {[
              { icon: Users, text: "See who's in the workspace and who's looking at what" },
              { icon: MousePointer2, text: "A chart being edited shows exactly who's editing it" },
              { icon: Radio, text: "Chart, dataset, and doc updates arrive without a refresh" },
            ].map((item) => (
              <li key={item.text} className="flex items-start gap-3">
                <item.icon className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
                <span className="text-sm text-foreground">{item.text}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="rounded-2xl border border-border bg-card p-6 shadow-popover"
        >
          <div className="flex items-center justify-between border-b border-border pb-4">
            <span className="text-sm font-medium text-foreground">Revenue by Region</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-wash px-2.5 py-1 text-xs font-semibold text-warning">
              🔒 Priya is editing
            </span>
          </div>
          <div className="flex h-48 items-end gap-3 pt-6">
            {[45, 70, 55, 90, 65, 40].map((h, i) => (
              <motion.div
                key={i}
                initial={{ height: 0 }}
                whileInView={{ height: `${h}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
                className="flex-1 rounded-t-md bg-primary/80"
              />
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2 border-t border-border pt-4">
            <div className="flex -space-x-2">
              {["P", "D", "F"].map((initial) => (
                <span
                  key={initial}
                  className="flex size-7 items-center justify-center rounded-full border-2 border-card bg-primary-wash text-xs font-semibold text-primary"
                >
                  {initial}
                </span>
              ))}
            </div>
            <span className="text-xs text-muted-foreground">3 people viewing this dashboard</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Technology() {
  return (
    <section id="technology" className="mx-auto max-w-7xl px-6 py-24">
      <div className="mx-auto max-w-2xl text-center">
        <span className="text-sm font-semibold text-primary">Technology</span>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground text-balance sm:text-4xl">
          A straightforward stack, used correctly
        </h2>
      </div>
      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TECHNOLOGY.map((tech) => (
          <div
            key={tech.label}
            className="flex items-center gap-4 rounded-xl border border-border bg-card p-5"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent-wash">
              <tech.icon className="size-5 text-accent" aria-hidden="true" />
            </span>
            <div>
              <p className="font-medium text-foreground">{tech.label}</p>
              <p className="text-sm text-muted-foreground">{tech.note}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Testimonials() {
  return (
    <section className="border-y border-border bg-background-subtle">
      <div className="mx-auto max-w-7xl px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground text-balance sm:text-4xl">
            Teams that stopped emailing spreadsheets
          </h2>
        </div>
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="rounded-xl border border-border bg-card p-6 shadow-card">
              <blockquote className="text-sm text-foreground">&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption className="mt-4 text-sm">
                <span className="font-semibold text-foreground">{t.name}</span>
                <span className="text-muted-foreground"> — {t.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="mx-auto max-w-3xl px-6 py-24">
      <h2 className="text-center text-3xl font-semibold tracking-tight text-foreground text-balance sm:text-4xl">
        Questions worth answering upfront
      </h2>
      <div className="mt-10 divide-y divide-border rounded-xl border border-border bg-card">
        {FAQS.map((item, i) => {
          const isOpen = openIndex === i;
          return (
            <div key={item.q} className="px-6">
              <button
                type="button"
                className="flex w-full items-center justify-between gap-4 py-5 text-left"
                onClick={() => setOpenIndex(isOpen ? -1 : i)}
                aria-expanded={isOpen}
              >
                <span className="font-medium text-foreground">{item.q}</span>
                <span
                  className={`shrink-0 text-muted-foreground transition-transform ${isOpen ? "rotate-45" : ""}`}
                >
                  +
                </span>
              </button>
              {isOpen && <p className="pb-5 text-sm text-muted-foreground">{item.a}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="mx-auto max-w-7xl px-6 pb-24">
      <div className="rounded-2xl bg-primary px-8 py-16 text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-primary-foreground text-balance sm:text-4xl">
          Put your next dashboard where your team already is
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-primary-foreground/80">
          Free to start. No credit card. Your first workspace is ready in under a minute.
        </p>
        <Link
          to={APP_ROUTES.register}
          className={buttonVariants({
            size: "lg",
            className: "mt-8 bg-background text-foreground hover:bg-background-subtle",
          })}
        >
          Create your workspace <ArrowRight className="size-4" />
        </Link>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-10 sm:flex-row">
        <div className="flex items-center gap-2 font-semibold text-foreground">
          <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="size-3.5" aria-hidden="true" />
          </span>
          DataViz
        </div>
        <p className="text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} DataViz. Built for teams who share a dashboard, not a screenshot of one.
        </p>
        <a
          href="https://github.com"
          className="text-muted-foreground transition-colors hover:text-foreground"
          aria-label="GitHub"
        >
          <GitHubIcon className="size-5" />
        </a>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <NavBar />
      <main>
        <Hero />
        <Features />
        <Collaboration />
        <Technology />
        <Testimonials />
        <FAQ />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
