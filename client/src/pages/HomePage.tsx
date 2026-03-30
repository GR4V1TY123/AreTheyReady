import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button } from "@/components/ui/button";
import {
    ArrowRight,
    BriefcaseBusiness,
    CheckCircle2,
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

export default function HomePage() {
    const { user } = useAuth();
    const navigate = useNavigate();

    return (
        <div className="app-shell text-foreground">

            <main className="w-full">

                {/* ── Hero ── */}
                <section className="relative overflow-hidden border-b border-border/70 bg-background">
                    {/* Fixed-height container so Spline fills it */}
                    <div className="relative mx-auto flex w-full max-w-7xl" style={{ minHeight: "600px" }}>

                        {/* Left copy panel — sits above the Spline on all screens */}
                        <div className="relative z-10 flex w-full flex-col justify-center bg-background px-6 py-16 sm:px-10 lg:w-[46%] lg:bg-transparent lg:py-20">

                            <h1 className="text-[2.6rem] font-extrabold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-[3.2rem]">
                                Screen faster.<br />
                                Decide cleaner.<br />
                                <span className="text-primary">Hire with confidence.</span>
                            </h1>

                            <p className="mt-5 max-w-sm text-base leading-7 text-muted-foreground">
                                Keep candidates, resumes, scores, and interviewer notes in one predictable workspace. Built for teams that care about clarity over clutter.
                            </p>

                            <div className="mt-8 flex flex-wrap gap-3">
                                <Button size="lg" className="font-semibold" onClick={() => navigate(user ? "/dashboard" : "/signup")}>
                                    {user ? "Go To Workspace" : "Start for free"}
                                    <ArrowRight className="size-4" />
                                </Button>
                                {!user && (
                                    <Button size="lg" variant="outline" asChild className="font-medium">
                                        <Link to="/login">Sign in</Link>
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Right: Spline embed — absolutely positioned to fill right side */}
                        <div className="absolute inset-y-0 right-0 hidden w-[57%] overflow-hidden border-l border-border/40 bg-secondary/5 lg:block">
                            <iframe
                                src="https://my.spline.design/interactivepapercopycopy-hVo7IB0MsuAQtOnjKEIjDg6g-rsL/"
                                frameBorder="0"
                                title="Interactive hero"
                                style={{
                                    position: "absolute",
                                    top: "-50%",
                                    left: "-8%",
                                    width: "135%",
                                    height: "200%",
                                    border: "none",
                                }}
                            />
                        </div>
                    </div>
                </section>

                {/* ── Value props ── */}
                <section className="border-b border-border/70 bg-secondary/20">
                    <div className="mx-auto grid w-full max-w-7xl sm:grid-cols-3 sm:divide-x sm:divide-border/60">
                        {[
                            { icon: BriefcaseBusiness, title: "Built For Recruiters", text: "Fast candidate triage, structured notes, and cleaner handoff to interview panels." },
                            { icon: Clock, title: "Save Hours Per Role", text: "No more scattered spreadsheets. Every action is logged so nothing falls through the cracks." },
                            { icon: CheckCircle2, title: "Decision Confidence", text: "Every score and status update stays attached to resume context and reviewer notes." },
                        ].map((item) => (
                            <article key={item.title} className="flex flex-col gap-3 px-8 py-8">
                                <div className="inline-flex w-fit rounded-lg bg-primary p-2.5 text-primary-foreground soft-glow">
                                    <item.icon className="size-4" />
                                </div>
                                <h2 className="text-sm font-semibold">{item.title}</h2>
                                <p className="text-sm leading-6 text-muted-foreground">{item.text}</p>
                            </article>
                        ))}
                    </div>
                </section>

                {/* ── How it works ── */}
                <section id="how-it-works" className="border-b border-border/70 bg-background">
                    <div className="mx-auto w-full max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
                        <div className="mb-12">
                            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">How it works</p>
                            <h2 className="text-3xl font-bold tracking-tight">From first resume to final offer</h2>
                            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Three clear steps. No onboarding headaches. Your team is running in minutes.</p>
                        </div>

                        <div className="flex flex-col gap-6">
                            {steps.map((step, i) => (
                                <div
                                    key={step.number}
                                    className={`flex border-t-2 py-8 border-collapse flex-col gap-8 lg:flex-row lg:items-center ${i % 2 === 1 ? "lg:flex-row-reverse" : ""}`}
                                >
                                    <div className="flex flex-col justify-center lg:w-1/2">
                                        <span className="text-5xl font-black text-primary/20">{step.number}</span>
                                        <h3 className="mt-2 text-xl font-bold tracking-tight">{step.title}</h3>
                                        <p className="mt-2 text-sm leading-7 text-muted-foreground">{step.text}</p>
                                        <button
                                            onClick={() => navigate(user ? "/dashboard" : "/signup")}
                                            className="mt-4 inline-flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline"
                                        >
                                            See it in action <ChevronRight className="size-3.5" />
                                        </button>
                                    </div>
                                    <div className="overflow-hidden rounded-xl border border-border/70 shadow-sm lg:w-1/2">
                                        <img
                                            src={step.img}
                                            alt={step.alt}
                                            className="h-60 w-full object-cover"
                                            loading="lazy"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ── Features ── */}
                <section id="features" className="border-b border-border/70 bg-secondary/10">
                    <div className="mx-auto grid w-full max-w-7xl gap-4 px-6 py-16 sm:grid-cols-3 lg:px-10 lg:py-20">
                        {features.map((feature) => (
                            <article key={feature.title} className="surface-card flex flex-col gap-3 rounded-xl border border-border/70 p-6">
                                <div className="inline-flex w-fit rounded-lg bg-primary p-2.5 text-primary-foreground">
                                    <feature.icon className="size-4" />
                                </div>
                                <h3 className="font-semibold">{feature.title}</h3>
                                <p className="text-sm leading-6 text-muted-foreground">{feature.text}</p>
                            </article>
                        ))}
                    </div>
                </section>

                {/* ── CTA Banner ── */}
                <section className="border-b border-border/80 bg-primary">
                    <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-6 px-6 py-14 text-center text-primary-foreground lg:px-10 lg:py-16">
                        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Ready to hire smarter?</h2>
                        <p className="max-w-md text-sm leading-7 text-primary-foreground/80">
                            Join teams that have replaced messy spreadsheets with a structured, decision-ready hiring workflow.
                        </p>
                        <div className="flex flex-wrap justify-center gap-3">
                            <Button
                                size="lg"
                                className="bg-accent font-semibold text-accent-foreground hover:bg-accent/90"
                                onClick={() => navigate(user ? "/dashboard" : "/signup")}
                            >
                                {user ? "Go to Dashboard" : "Create free account"}
                                <ArrowRight className="size-4" />
                            </Button>
                            {!user && (
                                <Button
                                    size="lg"
                                    variant="outline"
                                    className="border-primary-foreground/40 bg-transparent font-medium text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                                    asChild
                                >
                                    <Link to="/login">Sign in</Link>
                                </Button>
                            )}
                        </div>
                    </div>
                </section>
            </main>

            {/* ── Footer ── */}
            <footer className="border-t border-border/70">
                <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 px-6 py-6 sm:flex-row lg:px-10">
                    <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">AreTheyReady</span>
                    <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} AreTheyReady. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}