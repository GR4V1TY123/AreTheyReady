import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button } from "@/components/ui/button";
import {
    ArrowRight,
    BriefcaseBusiness,
    CheckCircle2,
    Layers3,
    Users,
    BarChart3,
    FileText,
    Clock,
    ChevronRight,
} from "lucide-react";

const features = [
    {
        title: "Structured Batch Management",
        text: "Create role-based batches and keep every candidate workflow visible from upload to final decision.",
        icon: BarChart3,
    },
    {
        title: "Resume-First Review",
        text: "Always review the source resume alongside score and notes so decisions remain grounded and explainable.",
        icon: FileText,
    },
    {
        title: "Team-Friendly Decisions",
        text: "Use clear status, score, and notes to make handovers between recruiters and interviewers frictionless.",
        icon: Users,
    },
];

const stats = [
    { value: "3×", label: "Faster screening" },
    { value: "100%", label: "Resume traceability" },
    { value: "0", label: "Missed candidates" },
];

const steps = [
    {
        number: "01",
        title: "Create a Batch",
        text: "Organise candidates by role. Upload resumes in bulk and let your team get to work immediately.",
        img: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=800&q=80",
        alt: "Creating a hiring batch",
    },
    {
        number: "02",
        title: "Review & Score",
        text: "Every candidate card keeps the resume front and centre. Add scores, notes, and status in one place.",
        img: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80",
        alt: "Resume review workflow",
    },
    {
        number: "03",
        title: "Decide With Confidence",
        text: "Shared visibility across your team means aligned decisions, faster offers, and no dropped threads.",
        img: "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&q=80",
        alt: "Team hiring decision",
    },
];

const placeholderCards = [
    { title: "Workspace Overview", url: "https://placehold.co/1200x680/E4DFEC/493960?text=Workspace+Overview+Placeholder" },
    { title: "Batch Board", url: "https://placehold.co/1200x680/E7E4E7/4B3A5F?text=Batch+Board+Placeholder" },
    { title: "Candidate Profile", url: "https://placehold.co/1200x680/F3F1F3/302640?text=Candidate+Profile+Placeholder" },
];

