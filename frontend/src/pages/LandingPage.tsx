import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeftRight,
    ArrowRight,
    ChartColumn,
    Check,
    CircleUserRound,
    Coins,
    Gauge,
    LayoutDashboard,
    PiggyBank,
    Play,
    Receipt,
    Repeat,
    Search,
    Settings,
    X,
} from "lucide-react";

export interface LandingPageProps {
    onOpenAuth?: (mode: "login" | "signup") => void;
    onGetStarted?: () => void;
}

const FEATURES = [
    {
        icon: Receipt,
        title: "Expense tracking",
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
        icon: ChartColumn,
        title: "Reports & export",
        description:
            "See six months of income vs spending, then export to CSV or print a clean PDF report.",
    },
    {
        icon: Coins,
        title: "Any currency",
        description:
            "Switch between INR, USD, EUR, GBP, JPY and more. Light and dark themes included.",
    },
];

const STEPS = [
    {
        step: "1",
        title: "Create your account",
        description: "Sign up in under a minute, or jump straight in to start tracking.",
    },
    {
        step: "2",
        title: "Add your transactions",
        description: "Type them in, or import a CSV file you already have.",
    },
    {
        step: "3",
        title: "See where you stand",
        description:
            "Your overview, budgets and reports update instantly with a health score and tips.",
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
];

export const LandingPage: React.FC<LandingPageProps> = ({
    onOpenAuth,
    onGetStarted,
}) => {
    const navigate = useNavigate();
    const [infoModal, setInfoModal] = useState<"terms" | "privacy" | null>(
        null
    );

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

    return (
        <div className="font-inter min-h-screen overflow-x-hidden bg-white text-[#1d1809] antialiased">
            {/* NAV */}
            <div className="mx-auto max-w-[1180px] px-4 sm:px-7">
                <nav className="flex items-center justify-between gap-4 py-5">
                    <a
                        href="#"
                        className="flex items-center gap-2.5 text-[15px] font-bold whitespace-nowrap text-[#1d1809]"
                    >
                        <span className="grid h-[30px] w-[30px] place-items-center rounded-[9px] bg-gradient-to-br from-[#e1a800] to-[#6f4700] text-[15px] font-bold text-white">
                            $
                        </span>
                        <span className="hidden sm:inline">TrackMyMoney</span>
                    </a>

                    <div className="hidden items-center gap-[34px] text-[13px] text-[#4d4630] md:flex">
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

                    <div className="flex items-center gap-4 text-[13px] font-medium sm:gap-7">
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
                            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#9a6300] px-[22px] py-[11px] text-[13px] font-semibold whitespace-nowrap text-white shadow-[0_8px_20px_rgba(154,99,0,0.25)] transition hover:-translate-y-px hover:bg-[#6f4700]"
                        >
                            Get started free
                            <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                    </div>
                </nav>
            </div>

            {/* HERO */}
            <section className="relative overflow-hidden pt-10 pb-[50px]">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-[140px] z-0 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,#ffe599_0%,rgba(255,229,153,0)_70%)]"
                />

                <div className="relative z-10 mx-auto grid max-w-[1180px] grid-cols-1 items-center gap-10 px-7 lg:grid-cols-[1fr_1.15fr]">
                    <div>
                        <span className="mb-[22px] inline-block rounded-full border border-[#f3e3a6] bg-[#fff1bd] px-3 py-1.5 text-[11px] font-medium text-[#9a6300]">
                            Smart money tracking
                        </span>

                        <h1 className="text-[40px] leading-[1.05] font-extrabold tracking-[-0.03em] text-[#1d1809] sm:text-[52px]">
                            Know where your money goes.
                            <span className="block text-[#9a6300]">
                                Make it grow.
                            </span>
                        </h1>

                        <p className="mt-[22px] mb-7 max-w-[380px] text-[15px] leading-relaxed text-[#70674f]">
                            TrackMyMoney helps you record expenses, set budgets, reach
                            savings goals and never miss a bill, in any currency and on
                            any device.
                        </p>

                        <div className="mb-7 flex flex-col gap-3.5 sm:flex-row">
                            <button
                                type="button"
                                onClick={() => handleAuthAction("signup")}
                                className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#9a6300] px-[26px] py-[13px] text-[14px] font-semibold whitespace-nowrap text-white shadow-[0_8px_20px_rgba(154,99,0,0.25)] transition hover:-translate-y-px hover:bg-[#6f4700]"
                            >
                                Start tracking free
                                <ArrowRight className="h-4 w-4" />
                            </button>
                            <a
                                href="#how"
                                className="inline-flex items-center justify-center gap-2.5 rounded-full border border-[#e6cf84] bg-white px-[26px] py-[13px] text-[14px] font-semibold whitespace-nowrap text-[#9a6300] transition hover:bg-[#fff1bd]"
                            >
                                <Play className="h-3.5 w-3.5" />
                                <span>See how it works</span>
                            </a>
                        </div>

                        <div className="flex flex-col gap-2 text-[11px] text-[#70674f] sm:flex-row sm:gap-[22px]">
                            <span className="inline-flex items-center gap-1.5">
                                <Check className="h-3.5 w-3.5 text-[#9a6300]" />
                                <span>Free to start</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <Check className="h-3.5 w-3.5 text-[#9a6300]" />
                                <span>Works in any currency</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <Check className="h-3.5 w-3.5 text-[#9a6300]" />
                                <span>Real-time transaction sync</span>
                            </span>
                        </div>
                    </div>

                    {/* Visual Dashboard Preview */}
                    <div className="relative">
                        <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[#ece3c6] bg-white text-[9px] shadow-[0_25px_60px_rgba(154,99,0,0.15)] sm:grid-cols-[120px_1fr]">
                            <aside className="hidden border-r border-[#ece3c6] px-2.5 py-3.5 sm:block">
                                <div className="mb-3.5 flex items-center gap-1.5 text-[8px] font-bold text-[#1d1809]">
                                    <span className="grid h-3.5 w-3.5 place-items-center rounded-[4px] bg-gradient-to-br from-[#e1a800] to-[#6f4700] text-[8px] text-white">
                                        $
                                    </span>
                                    <span>TrackMyMoney</span>
                                </div>
                                <ul className="space-y-0.5 text-[#5f573f]">
                                    <li className="flex items-center gap-1 rounded-[6px] bg-[#fff1bd] px-2 py-1.5 font-semibold text-[#9a6300]">
                                        <LayoutDashboard className="h-2.5 w-2.5" />
                                        <span>Overview</span>
                                    </li>
                                    <li className="flex items-center gap-1 rounded-[6px] px-2 py-1.5">
                                        <ArrowLeftRight className="h-2.5 w-2.5" />
                                        <span>Transactions</span>
                                    </li>
                                    <li className="flex items-center gap-1 rounded-[6px] px-2 py-1.5">
                                        <Gauge className="h-2.5 w-2.5" />
                                        <span>Budgets</span>
                                    </li>
                                    <li className="flex items-center gap-1 rounded-[6px] px-2 py-1.5">
                                        <ChartColumn className="h-2.5 w-2.5" />
                                        <span>Reports</span>
                                    </li>
                                    <li className="flex items-center gap-1 rounded-[6px] px-2 py-1.5">
                                        <PiggyBank className="h-2.5 w-2.5" />
                                        <span>Savings</span>
                                    </li>
                                    <li className="flex items-center gap-1 rounded-[6px] px-2 py-1.5">
                                        <Receipt className="h-2.5 w-2.5" />
                                        <span>Bills &amp; EMI</span>
                                    </li>
                                    <li className="flex items-center gap-1 rounded-[6px] px-2 py-1.5">
                                        <Settings className="h-2.5 w-2.5" />
                                        <span>Settings</span>
                                    </li>
                                </ul>
                            </aside>

                            <div className="p-3.5">
                                <div className="mb-3 flex items-center justify-between">
                                    <div className="flex w-[60%] items-center gap-1.5 rounded-[6px] bg-[#fcf8e8] px-3 py-1.5 text-[#a89ea8]">
                                        <Search className="h-2.5 w-2.5" />
                                        <span>Search transactions...</span>
                                    </div>
                                    <CircleUserRound className="h-3.5 w-3.5 text-[#70674f]" />
                                </div>

                                <h4 className="text-[12px] font-bold text-[#1d1809]">
                                    Track your money cleanly
                                </h4>
                                <div className="mb-2.5 text-[#70674f]">
                                    Income, expenses, categories and savings in one view
                                </div>

                                <div className="mb-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                                    <div className="min-h-[62px] rounded-[8px] border border-[#ece3c6] p-2">
                                        <small className="text-[#70674f]">
                                            Total balance
                                        </small>
                                        <b className="my-1 block text-[12px] text-[#1d1809]">
                                            ₹ 42,500
                                        </b>
                                        <div className="h-[22px] rounded-br-[40%] border-b-2 border-[#9a6300] bg-gradient-to-b from-[rgba(154,99,0,0.15)] to-transparent" />
                                    </div>
                                    <div className="min-h-[62px] rounded-[8px] border border-[#ece3c6] p-2">
                                        <small className="text-[#70674f]">
                                            Spent this month
                                        </small>
                                        <b className="my-1 block text-[12px] text-[#1d1809]">
                                            ₹ 28,450
                                        </b>
                                        <small className="text-[#70674f]">
                                            71% of budget
                                        </small>
                                    </div>
                                    <div className="min-h-[62px] rounded-[8px] border border-[#ece3c6] p-2">
                                        <small className="text-[#70674f]">
                                            Savings rate
                                        </small>
                                        <b className="my-1 block text-[12px] text-[#1d1809]">
                                            36%
                                        </b>
                                        <small className="text-[#70674f]">
                                            Above goal
                                        </small>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1.2fr_1fr]">
                                    <div className="space-y-2">
                                        <div className="rounded-[8px] border border-[#ece3c6] p-2">
                                            <small className="text-[#70674f]">
                                                Food &amp; Dining
                                            </small>
                                            <div className="my-1.5 h-[5px] overflow-hidden rounded-full bg-[#f5ebc2]">
                                                <i className="block h-full w-[72%] rounded-full bg-[#9a6300]" />
                                            </div>
                                            <small className="text-[#70674f]">
                                                ₹ 9,100 of ₹ 12,000
                                            </small>
                                        </div>
                                        <div className="rounded-[8px] border border-[#ece3c6] p-2">
                                            <small className="text-[#70674f]">
                                                Upcoming bill
                                            </small>
                                            <b className="my-0.5 block text-[12px] text-[#1d1809]">
                                                ₹ 2,450
                                            </b>
                                            <small className="text-[#70674f]">
                                                Electricity · due in 2 days
                                            </small>
                                        </div>
                                    </div>

                                    <div className="rounded-[8px] border border-[#ece3c6] p-2">
                                        <small className="mb-1 block text-[#70674f]">
                                            Recent
                                        </small>
                                        <div className="space-y-1 text-[#70674f]">
                                            <div>Zomato − ₹ 320</div>
                                            <div>Salary + ₹ 45,000</div>
                                            <div>Netflix − ₹ 299</div>
                                            <div>Bus ticket − ₹ 180</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Floating Mobile Preview */}
                        <div className="hidden w-[104px] rounded-[18px] border-[3px] border-[#ecdca0] bg-white px-2 py-2.5 text-[7px] shadow-[0_20px_40px_rgba(154,99,0,0.2)] lg:block lg:top-[50px] lg:-right-[18px] lg:absolute">
                            <div className="font-bold text-[#9a6300]">
                                TrackMyMoney
                            </div>
                            <h5 className="my-1.5 text-[8px] font-bold text-[#1d1809]">
                                Quick Summary
                            </h5>
                            <div className="mb-1.5 rounded-[6px] border border-[#ece3c6] p-1.5">
                                <div className="text-[#70674f]">Balance</div>
                                <b className="text-[#1d1809]">₹ 42,500</b>
                            </div>
                            <div className="rounded-[6px] border border-[#ece3c6] p-1.5">
                                <div className="text-[#70674f]">Monthly Spend</div>
                                <b className="text-[#9a6300]">₹ 28,450</b>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FEATURES */}
            <section id="features" className="py-[70px]">
                <div className="mx-auto max-w-[1180px] px-7 text-center">
                    <span className="mb-[18px] inline-block rounded-[6px] bg-[#fff1bd] px-3 py-1.5 text-[11px] font-bold tracking-[0.12em] text-[#9a6300] uppercase">
                        Features
                    </span>
                    <h2 className="mx-auto mb-4 max-w-2xl text-[34px] leading-[1.15] font-extrabold tracking-[-0.02em] text-[#1d1809]">
                        Everything you need to master your money.
                    </h2>
                    <p className="mx-auto max-w-[420px] text-[15px] text-[#70674f]">
                        Simple tools that fit together, from the first coffee to your
                        biggest goal.
                    </p>

                    <div className="mt-[34px] grid grid-cols-1 gap-5 text-left md:grid-cols-3">
                        {FEATURES.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div
                                    key={item.title}
                                    className="rounded-2xl border border-[#ece3c6] bg-white p-6 shadow-[0_10px_30px_rgba(154,99,0,0.08)]"
                                >
                                    <div className="mb-3.5 grid h-11 w-11 place-items-center rounded-xl bg-[#fff1bd] text-[#9a6300]">
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <h3 className="mb-1.5 text-[17px] font-bold text-[#1d1809]">
                                        {item.title}
                                    </h3>
                                    <p className="text-[14px] text-[#70674f]">
                                        {item.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* HOW IT WORKS */}
            <section
                id="how"
                className="bg-gradient-to-b from-[#fff8e1] to-[#fff6d8] py-[70px]"
            >
                <div className="mx-auto max-w-[1180px] px-7 text-center">
                    <span className="mb-[18px] inline-block rounded-[6px] bg-[#fff1bd] px-3 py-1.5 text-[11px] font-bold tracking-[0.12em] text-[#9a6300] uppercase">
                        How it works
                    </span>
                    <h2 className="mx-auto mb-4 max-w-2xl text-[34px] leading-[1.15] font-extrabold tracking-[-0.02em] text-[#1d1809]">
                        Get a clear money picture in three steps.
                    </h2>

                    <div className="mt-[34px] grid grid-cols-1 gap-5 text-left md:grid-cols-3">
                        {STEPS.map((s) => (
                            <div
                                key={s.step}
                                className="rounded-2xl border border-[#ece3c6] bg-white p-6 shadow-[0_10px_30px_rgba(154,99,0,0.08)]"
                            >
                                <div className="mb-3.5 grid h-11 w-11 place-items-center rounded-xl bg-[#fff1bd] text-[20px] font-bold text-[#9a6300]">
                                    {s.step}
                                </div>
                                <h3 className="mb-1.5 text-[17px] font-bold text-[#1d1809]">
                                    {s.title}
                                </h3>
                                <p className="text-[14px] text-[#70674f]">
                                    {s.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* PRICING */}
            <section id="pricing" className="py-[70px]">
                <div className="mx-auto max-w-[1180px] px-7 text-center">
                    <span className="mb-[18px] inline-block rounded-[6px] bg-[#fff1bd] px-3 py-1.5 text-[11px] font-bold tracking-[0.12em] text-[#9a6300] uppercase">
                        Pricing
                    </span>
                    <h2 className="mx-auto mb-4 max-w-2xl text-[34px] leading-[1.15] font-extrabold tracking-[-0.02em] text-[#1d1809]">
                        Start free. Upgrade when you grow.
                    </h2>
                    <p className="mx-auto max-w-[420px] text-[15px] text-[#70674f]">
                        Preview pricing. Paid plans are not live yet.
                    </p>

                    <div className="mt-[34px] grid grid-cols-1 gap-5 text-left md:grid-cols-3">
                        {PLANS.map((plan) => (
                            <div
                                key={plan.name}
                                className={`flex flex-col justify-between rounded-2xl border bg-white p-7 ${plan.highlighted
                                        ? "border-[#9a6300] shadow-[0_20px_50px_rgba(154,99,0,0.18)]"
                                        : "border-[#ece3c6] shadow-[0_10px_30px_rgba(154,99,0,0.08)]"
                                    }`}
                            >
                                <div>
                                    <h3 className="text-[18px] font-bold text-[#1d1809]">
                                        {plan.name}
                                    </h3>
                                    <div className="my-2.5 text-[34px] font-extrabold text-[#1d1809]">
                                        {plan.price}
                                        <small className="text-[13px] font-medium text-[#70674f]">
                                            /month
                                        </small>
                                    </div>
                                    <ul className="mt-2 space-y-2.5 text-[14px] text-[#4d4630]">
                                        {plan.perks.map((perk) => (
                                            <li key={perk} className="flex items-center gap-2.5">
                                                <span className="text-[#9a6300]">
                                                    <Check className="h-4 w-4" />
                                                </span>
                                                <span>{perk}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleAuthAction("signup")}
                                    className={`mt-[18px] inline-flex w-full cursor-pointer items-center justify-center rounded-full px-[26px] py-[13px] text-[14px] font-semibold transition ${plan.highlighted
                                            ? "bg-[#9a6300] text-white shadow-[0_8px_20px_rgba(154,99,0,0.25)] hover:bg-[#6f4700]"
                                            : "border border-[#e6cf84] bg-white text-[#9a6300] hover:bg-[#fff1bd]"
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
            <section
                id="faq"
                className="bg-gradient-to-b from-[#fff8e1] to-[#fff6d8] py-[70px]"
            >
                <div className="mx-auto max-w-[1180px] px-7 text-center">
                    <span className="mb-[18px] inline-block rounded-[6px] bg-[#fff1bd] px-3 py-1.5 text-[11px] font-bold tracking-[0.12em] text-[#9a6300] uppercase">
                        FAQ
                    </span>
                    <h2 className="mx-auto mb-4 max-w-2xl text-[34px] leading-[1.15] font-extrabold tracking-[-0.02em] text-[#1d1809]">
                        Questions, answered.
                    </h2>

                    <div className="mx-auto mt-[30px] max-w-[760px] text-left">
                        {FAQS.map((item) => (
                            <details
                                key={item.q}
                                className="border-b border-[#ece3c6] py-4 text-[15px]"
                            >
                                <summary className="cursor-pointer font-semibold text-[#1d1809]">
                                    {item.q}
                                </summary>
                                <p className="mt-2 text-[14px] text-[#70674f]">
                                    {item.a}
                                </p>
                            </details>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA BANNER */}
            <section className="py-[70px]">
                <div className="mx-auto max-w-[1180px] px-7">
                    <div className="rounded-[24px] bg-gradient-to-br from-[#e1a800] to-[#9a6300] px-7 py-[52px] text-center text-white">
                        <h2 className="mb-2 text-[32px] font-extrabold tracking-[-0.02em]">
                            Take control of your money today.
                        </h2>
                        <p className="mb-[22px] text-[15px] opacity-90">
                            Create a free account and add your first transaction in under
                            a minute.
                        </p>
                        <button
                            type="button"
                            onClick={() => handleAuthAction("signup")}
                            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-[26px] py-[13px] text-[14px] font-semibold text-[#7a4f00] transition hover:-translate-y-px hover:bg-[#fff8e1]"
                        >
                            Get started free
                            <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="mt-10 border-t border-[#ece3c6] py-[26px] text-[13px] text-[#70674f]">
                <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 px-7">
                    <span>© 2026 TrackMyMoney</span>
                    <div className="flex flex-wrap items-center gap-[18px]">
                        <a href="#features" className="hover:text-[#9a6300]">
                            Features
                        </a>
                        <a href="#pricing" className="hover:text-[#9a6300]">
                            Pricing
                        </a>
                        <a href="#faq" className="hover:text-[#9a6300]">
                            FAQ
                        </a>
                        <button
                            type="button"
                            onClick={() => setInfoModal("terms")}
                            className="cursor-pointer hover:text-[#9a6300]"
                        >
                            Terms
                        </button>
                        <button
                            type="button"
                            onClick={() => setInfoModal("privacy")}
                            className="cursor-pointer hover:text-[#9a6300]"
                        >
                            Privacy
                        </button>
                    </div>
                </div>
            </footer>

            {/* TERMS / PRIVACY MODAL */}
            {infoModal && (
                <div
                    className="fixed inset-0 z-50 grid place-items-center bg-[#1e1605]/50 p-5 backdrop-blur-[4px]"
                    onClick={() => setInfoModal(null)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        className="relative w-full max-w-[400px] rounded-2xl border border-[#ece3c6] bg-white p-7 text-[#1d1809] shadow-[0_10px_30px_rgba(154,99,0,0.08)]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            aria-label="Close"
                            onClick={() => setInfoModal(null)}
                            className="absolute top-3 right-4 cursor-pointer text-lg text-[#70674f] hover:text-[#9a6300]"
                        >
                            <X className="h-4 w-4" />
                        </button>
                        <h3 className="mb-1.5 text-[22px] font-bold">
                            {infoModal === "terms" ? "Terms" : "Privacy"}
                        </h3>
                        <p className="text-[14px] text-[#70674f]">
                            {infoModal === "terms"
                                ? "TrackMyMoney is provided as is. Keep backups of important records regularly."
                                : "Your account and transaction records are scoped to your authenticated session."}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LandingPage;