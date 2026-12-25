import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
    ArrowRight,
    Bot,
    ChartColumn,
    Check,
    ChevronDown,
    Clapperboard,
    Copy,
    Download,
    Filter,
    Gauge,
    HeartPulse,
    Link2,
    Loader2,
    MessageCircle,
    PiggyBank,
    Play,
    Plus,
    Receipt,
    Repeat,
    Search,
    TrendingDown,
    TrendingUp,
    Utensils,
    Wallet,
    X,
} from "lucide-react";

const DEMO_VIDEO_SRC = encodeURI("/promo.mp4");

export interface LandingPageProps {
    onOpenAuth?: (mode: "login" | "signup") => void;
    onGetStarted?: () => void;
}

const FEATURES = [
    {
        icon: Receipt,
        title: "Add your transactions",
        description:
            "Log income and spending in seconds, with categories, accounts, notes and a searchable history.",
    },
    {
        icon: Gauge,
        title: "Budgets that warn you",
        description:
            "Set a monthly limit per category and watch the progress bar turn red before you overspend.",
    },
    {
        icon: PiggyBank,
        title: "Savings goals",
        description:
            "Create savings pots for a trip, an emergency fund or a new laptop, and add money as you go.",
    },
    {
        icon: Repeat,
        title: "Bills & EMI",
        description:
            "Mark any transaction as monthly. Rent, subscriptions and loan EMIs add themselves on time.",
    },
    {
        icon: Bot,
        title: "AI savings assistant",
        description:
            "An AI bot studies your spending and suggests smarter ways to save more every month.",
    },
    {
        icon: ChartColumn,
        title: "Reports & export",
        description:
            "See six months of income vs spending, then export to CSV or print a clean PDF report.",
    },
];





const PLANS = [
    {
        name: "Free",
        price: "₹0",
        highlighted: false,
        cta: "Start free",
        perks: [
            "Unlimited transactions",
            "Budgets and categories",
            "Reports and CSV export",
        ],
    },
    {
        name: "Pro",
        price: "₹149",
        highlighted: true,
        cta: "Choose Pro",
        perks: [
            "Everything in Free",
            "Recurring bills and EMI",
            "Cloud sync (coming soon)",
        ],
    },
    {
        name: "Family",
        price: "₹299",
        highlighted: false,
        cta: "Choose Family",
        perks: [
            "Everything in Pro",
            "Up to 6 members",
            "Shared budgets (coming soon)",
        ],
    },
];

const FAQS = [
    {
        q: "Where is my data stored?",
        a: "Your transactions and account data are persisted through your connected database and account session.",
    },
    {
        q: "Which currencies are supported?",
        a: "INR, USD, EUR, GBP, JPY, AUD, CAD, AED and SGD, and you can switch any time in Settings.",
    },
    {
        q: "Can I import my old data?",
        a: "Yes. Import a CSV file on the Transactions page using the same columns as the export.",
    },
    {
        q: "How do recurring bills work?",
        a: 'Tick "Repeat every month" when adding a transaction. It then appears on the Bills & EMI page and adds itself each month.',
    },
    {
        q: "Is it free?",
        a: "The Free plan costs nothing and needs no credit card.",
    },
    {
        q: "Can I export my reports?",
        a: "Yes. You can export your transactions to CSV anytime or print a clean PDF report from the Reports page.",
    },
    {
        q: "Does it work on mobile devices?",
        a: "Yes. TrackMyMoney is fully responsive and works smoothly on phones, tablets, and desktops.",
    },
];

