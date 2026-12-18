import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    Car,
    Coffee,
    Fuel,
    Plus,
    ReceiptText,
    Scissors,
    ShoppingBag,
    ShoppingCart,
    Wallet,
    type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import type { Transaction, TransactionCategory } from "../types/finance";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import { SelectDropdown } from "../components/ui/SelectDropdown";
import {
    ALL_CATEGORIES,
    CATEGORY_META,
    getCurrentMonthLabel,
    formatDisplayDate,
    formatDisplayTime,
    formatMonthKey,
    formatSpacedINR,
    parseDateToLocalDate,
    toDateInputValue,
    toTimeInputValue,
} from "../components/transactions/transactionUtils";
import {
    normalizeMonthLabel,
    parseMonthTimestamp,
} from "../components/reports/reportUtils";

interface PersonalPreset {
    id: string;
    label: string;
    category: TransactionCategory;
    subtitle: string;
    icon: LucideIcon;
    accent: string;
    bar: string;
}

const PERSONAL_PRESETS: PersonalPreset[] = [
    {
        id: "petrol",
        label: "Petrol",
        category: "Travel",
        subtitle: "Fuel",
        icon: Fuel,
        accent: "bg-[#FDF3D7] text-[#9A6B0A]",
        bar: "bg-[#9A6B0A]",
    },
    {
        id: "cab",
        label: "Cab",
        category: "Travel",
        subtitle: "Taxi / Cab",
        icon: Car,
        accent: "bg-[#E8F1EC] text-[#0B4F3A]",
        bar: "bg-[#0B4F3A]",
    },
    {
        id: "haircut",
        label: "Haircut",
        category: "Health",
        subtitle: "Personal Care",
        icon: Scissors,
        accent: "bg-[#F3ECE8] text-[#A3201A]",
        bar: "bg-[#A3201A]",
    },
    {
        id: "coffee",
        label: "Coffee",
        category: "Food & Dining",
        subtitle: "Tea, Coffee & Cafes",
        icon: Coffee,
        accent: "bg-[#F6EFE2] text-[#B45309]",
        bar: "bg-[#B45309]",
    },
    {
        id: "groceries",
        label: "Groceries",
        category: "Groceries",
        subtitle: "Groceries & Supermarkets",
        icon: ShoppingCart,
        accent: "bg-[#EAF0F8] text-[#2F5AA8]",
        bar: "bg-[#2F5AA8]",
    },
    {
        id: "shopping",
        label: "Shopping",
        category: "Shopping",
        subtitle: "Personal shopping",
        icon: ShoppingBag,
        accent: "bg-[#F1ECF8] text-[#6B46C1]",
        bar: "bg-[#6B46C1]",
    },
    {
        id: "bill",
        label: "Small bill",
        category: "Bills & Utilities",
        subtitle: "Other bills",
        icon: ReceiptText,
        accent: "bg-[#F5F2EB] text-[#57534E]",
        bar: "bg-[#78716C]",
    },
    {
        id: "other",
        label: "Other",
        category: "Shopping",
        subtitle: "Personal expense",
        icon: Wallet,
        accent: "bg-[#FAF0D8] text-[#9A6B0A]",
        bar: "bg-[#D9A441]",
    },
];

const OTHER_PRESET = PERSONAL_PRESETS[PERSONAL_PRESETS.length - 1];

const getPresetForTransaction = (tx: Transaction): PersonalPreset => {
    const tagged = PERSONAL_PRESETS.find((preset) =>
        tx.tags?.includes(preset.id)
    );
    if (tagged) return tagged;

    const title = tx.title.trim().toLowerCase();
    return (
        PERSONAL_PRESETS.find(
            (preset) => preset.label.toLowerCase() === title
        ) ?? OTHER_PRESET
    );
};

const isPersonalTransaction = (tx: Transaction): boolean =>
    Boolean(tx.tags?.includes("personal-tracker")) ||
    PERSONAL_PRESETS.some(
        (preset) => preset.label.toLowerCase() === tx.title.trim().toLowerCase()
    );

const toTimestamp = (tx: Transaction): number =>
    parseDateToLocalDate(tx.date)?.getTime() ?? 0;

export interface PersonalTrackerPageProps {
    transactions?: Transaction[];
    loading?: boolean;
    onAddTransaction: (
        transaction: Omit<Transaction, "id">
    ) => Promise<Transaction | void> | Transaction | void;
    onReloadTransactions: () => Promise<void>;
}

