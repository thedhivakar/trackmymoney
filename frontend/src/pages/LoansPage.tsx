import React, { useEffect, useMemo, useState } from "react";
import {
    CalendarClock,
    CreditCard,
    HandCoins,
    Landmark,
    Pencil,
    Plus,
    ReceiptText,
    Trash2,
    TrendingDown,
    Wallet,
} from "lucide-react";
import { toast } from "sonner";
import type { Transaction } from "../types/finance";
import { FormModal } from "../components/ui/FormModal";
import { PrimaryActionButton } from "../components/ui/PrimaryActionButton";
import {
    formatSpacedINR,
    normalizeTransaction,
} from "../components/transactions/transactionUtils";

export interface LoansPageProps {
    transactions: Transaction[];
}

interface LoanEntry {
    id: string;
    name: string;
    principal: number;
    emi: number;
    months: number;
    startDate: string;
}

interface LoanDraft {
    name: string;
    principal: string;
    emi: string;
    months: string;
    startDate: string;
}

const LOANS_STORAGE_KEY = "track-my-money:loans";

const readSavedLoans = (): LoanEntry[] => {
    try {
        const raw = localStorage.getItem(LOANS_STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? (parsed as LoanEntry[]) : [];
    } catch {
        return [];
    }
};

const inputClasses =
    "h-10 w-full rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs text-[#1C1917] placeholder:text-[#A8A29E] outline-none transition focus:border-[#9A6B0A] focus:ring-2 focus:ring-[#F4E3B2]/60";
const labelClasses =
    "mb-1.5 block text-[10.5px] font-semibold uppercase tracking-wide text-[#A8A29E]";

const todayInput = () => new Date().toISOString().slice(0, 10);

const monthsBetween = (startDate: string) => {
    const start = new Date(startDate);
    if (Number.isNaN(start.getTime())) return 0;
    const now = new Date();
    const diff = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
    return Math.max(0, diff);
};

const clampPercent = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

const emptyDraft = (): LoanDraft => ({
    name: "",
    principal: "",
    emi: "",
    months: "",
    startDate: todayInput(),
});

export const LoansPage: React.FC<LoansPageProps> = ({ transactions }) => {
    const [loans, setLoans] = useState<LoanEntry[]>(readSavedLoans);
    const [showAdd, setShowAdd] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [draft, setDraft] = useState<LoanDraft>(emptyDraft());

    useEffect(() => {
        localStorage.setItem(LOANS_STORAGE_KEY, JSON.stringify(loans));
    }, [loans]);

    const items = useMemo(
        () =>
            (transactions ?? [])
                .map(normalizeTransaction)
                .filter((tx) => {
                    const hay = `${tx.title} ${tx.subtitle} ${tx.category} ${(tx.tags ?? []).join(" ")}`.toLowerCase();
                    return hay.includes("loan") || hay.includes("emi");
                })
                .sort((a, b) => (a.date < b.date ? 1 : -1)),
        [transactions]
    );

    const totalPaid = items.reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
    const activeLoanTotal = loans.reduce((sum, loan) => sum + loan.principal, 0);
    const monthlyEmiTotal = loans.reduce((sum, loan) => sum + loan.emi, 0);
    const lastPayment = items[0]?.date ?? "—";

    const closeModal = () => {
        setShowAdd(false);
        setEditingId(null);
        setDraft(emptyDraft());
    };

    const openAdd = () => {
        setEditingId(null);
        setDraft(emptyDraft());
        setShowAdd(true);
    };

    const openEdit = (loan: LoanEntry) => {
        setEditingId(loan.id);
        setDraft({
            name: loan.name,
            principal: String(loan.principal),
            emi: loan.emi ? String(loan.emi) : "",
            months: loan.months ? String(loan.months) : "",
            startDate: loan.startDate || todayInput(),
        });
        setShowAdd(true);
    };

    const handleSave = (event: React.FormEvent) => {
        event.preventDefault();
        const parsedPrincipal = Number(draft.principal);
        const parsedEmi = Number(draft.emi);
        const parsedMonths = Number(draft.months);
        if (!draft.name.trim() || !Number.isFinite(parsedPrincipal) || parsedPrincipal <= 0) {
            toast.error("Enter a loan name and a valid principal amount.");
            return;
        }
        const next: LoanEntry = {
            id: editingId ?? `${Date.now()}`,
            name: draft.name.trim(),
            principal: parsedPrincipal,
            emi: Number.isFinite(parsedEmi) && parsedEmi > 0 ? parsedEmi : 0,
            months: Number.isFinite(parsedMonths) && parsedMonths > 0 ? Math.round(parsedMonths) : 0,
            startDate: draft.startDate || todayInput(),
        };

        setLoans((prev) =>
            editingId ? prev.map((l) => (l.id === editingId ? next : l)) : [next, ...prev]
        );
        toast.success(editingId ? "Loan updated." : "Loan / EMI added.");
        closeModal();
    };

    const handleRemove = (loan: LoanEntry) => {
        setLoans((prev) => prev.filter((l) => l.id !== loan.id));
        toast.success("Loan removed", { description: loan.name });
    };

    return (
        <div className="page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#E7DFC8] bg-gradient-to-br from-[#FFF8EA] via-white to-[#F7F3EA] p-5 shadow-2xs sm:p-6">
                <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#F4E3B2]/60 blur-3xl" />
                <div className="relative flex flex-wrap items-start justify-between gap-4">
                    <div className="max-w-xl">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-white/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9A6B0A]">
                            <CreditCard className="h-3 w-3" />
                            Loans & EMI
                        </span>
                        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#1C1917]">
                            Stay on top of every loan payment
                        </h1>
                        <p className="mt-1.5 max-w-lg text-xs leading-relaxed text-[#78716C] sm:text-sm">
                            Track loan details, monthly EMI commitments, and payments detected from your transactions.
                        </p>
                    </div>

                    <PrimaryActionButton icon={<Plus className="h-3.5 w-3.5" />} onClick={openAdd} className="shadow-[0_10px_24px_rgba(154,107,10,0.22)]">
                        Add loan / EMI
                    </PrimaryActionButton>
                </div>

                <div className="relative mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <SummaryTile icon={<HandCoins className="h-4 w-4" />} iconClass="bg-[#FDF3D7] text-[#9A6B0A]" label="Tracked loans" value={String(loans.length)} hint="Manually added loans" />
                    <SummaryTile icon={<Landmark className="h-4 w-4" />} iconClass="bg-[#EFECE4] text-[#736E5E]" label="Total principal" value={formatSpacedINR(activeLoanTotal)} hint="Across tracked loans" />
                    <SummaryTile icon={<TrendingDown className="h-4 w-4" />} iconClass="bg-[#FBEAE8] text-[#A3201A]" label="Monthly EMI" value={formatSpacedINR(monthlyEmiTotal)} hint="Combined monthly commitment" />
                    <SummaryTile icon={<ReceiptText className="h-4 w-4" />} iconClass="bg-[#E4F1EA] text-[#0B4F3A]" label="Paid via transactions" value={formatSpacedINR(totalPaid)} hint={`Last payment: ${lastPayment}`} />
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE4] bg-[#FCFBF7] px-5 py-4">
                    <div>
                        <h2 className="text-sm font-semibold text-[#1C1917]">My loans & EMIs</h2>
                        <p className="mt-0.5 text-[11px] text-[#78716C]">Loans you added manually. Progress is estimated from start date and tenure.</p>
                    </div>
                    <span className="rounded-full bg-[#F5F2EB] px-2.5 py-1 text-[10.5px] font-semibold text-[#78716C]">
                        {loans.length} loan{loans.length === 1 ? "" : "s"}
                    </span>
                </div>

                {loans.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#FDF3D7] text-[#9A6B0A]">
                            <Wallet className="h-5 w-5" />
                        </div>
                        <p className="mt-3 text-sm font-semibold text-[#1C1917]">No loans added yet</p>
                        <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-[#78716C]">
                            Add a loan or EMI to track principal, monthly installment, and tenure in one place.
                        </p>
                        <button type="button" onClick={openAdd} className="mt-4 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-4 text-xs font-semibold text-[#9A6B0A] transition hover:bg-[#FCEBBE]">
                            <Plus className="h-3.5 w-3.5" />
                            Add your first loan
                        </button>
                    </div>
                ) : (
                    <div className="divide-y divide-[#EFECE4]">
                        {loans.map((loan) => {
                            const elapsed = monthsBetween(loan.startDate);
                            const progress = loan.months > 0 ? clampPercent((elapsed / loan.months) * 100) : 0;
                            const remainingMonths = loan.months > 0 ? Math.max(0, loan.months - elapsed) : null;
                            const paidEstimate = loan.emi > 0 ? Math.min(loan.principal, loan.emi * Math.min(elapsed, loan.months || elapsed)) : 0;
                            const remainingEstimate = Math.max(0, loan.principal - paidEstimate);

                            return (
                                <div key={loan.id} className="p-4 sm:p-5">
                                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                                        <div className="flex min-w-0 items-start gap-3 lg:w-[280px] lg:shrink-0">
                                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FDF3D7] text-[#9A6B0A]">
                                                <HandCoins className="h-5 w-5" />
                                            </span>
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h3 className="truncate text-sm font-semibold text-[#1C1917]">{loan.name}</h3>
                                                    <span className="inline-flex items-center rounded-full border border-[#EAE5DA] bg-[#FAF8F3] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#78716C]">
                                                        {loan.months > 0 ? `${loan.months} months` : "No tenure"}
                                                    </span>
                                                </div>
                                                <p className="mt-1 text-[11.5px] tabular-nums text-[#78716C]">
                                                    Principal {formatSpacedINR(loan.principal)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="mb-1.5 flex items-center justify-between gap-3 text-[11.5px]">
                                                <span className="tabular-nums text-[#78716C]">
                                                    <span className="font-semibold text-[#1C1917]">{formatSpacedINR(paidEstimate)}</span> estimated paid
                                                </span>
                                                <span className="font-semibold tabular-nums text-[#9A6B0A]">{progress}%</span>
                                            </div>
                                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                                                <div className="h-full rounded-full bg-[#C08A0B] transition-all duration-300" style={{ width: `${progress}%` }} />
                                            </div>
                                            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#78716C]">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <TrendingDown className="h-3.5 w-3.5 text-[#A8A29E]" />
                                                    {loan.emi > 0 ? `${formatSpacedINR(loan.emi)}/month` : "No EMI set"}
                                                </span>
                                                <span className="inline-flex items-center gap-1.5">
                                                    <CalendarClock className="h-3.5 w-3.5 text-[#A8A29E]" />
                                                    Started {loan.startDate || "—"}
                                                </span>
                                                <span className="tabular-nums">
                                                    {remainingMonths === null ? `${formatSpacedINR(remainingEstimate)} remaining` : `${remainingMonths} month${remainingMonths === 1 ? "" : "s"} left`}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-end gap-1 border-t border-[#F1EDE4] pt-3 lg:w-[96px] lg:shrink-0 lg:border-t-0 lg:pt-0">
                                            <button
                                                type="button"
                                                onClick={() => openEdit(loan)}
                                                aria-label={`Edit ${loan.name}`}
                                                title="Edit loan"
                                                className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-[#9A6B0A] transition hover:bg-[#FDF3D7]"
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleRemove(loan)}
                                                aria-label={`Remove ${loan.name}`}
                                                title="Remove loan"
                                                className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-[#A3201A] transition hover:bg-[#FBEAE8]"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE4] bg-[#FCFBF7] px-5 py-4">
                    <div>
                        <h2 className="text-sm font-semibold text-[#1C1917]">Loan / EMI transactions</h2>
                        <p className="mt-0.5 text-[11px] text-[#78716C]">Auto-detected from your existing transactions.</p>
                    </div>
                    <span className="rounded-full bg-[#F5F2EB] px-2.5 py-1 text-[10.5px] font-semibold text-[#78716C]">
                        {items.length} payment{items.length === 1 ? "" : "s"}
                    </span>
                </div>
                {items.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#F5F2EB] text-[#736E5E]">
                            <ReceiptText className="h-5 w-5" />
                        </div>
                        <p className="mt-3 text-sm font-semibold text-[#1C1917]">No loan or EMI transactions found</p>
                        <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-[#78716C]">
                            Add transactions with "loan" or "emi" in the title, notes, or tags to see them here.
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-[#EFECE4]">
                        {items.map((tx) => (
                            <div key={tx.id} className="flex items-center justify-between gap-4 px-5 py-3.5 transition hover:bg-[#FCFBF7]">
                                <div className="flex min-w-0 items-center gap-3">
                                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#FBEAE8] text-[#A3201A]">
                                        <CreditCard className="h-4 w-4" />
                                    </span>
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-[#1C1917]">{tx.title}</p>
                                        <p className="mt-0.5 truncate text-[11px] text-[#78716C]">
                                            {tx.date} · {tx.account}{tx.subtitle ? ` · ${tx.subtitle}` : ""}
                                        </p>
                                    </div>
                                </div>
                                <p className="shrink-0 text-sm font-semibold tabular-nums text-[#A3201A]">
                                    -{formatSpacedINR(Math.abs(tx.amount))}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <FormModal
                open={showAdd}
                title={editingId ? "Edit loan / EMI" : "Add loan / EMI"}
                subtitle="Track the details of your loan or EMI."
                icon={<HandCoins className="h-5 w-5" />}
                onClose={closeModal}
            >
                <form onSubmit={handleSave} className="space-y-4">
                    <div>
                        <label htmlFor="loan-name" className={labelClasses}>Loan name</label>
                        <input id="loan-name" value={draft.name} onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))} placeholder="e.g., Home Loan" required className={inputClasses} />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <label htmlFor="loan-principal" className={labelClasses}>Principal amount</label>
                            <input id="loan-principal" type="number" min={0} value={draft.principal} onChange={(e) => setDraft((p) => ({ ...p, principal: e.target.value }))} placeholder="0" required className={inputClasses} />
                        </div>
                        <div>
                            <label htmlFor="loan-emi" className={labelClasses}>Monthly EMI</label>
                            <input id="loan-emi" type="number" min={0} value={draft.emi} onChange={(e) => setDraft((p) => ({ ...p, emi: e.target.value }))} placeholder="0" className={inputClasses} />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <label htmlFor="loan-months" className={labelClasses}>Tenure (months)</label>
                            <input id="loan-months" type="number" min={0} value={draft.months} onChange={(e) => setDraft((p) => ({ ...p, months: e.target.value }))} placeholder="0" className={inputClasses} />
                        </div>
                        <div>
                            <label htmlFor="loan-start" className={labelClasses}>Start date</label>
                            <input id="loan-start" type="date" value={draft.startDate} onChange={(e) => setDraft((p) => ({ ...p, startDate: e.target.value }))} className={inputClasses} />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                        <button type="button" onClick={closeModal} className="h-9 cursor-pointer rounded-xl border border-[#EAE5DA] bg-white px-4 text-xs font-semibold text-[#57534E] transition hover:bg-[#FCFBF7]">
                            Cancel
                        </button>
                        <PrimaryActionButton type="submit">{editingId ? "Save changes" : "Add loan"}</PrimaryActionButton>
                    </div>
                </form>
            </FormModal>
        </div>
    );
};

const SummaryTile: React.FC<{
    icon: React.ReactNode;
    iconClass: string;
    label: string;
    value: string;
    hint: string;
}> = ({ icon, iconClass, label, value, hint }) => (
    <div className="rounded-2xl border border-white/80 bg-white/85 p-4 backdrop-blur">
        <div className="flex items-center justify-between gap-2">
            <p className="text-[10.5px] font-medium text-[#78716C]">{label}</p>
            <span className={`grid h-8 w-8 place-items-center rounded-xl ${iconClass}`}>{icon}</span>
        </div>
        <p className="mt-2 text-lg font-bold tabular-nums text-[#1C1917]">{value}</p>
        <p className="mt-1 text-[10.5px] text-[#A8A29E]">{hint}</p>
    </div>
);

export default LoansPage;