export const LandingPage: React.FC<LandingPageProps> = ({
    onOpenAuth,
    onGetStarted,
}) => {
    const navigate = useNavigate();
    const [infoModal, setInfoModal] = useState<"terms" | "privacy" | null>(
        null
    );
    const [openFaq, setOpenFaq] = useState<string | null>(null);
    const [isVideoOpen, setIsVideoOpen] = useState(false);
    const [counterProgress, setCounterProgress] = useState(0);

    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setCounterProgress(1);
            return;
        }

        let frame = 0;
        const startedAt = performance.now();
        const duration = 1500;
        const animate = (now: number) => {
            const progress = Math.min((now - startedAt) / duration, 1);
            setCounterProgress(1 - Math.pow(1 - progress, 3));
            if (progress < 1) frame = requestAnimationFrame(animate);
        };
        frame = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frame);
    }, []);

    // Sequential icon-jump flow across all 6 feature cards and the WhatsApp hub.
    const featureFlowRef = useRef<HTMLDivElement | null>(null);
    const flowTargetRefs = useRef<(HTMLElement | null)[]>([]);
    const [flowActive, setFlowActive] = useState(false);
    const [flowIndex, setFlowIndex] = useState(-1);

    const measureFlow = useCallback(() => {
        const container = featureFlowRef.current;
        if (!container) return;
    }, []);

    useEffect(() => {
        const node = featureFlowRef.current;
        if (!node) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    measureFlow();
                    setFlowActive(true);
                } else {
                    setFlowActive(false);
                    setFlowIndex(-1);
                }
            },
            { threshold: 0.15 }
        );
        observer.observe(node);
        window.addEventListener("resize", measureFlow);
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", measureFlow);
        };
    }, [measureFlow]);

    useEffect(() => {
        if (!flowActive) return;
        setFlowIndex(0);
        const timer = window.setInterval(() => {
            setFlowIndex((prev) => (prev + 1) % (FEATURES.length + 1));
        }, 1050);
        return () => window.clearInterval(timer);
    }, [flowActive]);

    // WhatsApp hub connect state.
    const [waBusy, setWaBusy] = useState(false);
    const [waCode, setWaCode] = useState("");
    const [waBusiness, setWaBusiness] = useState("");
    const [waLinked, setWaLinked] = useState(false);

    useEffect(() => {
        fetch(`${import.meta.env.VITE_API_URL ?? ""}/api/whatsapp/status`, {
            credentials: "include",
        })
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (data?.linked) setWaLinked(true);
            })
            .catch(() => {});
    }, []);

    const handleConnectWhatsApp = async () => {
        setWaBusy(true);
        try {
            const res = await fetch(
                `${import.meta.env.VITE_API_URL ?? ""}/api/whatsapp/link-code`,
                { method: "POST", credentials: "include" }
            );
            if (res.status === 401) {
                toast.info("Sign in to connect WhatsApp", {
                    description: "Log in first, then generate your link code.",
                });
                navigate("/login");
                return;
            }
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data?.message || "Could not create a link code.");
            }
            setWaCode(data.code || "");
            setWaBusiness(data.businessNumber || "");
            toast.success("Link code ready", {
                description: "Send it on WhatsApp to finish connecting.",
            });
        } catch (err) {
            toast.error("Could not connect WhatsApp", {
                description: err instanceof Error ? err.message : "Please try again.",
            });
        } finally {
            setWaBusy(false);
        }
    };

    const copyLinkMessage = () => {
        const text = `LINK ${waCode}`;
        navigator.clipboard?.writeText(text).then(
            () => toast.success("Copied", { description: text }),
            () => toast.info("Copy manually", { description: text })
        );
    };

    const formatCounter = (value: number) =>
        Math.round(value * counterProgress).toLocaleString("en-IN");

    const leftFaqs = FAQS.filter((_, idx) => idx % 2 === 0);
    const rightFaqs = FAQS.filter((_, idx) => idx % 2 === 1);

    const handleAuthAction = (mode: "login" | "signup") => {
        if (onOpenAuth) {
            onOpenAuth(mode);
            return;
        }
        if (mode === "signup" && onGetStarted) {
            onGetStarted();
            return;
        }
        navigate("/transactions");
    };

    const renderFaqColumn = (items: typeof FAQS) => (
        <div className="divide-y divide-[#dfd6be] border-t border-b border-[#dfd6be]">
            {items.map((item) => {
                const isOpen = openFaq === item.q;
                return (
                    <div key={item.q} className="py-5">
                        <button
                            type="button"
                            onClick={() => setOpenFaq(isOpen ? null : item.q)}
                            aria-expanded={isOpen}
                            className="flex w-full cursor-pointer items-center justify-between gap-4 text-left text-[17px] font-semibold text-[#1d1809] transition hover:text-[#9a6300]"
                        >
                            <span>{item.q}</span>
                            <span className="shrink-0 text-[#4d4630]">
                                {isOpen ? (
                                    <X className="h-4 w-4" />
                                ) : (
                                    <Plus className="h-4 w-4" />
                                )}
                            </span>
                        </button>
                        {isOpen && (
                            <p className="mt-3 pr-6 text-[15px] leading-relaxed text-[#70674f]">
                                {item.a}
                            </p>
                        )}
                    </div>
                );
            })}
        </div>
    );

    return (
        <div className="font-inter min-h-screen overflow-x-hidden bg-white text-[#1d1809] antialiased">
            {/* NAV */}
            <div className="mx-auto max-w-[1280px] px-4 sm:px-7">
                <nav className="flex items-center justify-between gap-4 py-5">
                    <a
                        href="#"
                        className="flex items-center gap-2.5 text-[17px] font-bold whitespace-nowrap text-[#1d1809]"
                    >
                        <span className="relative grid h-[44px] w-[44px] shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#e1a800] to-[#6f4700] text-white shadow-[0_6px_14px_rgba(154,99,0,0.22)]">
                            <Wallet className="h-[23px] w-[23px]" strokeWidth={2.2} />
                        </span>
                        <span className="hidden sm:inline">TrackMyMoney</span>
                    </a>

                    <div className="hidden items-center gap-[34px] text-[15px] text-[#4d4630] md:flex">
                        <a href="#features" className="transition hover:text-[#9a6300]">
                            Features
                        </a>
                        <a href="#how" className="transition hover:text-[#9a6300]">
                            How it works
                        </a>
                        <a href="#pricing" className="transition hover:text-[#9a6300]">
                            Pricing
                        </a>
                        <a href="#faq" className="transition hover:text-[#9a6300]">
                            FAQ
                        </a>
                    </div>

                    <div className="flex items-center gap-4 text-[15px] font-medium sm:gap-7">
                        <button
                            type="button"
                            onClick={() => handleAuthAction("login")}
                            className="cursor-pointer whitespace-nowrap text-[#1d1809] transition hover:text-[#9a6300]"
                        >
                            Sign in
                        </button>
                        <button
                            type="button"
                            onClick={() => handleAuthAction("signup")}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E6CF84] bg-white px-[24px] py-[12px] text-[15px] font-semibold whitespace-nowrap text-[#9a6300] shadow-[0_8px_20px_rgba(154,99,0,0.10)] transition hover:-translate-y-px hover:bg-[#FFF8E1]"
                        >
                            Get started free
                            <ArrowRight className="h-4 w-4" />
                        </button>
                    </div>
                </nav>
            </div>

            {/* HERO */}
            <section className="relative overflow-hidden pt-10 pb-[50px]">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-[140px] z-0 h-[520px] w-[520px] rounded-full"
                />

                <div className="relative z-10 mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-7 lg:grid-cols-[0.9fr_1.1fr]">
                    <div className="min-w-0">
                        <h1 className="text-[44px] leading-[1.06] font-extrabold tracking-[-0.03em] text-[#1d1809] sm:text-[56px]">
                            Know where your money goes. 
                             <span className="block">
                                Make it grow.
                            </span>
                        </h1>

                        <p className="mt-[22px] mb-7 max-w-[520px] text-[17px] leading-relaxed text-[#70674f]">
                           Track expenses, manage budgets, save smarter, and never miss a bill. Get instant reports and AI-powered insights through WhatsApp.
                    
                        </p>

                        <div className="mb-7 flex flex-col gap-3.5 sm:flex-row">
                            <button
                                type="button"
                                onClick={() => setIsVideoOpen(true)}
                                className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#9a6300] px-[28px] py-[14px] text-[16px] font-semibold whitespace-nowrap text-white shadow-[0_8px_20px_rgba(154,99,0,0.25)] transition hover:-translate-y-px hover:bg-[#6f4700]"
                            >
                                <Play className="h-4 w-4" />
                                Play the 1:00 video
                            </button>
                        </div>

                        <div className="flex flex-col gap-2 text-[13px] text-[#70674f] sm:flex-row sm:gap-[22px]">
                            <span className="inline-flex items-center gap-1.5">
                                <Check className="h-4 w-4 text-[#9a6300]" />
                                <span>Add transactions</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <Check className="h-4 w-4 text-[#9a6300]" />
                                <span>Set budgets</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <Check className="h-4 w-4 text-[#9a6300]" />
                                <span>Get reports</span>
                            </span> <span className="inline-flex items-center gap-1.5">
                                <Check className="h-4 w-4 text-[#9a6300]" />
                                <span>Track in whatsapp</span>
                            </span>
                        </div>
                    </div>

                    {/* Visual Transactions Preview */}
                    <div className="relative flex min-w-0 items-center justify-center py-4 lg:[perspective:1200px]">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -inset-4 rounded-full bg-[radial-gradient(circle,rgba(255,229,153,0.45)_0%,rgba(255,229,153,0)_70%)]"
                        />

                        <div className="relative w-full min-w-0 overflow-hidden rounded-2xl border border-[#ece3c6] bg-[#fdfbf6] shadow-[0_30px_70px_rgba(154,99,0,0.16)] transition-transform duration-500 ease-out lg:[transform:rotateY(-6deg)_rotateX(2deg)_rotateZ(1deg)] lg:hover:[transform:rotateY(-2deg)_rotateX(1deg)_rotateZ(0deg)]">
                            {/* Browser Chrome */}
                            <div className="flex items-center justify-between border-b border-[#ece3c6] bg-white px-3.5 py-2">
                                <div className="flex items-center gap-1.5">
                                    <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
                                    <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
                                    <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
                                </div>
                                <div className="hidden w-[46%] items-center justify-center rounded-md border border-[#ece3c6] bg-[#faf7ee] px-3 py-0.5 text-[9px] text-[#70674f] sm:flex">
                                    app.trackmymoney/transactions
                                </div>
                                <div className="w-10" />
                            </div>

                            {/* App Content */}
                            <div className="p-3.5 sm:p-4">
                                {/* Header Row */}
                                <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                        <h4 className="text-[14px] font-extrabold tracking-tight text-[#1d1809]">
                                            Transactions
                                        </h4>
                                        <p className="text-[9px] text-[#70674f]">
                                            Track income, expenses, and transfers between your accounts.
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <span className="inline-flex items-center gap-1 rounded-lg border border-[#e6dec6] bg-white px-2 py-1 text-[9px] font-medium text-[#1d1809]">
                                            <Download className="h-2.5 w-2.5 text-[#70674f]" />
                                            Export CSV
                                        </span>
                                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#8c5a00] px-2 py-1 text-[9px] font-semibold text-white shadow-sm">
                                            <Plus className="h-2.5 w-2.5" />
                                            Add Transaction
                                        </span>
                                    </div>
                                </div>

                                {/* Summary Cards */}
                                <div className="mb-3 grid grid-cols-3 gap-2">
                                    <div className="flex min-w-0 items-start justify-between rounded-xl border border-[#ece3c6] bg-white p-2">
                                        <div className="min-w-0">
                                            <div className="truncate text-[8px] text-[#70674f]">
                                                Total Income · Dec 2026
                                            </div>
                                            <div className="mt-0.5 text-[12px] font-extrabold tracking-tight text-[#1d1809] sm:text-[14px]">
                                                ₹ {formatCounter(214174)}
                                            </div>
                                            <div className="mt-0.5 text-[7px] text-[#a09782]">
                                                No data last month
                                            </div>
                                        </div>
                                        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-lg bg-[#e6f4ea] text-[#137333]">
                                            <TrendingUp className="h-2.5 w-2.5" />
                                        </span>
                                    </div>

                                    <div className="flex min-w-0 items-start justify-between rounded-xl border border-[#ece3c6] bg-white p-2">
                                        <div className="min-w-0">
                                            <div className="truncate text-[8px] text-[#70674f]">
                                                Total Expenses · Dec 2026
                                            </div>
                                            <div className="mt-0.5 text-[12px] font-extrabold tracking-tight text-[#1d1809] sm:text-[14px]">
                                                ₹ {formatCounter(81113)}
                                            </div>
                                            <div className="mt-0.5 text-[7px] text-[#a09782]">
                                                No data last month
                                            </div>
                                        </div>
                                        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-lg bg-[#fce8e6] text-[#c5221f]">
                                            <TrendingDown className="h-2.5 w-2.5" />
                                        </span>
                                    </div>

                                    <div className="flex min-w-0 items-start justify-between rounded-xl border border-[#ece3c6] bg-white p-2">
                                        <div className="min-w-0">
                                            <div className="truncate text-[8px] text-[#70674f]">
                                                Net Savings · Dec 2026
                                            </div>
                                            <div className="mt-0.5 text-[12px] font-extrabold tracking-tight text-[#1d1809] sm:text-[14px]">
                                                ₹ {formatCounter(133061)}
                                            </div>
                                            <div className="mt-0.5 text-[7px] text-[#a09782]">
                                                No data last month
                                            </div>
                                        </div>
                                        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-lg bg-[#fff1bd] text-[#9a6300]">
                                            <Wallet className="h-2.5 w-2.5" />
                                        </span>
                                    </div>
                                </div>

                                {/* Filter Toolbar */}
                                <div className="mb-2 flex min-w-0 items-center gap-1 overflow-hidden text-[7.5px]">
                                    <div className="flex shrink-0 items-center rounded-full border border-[#ece3c6] bg-white p-0.5">
                                        <span className="px-1.5 py-0.5 text-[#70674f]">
                                            All <b className="rounded bg-[#f3efe4] px-1 text-[7px]">21</b>
                                        </span>
                                        <span className="px-1.5 py-0.5 text-[#70674f]">
                                            Income <b className="rounded bg-[#f3efe4] px-1 text-[7px]">3</b>
                                        </span>
                                        <span className="rounded-full bg-[#fff1bd] px-1.5 py-0.5 font-semibold text-[#9a6300]">
                                            Expense <b className="rounded bg-[#f6e3a1] px-1 text-[7px]">18</b>
                                        </span>
                                        <span className="hidden px-1.5 py-0.5 text-[#70674f] xl:inline">
                                            Transfers <b className="rounded bg-[#f3efe4] px-1 text-[7px]">0</b>
                                        </span>
                                    </div>

                                    <div className="flex h-[22px] min-w-0 flex-1 items-center gap-1 overflow-hidden rounded-lg border border-[#ece3c6] bg-white px-1.5 text-[#a09782]">
                                        <Search className="h-2.5 w-2.5 shrink-0" />
                                        <span className="truncate leading-none">Search...</span>
                                    </div>

                                    <span className="hidden h-[22px] shrink-0 items-center gap-0.5 rounded-lg border border-[#ece3c6] bg-white px-1.5 text-[#4d4630] sm:inline-flex">
                                        Categories
                                        <ChevronDown className="h-2 w-2" />
                                    </span>
                                    <span className="inline-flex h-[22px] shrink-0 items-center gap-0.5 rounded-lg border border-[#ece3c6] bg-white px-1.5 text-[#4d4630]">
                                        <Filter className="h-2 w-2" />
                                        Filter
                                    </span>
                                </div>

                                {/* Transactions Table */}
                                <div className="w-full overflow-hidden rounded-xl border border-[#ece3c6] bg-white">
                                    <table className="w-full table-fixed text-left text-[8px]">
                                        <thead>
                                            <tr className="border-b border-[#ece3c6] bg-[#fcfaf4] text-[7px] font-semibold tracking-wider text-[#70674f] uppercase">
                                                <th className="w-[18%] px-1.5 py-1.5">Date ↓</th>
                                                <th className="w-[21%] px-1.5 py-1.5">Description</th>
                                                <th className="w-[20%] px-1.5 py-1.5">Category</th>
                                                <th className="w-[14%] px-1.5 py-1.5">Account</th>
                                                <th className="w-[14%] px-1.5 py-1.5">Amount</th>
                                                <th className="w-[13%] px-1.5 py-1.5">Type</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#f2ece0] text-[#1d1809]">
                                            {[
                                                {
                                                    date: "Dec 18, 2026",
                                                    time: "10:12 PM",
                                                    title: "Semester fees",
                                                    sub: "School / College",
                                                    cat: "Food & Dining",
                                                    icon: Utensils,
                                                    acc: "Cash",
                                                    amt: "₹ 2,500",
                                                },
                                                {
                                                    date: "Dec 18, 2026",
                                                    time: "10:11 PM",
                                                    title: "Personal",
                                                    sub: "Health Insur.",
                                                    cat: "Health",
                                                    icon: HeartPulse,
                                                    acc: "Bank",
                                                    amt: "₹ 50,000",
                                                },
                                                {
                                                    date: "Dec 18, 2026",
                                                    time: "09:53 PM",
                                                    title: "Home",
                                                    sub: "House Rent",
                                                    cat: "Food & Dining",
                                                    icon: Utensils,
                                                    acc: "Cash",
                                                    amt: "₹ 10,000",
                                                },
                                                {
                                                    date: "Dec 18, 2026",
                                                    time: "09:52 PM",
                                                    title: "Avengers",
                                                    sub: "Movies",
                                                    cat: "Entertainment",
                                                    icon: Clapperboard,
                                                    acc: "Cash",
                                                    amt: "₹ 400",
                                                },
                                            ].map((row) => {
                                                const CatIcon = row.icon;
                                                return (
                                                    <tr key={row.time}>
                                                        <td className="px-1.5 py-1.5">
                                                            <div className="truncate font-semibold">{row.date}</div>
                                                            <div className="text-[6.5px] text-[#8f866f]">
                                                                {row.time}
                                                            </div>
                                                        </td>
                                                        <td className="px-1.5 py-1.5">
                                                            <div className="truncate font-semibold">{row.title}</div>
                                                            <div className="truncate text-[6.5px] text-[#8f866f]">
                                                                {row.sub}
                                                            </div>
                                                        </td>
                                                        <td className="px-1.5 py-1.5">
                                                            <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-[#ece3c6] bg-[#faf7ef] px-1.5 py-0.5 text-[6.8px] font-medium text-[#4d4630]">
                                                                <CatIcon className="h-2 w-2 shrink-0 text-[#70674f]" />
                                                                <span className="truncate">{row.cat}</span>
                                                            </span>
                                                        </td>
                                                        <td className="truncate px-1.5 py-1.5 text-[#4d4630]">
                                                            {row.acc}
                                                        </td>
                                                        <td className="truncate px-1.5 py-1.5 font-bold text-[#c5221f]">
                                                            ↘ {row.amt}
                                                        </td>
                                                        <td className="px-1.5 py-1.5">
                                                            <span className="inline-block truncate rounded-full border border-[#ece3c6] bg-[#faf7ef] px-1.5 py-0.5 text-[6.8px] text-[#4d4630]">
                                                                Expense
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FEATURES */}
            <section id="features" className="py-[80px]">
                <div className="mx-auto max-w-[1180px] px-7 text-center">
                    <h2 className="mx-auto mb-5 max-w-4xl text-[42px] leading-[1.14] font-extrabold tracking-[-0.03em] text-[#1d1809] sm:text-[52px] lg:text-[54px]">
                        Everything you need to{" "}
                        <span className="tmm-master-circle">
                           
                            <span className="relative z-10">master your money</span>
                        </span>
                    </h2>
                   

                    <div ref={featureFlowRef} className="tmm-feature-flow relative mt-[38px]">
                        <div className="grid grid-cols-1 gap-5 text-left md:grid-cols-3">
                            {FEATURES.map((item, index) => {
                                const Icon = item.icon;
                                const active = flowActive && flowIndex === index;
                                return (
                                    <div
                                        key={item.title}
                                        className={`tmm-feature-card rounded-2xl border bg-white p-6 shadow-[0_10px_30px_rgba(154,99,0,0.08)] ${
                                            active
                                                ? "tmm-feature-card-active border-[#d4a017]"
                                                : "border-[#ece3c6]"
                                        }`}
                                    >
                                        <div
                                            ref={(el) => {
                                                flowTargetRefs.current[index] = el;
                                            }}
                                            className={`tmm-feature-icon mb-3.5 grid h-11 w-11 place-items-center rounded-xl transition-all duration-300 ${
                                                active
                                                    ? "-translate-y-2 scale-110 bg-[#f6d365] text-[#6f4700] shadow-[0_12px_22px_rgba(154,99,0,0.28)]"
                                                    : "bg-[#fff1bd] text-[#9a6300]"
                                            }`}
                                        >
                                            <Icon className="h-5 w-5" />
                                        </div>
                                        <h3 className="mb-1.5 text-[19px] font-bold text-[#1d1809]">
                                            {item.title}
                                        </h3>
                                        <p className="text-[16px] leading-relaxed text-[#70674f]">
                                            {item.description}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>


                        {/* Connector lines from every card into the WhatsApp hub */}
                        <div className="tmm-wa-connectors mt-6 flex justify-center" aria-hidden="true">
                            <svg viewBox="0 0 600 52" className="h-[52px] w-full max-w-[600px]">
                                <path
                                    d="M80,0 L80,24 L300,24 M220,0 L220,24 M380,0 L380,24 M520,0 L520,24 L300,24 M300,24 L300,52"
                                    fill="none"
                                    stroke="#c9d9cd"
                                    strokeWidth="2"
                                    strokeDasharray="5 6"
                                    strokeLinecap="round"
                                />
                                <circle cx="300" cy="24" r="4" fill="#25D366" />
                            </svg>
                        </div>

                        {/* Third row, centered WhatsApp hub connected to all 6 cards */}
                        <div className="flex justify-center">
                            <div
                                className="flex flex-col items-center gap-3"
                            >
                                <div className="flex flex-col items-center gap-3">
                                    <button
                                        type="button"
                                        ref={(el) => {
                                            flowTargetRefs.current[FEATURES.length] = el;
                                        }}
                                        aria-label={waLinked ? "Connect WhatsApp again" : "Connect WhatsApp"}
                                        title="WhatsApp"
                                        onClick={handleConnectWhatsApp}
                                        disabled={waBusy}
                                        className={`grid h-14 w-14 cursor-pointer place-items-center rounded-full bg-[#25D366] text-white shadow-[0_10px_24px_rgba(37,211,102,0.3)] transition hover:scale-105 hover:bg-[#1fbd5b] disabled:opacity-60 ${flowActive && flowIndex === FEATURES.length ? "ring-4 ring-[#25D366]/20" : ""}`}
                                    >
                                        {waBusy ? <Loader2 className="h-6 w-6 animate-spin" /> : <MessageCircle className="h-7 w-7" />}
                                    </button>
                                    {waCode && (
                                        <div className="flex items-center gap-2 rounded-full border border-[#cfe4d6] bg-white px-3 py-1.5 text-xs text-[#3d5346] shadow-sm">
                                            <span className="font-semibold">LINK {waCode}{waBusiness ? ` · ${waBusiness}` : ""}</span>
                                            <button type="button" onClick={copyLinkMessage} aria-label="Copy WhatsApp link code" className="grid h-7 w-7 cursor-pointer place-items-center rounded-full text-[#16834a] transition hover:bg-[#eef8f1]">
                                                <Copy className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    )}
                                    <div className="hidden">
                                        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                                            <h3 className="text-[20px] font-bold text-[#1d1809]">
                                                Ask WhatsApp anything
                                            </h3>
                                            {waLinked && (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-[#e2f7e9] px-2.5 py-0.5 text-[11px] font-semibold text-[#16834a]">
                                                    <Check className="h-3 w-3" /> Connected
                                                </span>
                                            )}
                                        </div>
                                        <p className="mt-1 text-[14px] leading-relaxed text-[#55685c]">
                                            Connect your number and get data from every card right
                                            in chat — no app switching needed.
                                        </p>

                                      
                                        {waCode ? (
                                            <div className="mt-4 rounded-xl border border-[#cfe4d6] bg-white p-3.5 text-left text-[12px] text-[#3d5346]">
                                                <p className="font-semibold text-[#1d1809]">
                                                    Send this message on WhatsApp
                                                    {waBusiness ? ` to ${waBusiness}` : ""}:
                                                </p>
                                                <div className="mt-2 flex items-center gap-2">
                                                    <code className="rounded-lg bg-[#f0f7f2] px-3 py-1.5 font-mono text-sm font-bold tracking-wider text-[#16834a]">
                                                        LINK {waCode}
                                                    </code>
                                                    <button
                                                        type="button"
                                                        onClick={copyLinkMessage}
                                                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#cfe4d6] px-2.5 py-1.5 font-semibold text-[#16834a] transition hover:bg-[#eef8f1]"
                                                    >
                                                        <Copy className="h-3.5 w-3.5" /> Copy
                                                    </button>
                                                </div>
                                                <p className="mt-2 text-[11px] text-[#6c7f72]">
                                                    Expires in 10 minutes. Try RECENT, BUDGET,
                                                    GOALS, BILLS, SAVE or REPORT once linked.
                                                </p>
                                            </div>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={handleConnectWhatsApp}
                                                disabled={waBusy}
                                                className="mt-5 inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#16834a] px-5 text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(22,131,74,0.22)] transition hover:bg-[#0f6a3a] disabled:opacity-60"
                                            >
                                                {waBusy ? (
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                ) : (
                                                    <Link2 className="h-4 w-4" />
                                                )}
                                                {waLinked ? "Generate a new link code" : "Connect WhatsApp"}
                                                <ArrowRight className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>


            {/* PRICING */}
            <section id="pricing" className="py-[70px]">
                <div className="mx-auto max-w-[1180px] px-7 text-center">
                    <h2 className="mb-4 text-[38px] leading-[1.15] font-extrabold tracking-[-0.02em] text-[#1d1809]">
                        Simple, transparent pricing.
                    </h2>
                    <p className="mx-auto max-w-[480px] text-[17px] text-[#70674f]">
                        Start free and upgrade only when you need more.
                    </p>

                    <div className="mt-[40px] grid grid-cols-1 gap-6 text-left md:grid-cols-3">
                        {PLANS.map((plan) => (
                            <div
                                key={plan.name}
                                className={`flex flex-col rounded-2xl border p-7 ${
                                    plan.highlighted
                                        ? "border-[#9a6300] bg-[#fffcf2] shadow-[0_18px_40px_rgba(154,99,0,0.14)]"
                                        : "border-[#ece3c6] bg-white shadow-[0_10px_30px_rgba(154,99,0,0.06)]"
                                }`}
                            >
                                <h3 className="text-[20px] font-bold text-[#1d1809]">
                                    {plan.name}
                                </h3>
                                <div className="mt-3 mb-5 flex items-baseline gap-1">
                                    <span className="text-[38px] font-extrabold tracking-tight text-[#1d1809]">
                                        {plan.price}
                                    </span>
                                    <span className="text-[15px] text-[#70674f]">/month</span>
                                </div>

                                <ul className="mb-7 flex-1 space-y-3 text-[15px] text-[#4d4630]">
                                    {plan.perks.map((perk) => (
                                        <li key={perk} className="flex items-center gap-2.5">
                                            <Check className="h-4 w-4 shrink-0 text-[#9a6300]" />
                                            <span>{perk}</span>
                                        </li>
                                    ))}
                                </ul>

                                <button
                                    type="button"
                                    onClick={() => handleAuthAction("signup")}
                                    className={`w-full cursor-pointer rounded-full px-5 py-3 text-[15px] font-semibold transition ${
                                        plan.highlighted
                                            ? "bg-[#9a6300] text-white hover:bg-[#6f4700]"
                                            : "border border-[#E6CF84] bg-white text-[#9a6300] hover:bg-[#FFF8E1]"
                                    }`}
                                >
                                    {plan.cta}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ */}
            <section id="faq" className="bg-[#fdfbf6] py-[70px]">
                <div className="mx-auto max-w-[1180px] px-7">
                    <div className="mb-10 text-center">
                        <h2 className="mb-3 text-[38px] leading-[1.15] font-extrabold tracking-[-0.02em] text-[#1d1809]">
                            Frequently asked questions
                        </h2>
                        <p className="text-[17px] text-[#70674f]">
                            Quick answers about TrackMyMoney.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                        {renderFaqColumn(leftFaqs)}
                        {renderFaqColumn(rightFaqs)}
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="border-t border-[#ece3c6] bg-white py-8">
                <div className="mx-auto mb-6 flex max-w-[1180px] flex-col items-center justify-between gap-4 px-7 sm:flex-row">
                    <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#9a6300] text-base font-bold text-white">₹</span>
                        <div>
                            <p className="text-sm font-bold tracking-tight text-[#1d1809]">TrackMyMoney</p>
                            <p className="text-[11px] text-[#847a60]">A clearer picture of your money.</p>
                        </div>
                    </div>
                    <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-5 text-[12px] font-medium text-[#70674f]">
                        <a href="#features" className="transition hover:text-[#9a6300]">Features</a>
                        <a href="#pricing" className="transition hover:text-[#9a6300]">Pricing</a>
                        <a href="#faq" className="transition hover:text-[#9a6300]">FAQ</a>
                    </nav>
                </div>
                <div className="mx-auto flex max-w-[1180px] flex-col items-center justify-between gap-4 px-7 text-[14px] text-[#70674f] sm:flex-row">
                    <span>© {new Date().getFullYear()} TrackMyMoney</span>
                    <div className="flex items-center gap-6">
                        <button
                            type="button"
                            onClick={() => setInfoModal("terms")}
                            className="cursor-pointer transition hover:text-[#9a6300]"
                        >
                            Terms
                        </button>
                        <button
                            type="button"
                            onClick={() => setInfoModal("privacy")}
                            className="cursor-pointer transition hover:text-[#9a6300]"
                        >
                            Privacy
                        </button>
                    </div>
                </div>
            </footer>

            {/* TERMS / PRIVACY MODAL */}
            {infoModal && (
                <div
                    onClick={() => setInfoModal(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative w-full max-w-lg rounded-2xl border border-[#ece3c6] bg-white p-6 shadow-2xl"
                    >
                        <button
                            type="button"
                            onClick={() => setInfoModal(null)}
                            aria-label="Close modal"
                            className="absolute top-4 right-4 grid h-8 w-8 cursor-pointer place-items-center rounded-full text-[#70674f] transition hover:bg-[#faf7ef] hover:text-[#1d1809]"
                        >
                            <X className="h-4 w-4" />
                        </button>
                        <h3 className="mb-3 text-[20px] font-bold text-[#1d1809]">
                            {infoModal === "terms" ? "Terms of Service" : "Privacy Policy"}
                        </h3>
                        <p className="text-[15px] leading-relaxed text-[#70674f]">
                            {infoModal === "terms"
                                ? "Use TrackMyMoney responsibly to track your personal income, expenses, budgets, and goals."
                                : "Your financial data is stored solely for your account session and connected database. We do not sell your data."}
                        </p>
                    </div>
                </div>
            )}

            {/* VIDEO DEMO MODAL */}
            {isVideoOpen && (
                <div
                    onClick={() => setIsVideoOpen(false)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-[#ece3c6] bg-black shadow-2xl"
                    >
                        <button
                            type="button"
                            onClick={() => setIsVideoOpen(false)}
                            aria-label="Close video demo"
                            className="absolute top-3 right-3 z-10 grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-black/60 text-white transition hover:bg-black/90"
                        >
                            <X className="h-5 w-5" />
                        </button>

                        <video
                            src={DEMO_VIDEO_SRC}
                            controls
                            autoPlay
                            playsInline
                            className="aspect-video w-full"
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default LandingPage;