export default function HomePage() {
    const { user } = useAuth();
    const navigate = useNavigate();

    return (
        <div className="app-shell text-foreground">
            {/* ── Header ── */}
            <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur-sm">
                <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3">
                        <div className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
                            <Layers3 className="size-5" />
                        </div>
                        <div>
                            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">AreTheyReady</p>
                            <p className="text-xs text-foreground/60">Hiring Intelligence Platform</p>
                        </div>
                    </div>
                    <nav className="hidden items-center gap-6 md:flex">
                        <a href="#how-it-works" className="text-sm text-muted-foreground transition-colors hover:text-foreground">How it works</a>
                        <a href="#features" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Features</a>
                        <a href="#product" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Product</a>
                    </nav>
                    <div className="flex items-center gap-2">
                        {user ? (
                            <Button onClick={() => navigate("/dashboard")}>Open Dashboard</Button>
                        ) : (
                            <>
                                <Button asChild variant="ghost" className="text-sm">
                                    <Link to="/login">Sign in</Link>
                                </Button>
                                <Button asChild>
                                    <Link to="/signup">Get started free</Link>
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </header>

            <main className="mx-auto w-full max-w-8xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">

                {/* ── Hero ── */}
                <section className="surface-card rounded-3xl border border-border/70 overflow-hidden">
                    <div className="grid lg:grid-cols-[2fr_3fr] lg:items-stretch">
                        {/* Left: Copy */}
                        <div className="flex flex-col justify-center p-8 sm:p-12 lg:py-16">
                            <h1 className="mt-5 text-balance text-4xl font-bold leading-[1.15] tracking-tight sm:text-5xl lg:text-[3.2rem]">
                                Screen faster.<br />
                                Decide cleaner.<br />
                                <span className="text-primary">Hire with confidence.</span>
                            </h1>
                            <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">
                                Keep candidates, resumes, scores, and interviewer notes in one predictable workspace. Built for teams that care about clarity over clutter.
                            </p>

                            {/* Stats row */}
                            <div className="mt-8 flex flex-wrap gap-6 border-t border-border/60 pt-7">
                                {stats.map((s) => (
                                    <div key={s.label}>
                                        <p className="text-2xl font-bold text-foreground">{s.value}</p>
                                        <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-8 flex flex-wrap gap-3">
                                <Button size="lg" onClick={() => navigate(user ? "/dashboard" : "/signup")}>
                                    {user ? "Go To Workspace" : "Start for free"}
                                    <ArrowRight className="size-4" />
                                </Button>
                                {!user && (
                                    <Button size="lg" variant="outline" asChild>
                                        <Link to="/login">Sign in</Link>
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Right: Spline embed */}
                        <div className="relative min-h-[360px] overflow-hidden border-l border-border/70 bg-secondary/10 lg:min-h-0">
                            <iframe
                                src="https://my.spline.design/interactivepapercopycopy-hVo7IB0MsuAQtOnjKEIjDg6g-rsL/"
                                frameBorder="0"
                                title="Interactive hero"
                                style={{
                                    position: "absolute",
                                    top: "-55%",
                                    left: "-10%",
                                    width: "140%",
                                    height: "200%",
                                    border: "none",
                                }}
                            />
                        </div>
                    </div>
                </section>

                {/* ── Value props ── */}
                <section className="grid gap-4 sm:grid-cols-3">
                    <article className="surface-card rounded-2xl border border-border/70 p-5">
                        <div className="mb-3 inline-flex rounded-lg bg-secondary p-2 text-primary">
                            <BriefcaseBusiness className="size-4" />
                        </div>
                        <h2 className="font-semibold">Built For Recruiters</h2>
                        <p className="mt-1.5 text-sm leading-6 text-muted-foreground">Fast candidate triage, structured notes, and cleaner handoff to interview panels.</p>
                    </article>
                    <article className="surface-card rounded-2xl border border-border/70 p-5">
                        <div className="mb-3 inline-flex rounded-lg bg-secondary p-2 text-primary">
                            <Clock className="size-4" />
                        </div>
                        <h2 className="font-semibold">Save Hours Per Role</h2>
                        <p className="mt-1.5 text-sm leading-6 text-muted-foreground">No more scattered spreadsheets. Every action is logged so nothing falls through the cracks.</p>
                    </article>
                    <article className="surface-card rounded-2xl border border-border/70 p-5">
                        <div className="mb-3 inline-flex rounded-lg bg-secondary p-2 text-primary">
                            <CheckCircle2 className="size-4" />
                        </div>
                        <h2 className="font-semibold">Decision Confidence</h2>
                        <p className="mt-1.5 text-sm leading-6 text-muted-foreground">Every score and status update stays attached to resume context and reviewer notes.</p>
                    </article>
                </section>

                {/* ── How it works ── */}
                <section id="how-it-works" className="surface-card rounded-3xl border border-border/70 p-8 sm:p-12">
                    <div className="mb-10">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">How it works</p>
                        <h2 className="mt-2 text-3xl font-bold tracking-tight">From first resume to final offer</h2>
                        <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Three clear steps. No onboarding headaches. Your team is running in minutes.</p>
                    </div>

                    <div className="space-y-12">
                        {steps.map((step, i) => (
                            <div
                                key={step.number}
                                className={`grid gap-8 lg:grid-cols-2 lg:items-center ${i % 2 === 1 ? "lg:[&>*:first-child]:order-2" : ""}`}
                            >
                                <div>
                                    <span className="text-5xl font-black text-border">{step.number}</span>
                                    <h3 className="mt-2 text-xl font-bold">{step.title}</h3>
                                    <p className="mt-2 text-sm leading-7 text-muted-foreground">{step.text}</p>
                                    <button
                                        onClick={() => navigate(user ? "/dashboard" : "/signup")}
                                        className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                                    >
                                        See it in action <ChevronRight className="size-3.5" />
                                    </button>
                                </div>
                                <div className="overflow-hidden rounded-2xl border border-border/70">
                                    <img
                                        src={step.img}
                                        alt={step.alt}
                                        className="h-56 w-full object-cover"
                                        loading="lazy"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ── Features ── */}
                <section id="features" className="grid gap-4 md:grid-cols-3">
                    {features.map((feature) => (
                        <article key={feature.title} className="surface-card rounded-2xl border border-border/70 p-6">
                            <div className="mb-3 inline-flex rounded-lg bg-secondary p-2 text-primary">
                                <feature.icon className="size-4" />
                            </div>
                            <h3 className="font-semibold">{feature.title}</h3>
                            <p className="mt-2 text-sm leading-6 text-muted-foreground">{feature.text}</p>
                        </article>
                    ))}
                </section>

                {/* ── Product screenshots ──
                <section id="product" className="surface-card rounded-3xl border border-border/70 p-8 sm:p-12">
                    <div className="mb-8">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Product</p>
                        <h2 className="mt-2 text-3xl font-bold tracking-tight">Everything in one workspace</h2>
                        <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
                            Replace these placeholders with real product screenshots once final designs are approved.
                        </p>
                    </div>
                    <div className="space-y-4">
                        {placeholderCards.map((item) => (
                            <article key={item.title} className="overflow-hidden rounded-2xl border border-border/70">
                                <img src={item.url} alt={item.title} className="h-auto w-full" loading="lazy" />
                                <div className="border-t border-border/70 bg-secondary/20 p-4">
                                    <h3 className="text-sm font-semibold">{item.title}</h3>
                                    <p className="mt-0.5 text-xs text-muted-foreground">Placeholder — swap with final UI screenshot.</p>
                                </div>
                            </article>
                        ))}
                    </div>
                </section> */}

                {/* ── CTA Banner ── */}
                <section className="surface-card rounded-3xl border border-border/70 p-10 sm:p-14 text-center">
                    <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Ready to hire smarter?</h2>
                    <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted-foreground">
                        Join teams that have replaced messy spreadsheets with a structured, decision-ready hiring workflow.
                    </p>
                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <Button size="lg" onClick={() => navigate(user ? "/dashboard" : "/signup")}>
                            {user ? "Go to Dashboard" : "Create free account"}
                            <ArrowRight className="size-4" />
                        </Button>
                        {!user && (
                            <Button size="lg" variant="outline" asChild>
                                <Link to="/login">Sign in</Link>
                            </Button>
                        )}
                    </div>
                </section>
            </main>

            {/* ── Footer ── */}
            <footer className="border-t border-border/70 mt-6">
                <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 sm:flex-row sm:px-6 lg:px-8">
                    <div className="flex items-center gap-2">
                        <div className="grid size-6 place-items-center rounded-md bg-primary text-primary-foreground">
                            <Layers3 className="size-3.5" />
                        </div>
                        <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">AreTheyReady</span>
                    </div>
                    <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} AreTheyReady. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}