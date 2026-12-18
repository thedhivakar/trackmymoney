import React, { useEffect, useMemo, useState } from "react";
import {
    CreditCard,
    HandCoins,
    Landmark,
    Plus,
    ReceiptText,
    Trash2,
    TrendingDown,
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

export const LoansPage: React.FC<LoansPageProps> = ({ transactions }) => {
    const [loans, setLoans] = useState<LoanEntry[]>(readSavedLoans);
    const [showAdd, setShowAdd] = useState(false);
    const [name, setName] = useState("");
    const [principal, setPrincipal] = useState("");
    const [emi, setEmi] = useState("");
    const [months, setMonths] = useState("");
    const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));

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

    const resetForm = () => {
        setName("");
        setPrincipal("");
        setEmi("");
        setMonths("");
        setStartDate(new Date().toISOString().slice(0, 10));
    };

    const handleAddLoan = (event: React.FormEvent) => {
        event.preventDefault();
        const parsedPrincipal = Number(principal);
        const parsedEmi = Number(emi);
        const parsedMonths = Number(months);
        if (!name.trim() || !Number.isFinite(parsedPrincipal) || parsedPrincipal <= 0) {
            toast.error("Enter a loan name and a valid principal amount.");
            return;
        }
        setLoans((prev) => [
            {
                id: `${Date.now()}`,
                name: name.trim(),
                principal: parsedPrincipal,
                emi: Number.isFinite(parsedEmi) ? parsedEmi : 0,
                months: Number.isFinite(parsedMonths) ? parsedMonths : 0,
                startDate,
            },
            ...prev,
        ]);
        resetForm();
        setShowAdd(false);
        toast.success("Loan / EMI added.");
    };

    return (
        <div className="page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#E7DFC8] bg-gradient-to-br from-[#FFF8EA] via-white to-[#F7F3EA] p-5 shadow-2xs sm:p-6">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#F4E3B2]/60 blur-3xl"
                />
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

                    <PrimaryActionButton
                        icon={<Plus className="h-3.5 w-3.5" />}
                        onClick={() => setShowAdd(true)}
                        className="shadow-[0_10px_24px_rgba(154,107,10,0.22)]"
                    >
                        Add new loan / EMI
                    </PrimaryActionButton>
                </div>

                <div className="relative mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <div className="rounded-2xl border border-white/80 bg-white/85 p-4 backdrop-blur">
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-[10.5px] font-medium text-[#78716C]">Tracked loans</p>
                            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#FDF3D7] text-[#9A6B0A]">
                                <HandCoins className="h-4 w-4" />
                            </span>
                        </div>
                        <p className="mt-2 text-lg font-bold tabular-nums text-[#1C1917]">{loans.length}</p>
                        <p className="mt-1 text-[10.5px] text-[#A8A29E]">Manually added loans</p>
                    </div>

                    <div className="rounded-2xl border border-white/80 bg-white/85 p-4 backdrop-blur">
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-[10.5px] font-medium text-[#78716C]">Total principal</p>
                            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#EFECE4] text-[#736E5E]">
                                <Landmark className="h-4 w-4" />
                            </span>
                        </div>
                        <p className="mt-2 text-lg font-bold tabular-nums text-[#1C1917]">
                            {formatSpacedINR(activeLoanTotal)}
                        </p>
                        <p className="mt-1 text-[10.5px] text-[#A8A29E]">Across tracked loans</p>
                    </div>

                    <div className="rounded-2xl border border-white/80 bg-white/85 p-4 backdrop-blur">
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-[10.5px] font-medium text-[#78716C]">Monthly EMI</p>
                            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#FBEAE8] text-[#A3201A]">
                                <TrendingDown className="h-4 w-4" />
                            </span>
                        </div>
                        <p className="mt-2 text-lg font-bold tabular-nums text-[#1C1917]">
                            {formatSpacedINR(monthlyEmiTotal)}
                        </p>
                        <p className="mt-1 text-[10.5px] text-[#A8A29E]">Combined monthly commitment</p>
                    </div>

                    <div className="rounded-2xl border border-white/80 bg-white/85 p-4 backdrop-blur">
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-[10.5px] font-medium text-[#78716C]">Paid via transactions</p>
                            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#E4F1EA] text-[#0B4F3A]">
                                <ReceiptText className="h-4 w-4" />
                            </span>
                        </div>
                        <p className="mt-2 text-lg font-bold tabular-nums text-[#1C1917]">
                            {formatSpacedINR(totalPaid)}
                        </p>
                        <p className="mt-1 text-[10.5px] text-[#A8A29E]">Last payment: {lastPayment}</p>
                    </div>
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-2xs">
                <div className="border-b border-[#EFECE4] bg-[#FCFBF7] px-5 py-4">
                    <h2 className="text-sm font-semibold text-[#1C1917]">My loans & EMIs</h2>
                    <p className="mt-0.5 text-[11px] text-[#78716C]">Loans you added manually.</p>
                </div>
                {loans.length === 0 ? (
                    <div className="px-6 py-10 text-center">
                        <p className="text-sm font-semibold text-[#1C1917]">No loans added yet</p>
                        <p className="mx-auto mt-1 max-w-sm text-xs text-[#78716C]">
                            Add a loan or EMI to track principal, monthly installment, and tenure.
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-[#EFECE4]">
                        {loans.map((loan) => (
                            <div key={loan.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium text-[#1C1917]">{loan.name}</p>
                                    <p className="mt-0.5 text-[11px] text-[#78716C]">
                                        {formatSpacedINR(loan.principal)} · {loan.emi > 0 ? `${formatSpacedINR(loan.emi)}/mo` : "No EMI"} · {loan.months > 0 ? `${loan.months} months` : "—"} · from {loan.startDate}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setLoans((prev) => prev.filter((l) => l.id !== loan.id))}
                                    aria-label={`Remove ${loan.name}`}
                                    className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg text-[#A8A29E] transition hover:bg-[#FBEAE8] hover:text-[#A3201A]"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-2xs">
                <div className="border-b border-[#EFECE4] bg-[#FCFBF7] px-5 py-4">
                    <h2 className="text-sm font-semibold text-[#1C1917]">Loan / EMI transactions</h2>
                    <p className="mt-0.5 text-[11px] text-[#78716C]">Auto-detected from your existing transactions.</p>
                </div>
                {items.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                        <p className="text-sm font-semibold text-[#1C1917]">No loan or EMI transactions found</p>
                        <p className="mx-auto mt-1 max-w-sm text-xs text-[#78716C]">
                            Add transactions with “loan” or “emi” in the title, notes, or tags to see them here.
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-[#EFECE4]">
                        {items.map((tx) => (
                            <div key={tx.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium text-[#1C1917]">{tx.title}</p>
                                    <p className="mt-0.5 text-[11px] text-[#78716C]">
                                        {tx.date} · {tx.account}{tx.subtitle ? ` · ${tx.subtitle}` : ""}
                                    </p>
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
                title="Add loan / EMI"
                subtitle="Enter the details of your loan or EMI."
                icon={<HandCoins className="h-5 w-5" />}
                onClose={() => setShowAdd(false)}
            >
                <form onSubmit={handleAddLoan} className="space-y-4">
                    <div>
                        <label htmlFor="loan-name" className={labelClasses}>Loan name</label>
                        <input id="loan-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Home Loan" required className={inputClasses} />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <label htmlFor="loan-principal" className={labelClasses}>Principal amount</label>
                            <input id="loan-principal" type="number" min={0} value={principal} onChange={(e) => setPrincipal(e.target.value)} placeholder="0" required className={inputClasses} />
                        </div>
                        <div>
                            <label htmlFor="loan-emi" className={labelClasses}>Monthly EMI</label>
                            <input id="loan-emi" type="number" min={0} value={emi} onChange={(e) => setEmi(e.target.value)} placeholder="0" className={inputClasses} />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <label htmlFor="loan-months" className={labelClasses}>Tenure (months)</label>
                            <input id="loan-months" type="number" min={0} value={months} onChange={(e) => setMonths(e.target.value)} placeholder="0" className={inputClasses} />
                        </div>
                        <div>
                            <label htmlFor="loan-start" className={labelClasses}>Start date</label>
                            <input id="loan-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputClasses} />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                        <button type="button" onClick={() => setShowAdd(false)} className="h-9 cursor-pointer rounded-xl border border-[#EAE5DA] bg-white px-4 text-xs font-semibold text-[#57534E] transition hover:bg-[#FCFBF7]">
                            Cancel
                        </button>
                        <PrimaryActionButton type="submit">Add loan</PrimaryActionButton>
                    </div>
                </form>
            </FormModal>
        </div>
    );
};

export default LoansPage;