export const PersonalTrackerPage: React.FC<PersonalTrackerPageProps> = ({
    transactions = [],
    loading = false,
    onAddTransaction,
    onReloadTransactions,
}) => {
    const accounts = useMemo(
        () =>
            Array.from(
                new Set([
                    ...(transactions ?? []).flatMap((tx) => [
                        tx.account,
                        tx.toAccount,
                    ]),
                    "UPI",
                    "Cash",
                    "Bank Account",
                    "Credit Card",
                ])
            ).filter((value): value is string => Boolean(value)),
        [transactions]
    );

    const [presetId, setPresetId] = useState(PERSONAL_PRESETS[0].id);
    const [customCategory, setCustomCategory] = useState<TransactionCategory>("Shopping");
    const [amount, setAmount] = useState("");
    const [account, setAccount] = useState(accounts[0] ?? "UPI");
    const [date, setDate] = useState(toDateInputValue());
    const [notes, setNotes] = useState("");
    const [month, setMonth] = useState(getCurrentMonthLabel());
    const [saving, setSaving] = useState(false);

    const personalEntries = useMemo(
        () =>
            (transactions ?? [])
                .filter(isPersonalTransaction)
                .sort((a, b) => toTimestamp(b) - toTimestamp(a)),
        [transactions]
    );

    const monthOptions = useMemo(() => {
        const labels = new Set<string>([getCurrentMonthLabel()]);
        personalEntries.forEach((tx) => labels.add(normalizeMonthLabel(tx)));
        return Array.from(labels).sort(
            (a, b) => parseMonthTimestamp(b) - parseMonthTimestamp(a)
        );
    }, [personalEntries]);

    const visibleEntries = useMemo(
        () =>
            month === "all"
                ? personalEntries
                : personalEntries.filter(
                      (tx) => normalizeMonthLabel(tx) === month
                  ),
        [personalEntries, month]
    );

    const totalSpend = visibleEntries.reduce(
        (sum, tx) => sum + Math.abs(tx.amount),
        0
    );
    const averageSpend =
        visibleEntries.length > 0 ? totalSpend / visibleEntries.length : 0;

    const breakdown = useMemo(
        () =>
            PERSONAL_PRESETS.map((preset) => {
                const items = visibleEntries.filter(
                    (tx) => getPresetForTransaction(tx).id === preset.id
                );
                return {
                    ...preset,
                    count: items.length,
                    amount: items.reduce(
                        (sum, tx) => sum + Math.abs(tx.amount),
                        0
                    ),
                };
            })
                .filter((row) => row.amount > 0)
                .sort((a, b) => b.amount - a.amount),
        [visibleEntries]
    );

    const selectedPreset =
        PERSONAL_PRESETS.find((preset) => preset.id === presetId) ??
        PERSONAL_PRESETS[0];
    const isOtherSelected = selectedPreset.id === "other";
    const resolvedCategory = isOtherSelected ? customCategory : selectedPreset.category;
    const resolvedTitle = isOtherSelected ? customCategory : selectedPreset.label;
    const resolvedSubtitle = isOtherSelected ? "Personal expense" : selectedPreset.subtitle;
    const topCategory = breakdown[0]?.label ?? "No spends yet";

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        const numericAmount = Number(amount);
        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            toast.error("Enter an amount greater than zero.");
            return;
        }
        if (saving) return;

        const selectedDate = parseDateToLocalDate(date) ?? new Date();
        const now = new Date();

        setSaving(true);
        try {
            await onAddTransaction({
                date: formatDisplayDate(toDateInputValue(selectedDate)),
                time: formatDisplayTime(toTimeInputValue(now)),
                month: formatMonthKey(selectedDate),
                title: resolvedTitle,
                subtitle: resolvedSubtitle,
                category: resolvedCategory,
                account,
                amount: -numericAmount,
                type: "expense",
                notes: notes.trim() || undefined,
                tags: ["personal-tracker", selectedPreset.id, ...(isOtherSelected ? [customCategory] : [])],
            });
            await onReloadTransactions();

            setMonth(formatMonthKey(selectedDate));
            setAmount("");
            setNotes("");
            toast.success(`${resolvedTitle} saved`, {
                description: formatSpacedINR(numericAmount),
            });
        } catch (error) {
            toast.error("Could not save this spend", {
                description:
                    error instanceof Error
                        ? error.message
                        : "Please try again.",
            });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                        Personal Money Tracker
                    </h1>
                    <p className="mt-1 text-xs text-[#78716C]">
                        Track the small everyday spends — petrol, cab, haircut
                        and more.
                    </p>
                </div>
                <Link
                    to="/transactions"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#EAE5DA] bg-white px-3 text-[11px] font-semibold text-[#57534E] transition hover:bg-[#FCFBF7]"
                >
                    <ReceiptText className="h-3.5 w-3.5" />
                    All transactions
                </Link>
            </div>

            {loading && personalEntries.length === 0 ? (
                <LoadingSpinner
                    label="Loading personal spends..."
                    className="min-h-[55vh]"
                />
            ) : (
                <>
                    <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                        {[
                            {
                                label: "Selected period spend",
                                value: formatSpacedINR(totalSpend),
                                accent: "text-[#1C1917]",
                            },
                            {
                                label: "Entries",
                                value: String(visibleEntries.length),
                                accent: "text-[#1C1917]",
                            },
                            {
                                label: "Average spend",
                                value: formatSpacedINR(averageSpend),
                                accent: "text-[#1C1917]",
                            },
                            {
                                label: "Top category",
                                value: topCategory,
                                accent: "text-[#9A6B0A]",
                            },
                        ].map((card) => (
                            <div
                                key={card.label}
                                className="rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-2xs"
                            >
                                <p className="text-[10.5px] text-[#A8A29E]">
                                    {card.label}
                                </p>
                                <p
                                    className={`mt-1 truncate text-sm font-bold tabular-nums ${card.accent}`}
                                    title={card.value}
                                >
                                    {card.value}
                                </p>
                            </div>
                        ))}
                    </section>

                    <section className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
                        <div>
                            <h2 className="text-sm font-semibold text-[#1C1917]">
                                Quick add
                            </h2>
                            <p className="text-[11px] text-[#78716C]">
                                Pick a type, enter the amount and save it to
                                your transactions.
                            </p>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
                            {PERSONAL_PRESETS.map((preset) => {
                                const Icon = preset.icon;
                                const active = preset.id === presetId;
                                return (
                                    <button
                                        key={preset.id}
                                        type="button"
                                        aria-pressed={active}
                                        onClick={() => setPresetId(preset.id)}
                                        className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border p-2.5 transition ${
                                            active
                                                ? "border-[#9A6B0A] bg-[#FDF3D7]"
                                                : "border-[#EAE5DA] bg-white hover:bg-[#FCFBF7]"
                                        }`}
                                    >
                                        <span
                                            className={`grid h-8 w-8 place-items-center rounded-lg ${preset.accent}`}
                                        >
                                            <Icon className="h-4 w-4" />
                                        </span>
                                        <span className="w-full truncate text-center text-[10.5px] font-semibold text-[#44403C]">
                                            {preset.label}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {isOtherSelected && (
                            <div className="mt-4 rounded-xl border border-[#EFE7D2] bg-[#FCFAF3] p-3">
                                <p className="mb-2 text-[11px] font-semibold text-[#57534E]">
                                    Choose a category
                                </p>
                                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                                    {ALL_CATEGORIES.map((category) => {
                                        const meta = CATEGORY_META[category];
                                        const Icon = meta.icon;
                                        const active = customCategory === category;
                                        return (
                                            <button
                                                key={category}
                                                type="button"
                                                aria-pressed={active}
                                                onClick={() => setCustomCategory(category)}
                                                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition ${
                                                    active
                                                        ? "border-[#9A6B0A] bg-[#FDF3D7]"
                                                        : "border-[#EAE5DA] bg-white hover:bg-[#FCFBF7]"
                                                }`}
                                            >
                                                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${meta.iconBox}`}>
                                                    <Icon className="h-4 w-4" />
                                                </span>
                                                <span className="min-w-0 truncate text-[10.5px] font-semibold text-[#44403C]">
                                                    {category}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        <form
                            onSubmit={handleSubmit}
                            className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
                        >
                            <label className="block">
                                <span className="mb-1.5 block text-[11px] font-semibold text-[#57534E]">
                                    Amount
                                </span>
                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    value={amount}
                                    onChange={(event) =>
                                        setAmount(event.target.value)
                                    }
                                    placeholder="₹ 0"
                                    className="h-9 w-full rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs text-stone-700 focus:border-[#9A6B0A] focus:outline-none"
                                />
                            </label>

                            <label className="block">
                                <span className="mb-1.5 block text-[11px] font-semibold text-[#57534E]">
                                    Account
                                </span>
                                <SelectDropdown
                                    aria-label="Personal spend account"
                                    value={account}
                                    onChange={setAccount}
                                    options={accounts.map((item) => ({
                                        value: item,
                                        label: item,
                                    }))}
                                />
                            </label>

                            <label className="block">
                                <span className="mb-1.5 block text-[11px] font-semibold text-[#57534E]">
                                    Date
                                </span>
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(event) =>
                                        setDate(event.target.value)
                                    }
                                    className="h-9 w-full cursor-pointer rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs text-stone-700 focus:border-[#9A6B0A] focus:outline-none"
                                />
                            </label>

                            <label className="block">
                                <span className="mb-1.5 block text-[11px] font-semibold text-[#57534E]">
                                    Note (optional)
                                </span>
                                <input
                                    type="text"
                                    value={notes}
                                    onChange={(event) =>
                                        setNotes(event.target.value)
                                    }
                                    placeholder="Where did it go?"
                                    className="h-9 w-full rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs text-stone-700 focus:border-[#9A6B0A] focus:outline-none"
                                />
                            </label>

                            <div className="sm:col-span-2 lg:col-span-4">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#9A6B0A] px-4 text-xs font-semibold text-white transition hover:bg-[#825806] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving ? (
                                        <LoadingSpinner
                                            label=""
                                            className="gap-0"
                                            spinnerClassName="h-3.5 w-3.5 text-white"
                                        />
                                    ) : (
                                        <Plus className="h-3.5 w-3.5" />
                                    )}
                                    {saving
                                        ? "Saving spend..."
                                        : `Add ${resolvedTitle}`}
                                </button>
                            </div>
                        </form>
                    </section>

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                        <section className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
                            <div>
                                <h2 className="text-sm font-semibold text-[#1C1917]">
                                    Personal spend categories
                                </h2>
                                <p className="text-[11px] text-[#78716C]">
                                    Where your small spends went
                                </p>
                            </div>

                            {breakdown.length === 0 ? (
                                <p className="mt-6 py-8 text-center text-xs text-[#78716C]">
                                    No personal spends for this period yet.
                                </p>
                            ) : (
                                <ul className="mt-5 space-y-4">
                                    {breakdown.map((row) => {
                                        const percent =
                                            totalSpend > 0
                                                ? Math.round(
                                                      (row.amount / totalSpend) *
                                                          100
                                                  )
                                                : 0;
                                        const Icon = row.icon;
                                        return (
                                            <li key={row.id}>
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="flex min-w-0 items-center gap-2">
                                                        <span
                                                            className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${row.accent}`}
                                                        >
                                                            <Icon className="h-3.5 w-3.5" />
                                                        </span>
                                                        <span className="truncate text-xs font-medium text-[#1C1917]">
                                                            {row.label}
                                                        </span>
                                                    </span>
                                                    <span className="shrink-0 text-[11px] tabular-nums text-[#78716C]">
                                                        {formatSpacedINR(
                                                            row.amount
                                                        )}{" "}
                                                        · {percent}%
                                                    </span>
                                                </div>
                                                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                                                    <div
                                                        className={`h-full rounded-full ${row.bar}`}
                                                        style={{
                                                            width: `${Math.max(
                                                                percent,
                                                                2
                                                            )}%`,
                                                        }}
                                                    />
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </section>

                        <section className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs lg:col-span-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <h2 className="text-sm font-semibold text-[#1C1917]">
                                        Recent personal spends
                                    </h2>
                                    <p className="text-[11px] text-[#78716C]">
                                        Saved with your regular transactions
                                    </p>
                                </div>
                                <SelectDropdown
                                    aria-label="Filter personal spends by month"
                                    value={month}
                                    onChange={setMonth}
                                    options={[
                                        { value: "all", label: "All time" },
                                        ...monthOptions.map((label) => ({
                                            value: label,
                                            label,
                                        })),
                                    ]}
                                />
                            </div>

                            {visibleEntries.length === 0 ? (
                                <div className="flex flex-col items-center gap-2 py-12 text-xs text-[#78716C]">
                                    <Wallet className="h-5 w-5 text-[#C8C2B6]" />
                                    <span>No personal spends recorded yet.</span>
                                </div>
                            ) : (
                                <ul className="mt-4 max-h-96 space-y-2 overflow-y-auto pr-0.5">
                                    {visibleEntries.map((tx) => {
                                        const preset = getPresetForTransaction(
                                            tx
                                        );
                                        const Icon = preset.icon;
                                        return (
                                            <li
                                                key={tx.id}
                                                className="flex items-center justify-between gap-3 rounded-xl border border-[#EFECE4] bg-[#FCFBF7] px-3 py-2.5"
                                            >
                                                <span className="flex min-w-0 items-center gap-2.5">
                                                    <span
                                                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${preset.accent}`}
                                                    >
                                                        <Icon className="h-4 w-4" />
                                                    </span>
                                                    <span className="min-w-0">
                                                        <span className="block truncate text-xs font-semibold text-[#1C1917]">
                                                            {tx.title}
                                                        </span>
                                                        <span className="block truncate text-[10.5px] text-[#78716C]">
                                                            {tx.date} ·{" "}
                                                            {tx.account}
                                                            {tx.notes
                                                                ? ` · ${tx.notes}`
                                                                : ""}
                                                        </span>
                                                    </span>
                                                </span>
                                                <span className="shrink-0 text-xs font-semibold tabular-nums text-[#A3201A]">
                                                    -
                                                    {formatSpacedINR(
                                                        Math.abs(tx.amount)
                                                    )}
                                                </span>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </section>
                    </div>
                </>
            )}
        </div>
    );
};

export default PersonalTrackerPage;
