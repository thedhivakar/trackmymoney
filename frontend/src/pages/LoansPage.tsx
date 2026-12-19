import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { ArrowUpRight, CalendarClock, CircleDollarSign, HandCoins, Landmark, Layers3, Pencil, Plus, ReceiptIndianRupee, Trash2, Wallet } from "lucide-react";
import { toast } from "sonner";
import type { Transaction } from "../types/finance";
import { FormModal } from "../components/ui/FormModal";
import { PrimaryActionButton } from "../components/ui/PrimaryActionButton";
import { formatSpacedINR, normalizeTransaction, toDateInputValue, parseDateToLocalDate } from "../components/transactions/transactionUtils";

export interface LoansPageProps { transactions: Transaction[] }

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

const STORAGE_KEY = "track-my-money:loans";
const readSavedLoans = (): LoanEntry[] => {
    try {
        const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
};
const emptyDraft = (): LoanDraft => ({ name: "", principal: "", emi: "", months: "", startDate: toDateInputValue() });
const monthsBetween = (date: string) => {
    const start = parseDateToLocalDate(date);
    if (!start) return 0;
    const now = new Date();
    const months = (now.getFullYear() - start.getFullYear()) * 12 + now.getMonth() - start.getMonth();
    return Math.max(0, months - (now.getDate() < start.getDate() ? 1 : 0));
};
const inputClass = "h-11 w-full rounded-xl border border-[#DDE3D8] bg-white px-3 text-sm outline-none focus:border-[#62865D] focus:ring-2 focus:ring-[#DDE9D8]";
const labelClass = "mb-1.5 block text-xs font-semibold text-[#596252]";

function Metric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
    return <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-[#C4D9C8]">{icon}</span>
        <div><p className="text-xs text-[#C4D9C8]">{label}</p><p className="mt-0.5 text-lg font-semibold tabular-nums">{value}</p></div>
    </div>;
}

export function LoansPage({ transactions }: LoansPageProps) {
    const [loans, setLoans] = useState<LoanEntry[]>(readSavedLoans);
    const [view, setView] = useState<"loans" | "payments">("loans");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [removeTarget, setRemoveTarget] = useState<LoanEntry | null>(null);
    const [draft, setDraft] = useState<LoanDraft>(emptyDraft);

    useEffect(() => {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(loans)); }
        catch { toast.error("Unable to save loans on this device."); }
    }, [loans]);

    const payments = useMemo(() => (transactions ?? []).map(normalizeTransaction)
        .filter(tx => {
            const details = [tx.title, tx.subtitle, tx.category, tx.notes, ...(tx.tags ?? [])].join(" ").toLowerCase();
            return tx.type === "expense" && /\b(loan|emi)\b/i.test(details);
        }).sort((a, b) => b.date.localeCompare(a.date)), [transactions]);
    const principal = loans.reduce((sum, loan) => sum + loan.principal, 0);
    const monthly = loans.reduce((sum, loan) => sum + loan.emi, 0);
    const paid = payments.reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

    const closeForm = () => { setShowForm(false); setEditingId(null); setDraft(emptyDraft()); };
    const openAdd = () => { setEditingId(null); setDraft(emptyDraft()); setShowForm(true); };
    const openEdit = (loan: LoanEntry) => {
        setEditingId(loan.id);
        setDraft({ name: loan.name, principal: String(loan.principal), emi: loan.emi ? String(loan.emi) : "",
            months: loan.months ? String(loan.months) : "", startDate: loan.startDate });
        setShowForm(true);
    };
    const save = (event: FormEvent) => {
        event.preventDefault();
        const amount = Number(draft.principal), emi = Number(draft.emi), months = Number(draft.months);
        if (!draft.name.trim() || !Number.isFinite(amount) || amount <= 0 ||
            !Number.isFinite(emi) || emi < 0 || !Number.isInteger(months) || months < 0) {
            toast.error("Enter a name and valid loan amounts and tenure.");
            return;
        }
        const next: LoanEntry = { id: editingId ?? crypto.randomUUID(), name: draft.name.trim(),
            principal: amount, emi, months, startDate: draft.startDate || toDateInputValue() };
        setLoans(prev => editingId ? prev.map(loan => loan.id === editingId ? next : loan) : [next, ...prev]);
        toast.success(editingId ? "Loan updated." : "Loan added.");
        closeForm();
    };

    return <div className="page-container font-inter space-y-6 text-[#24251F]">
        <header className="flex flex-wrap items-end justify-between gap-4">
            <div>
                <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#66715D]">
                    <span className="h-1.5 w-6 rounded-full bg-[#76916B]" /> Finance workspace
                </div>
                <h1 className="text-3xl font-bold tracking-[-0.045em] sm:text-4xl">Loans & repayment</h1>
                <p className="mt-1.5 text-sm text-[#66685D]">Your borrowing overview and monthly commitments.</p>
            </div>
            <PrimaryActionButton icon={<Plus className="h-4 w-4" />} onClick={openAdd}>Add loan</PrimaryActionButton>
        </header>

        <section className="relative overflow-hidden rounded-[28px] bg-[#183D32] px-6 py-7 text-white shadow-[0_12px_28px_rgba(24,61,50,0.14)] sm:px-8 sm:py-8" aria-label="Loan overview">
            <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-36 h-80 w-80 rounded-full border border-[#B8D8A6]/20 shadow-[0_0_0_28px_rgba(184,216,166,0.045),0_0_0_56px_rgba(184,216,166,0.04),0_0_0_84px_rgba(184,216,166,0.035)]" />
            <div className="relative">
                <div className="flex items-center gap-2 text-xs font-medium text-[#C4D9C8]">
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-white/10"><Layers3 className="h-4 w-4" /></span>
                    Borrowing overview
                </div>
                <p className="mt-5 text-xs font-medium text-[#C4D9C8]">Total original principal</p>
                <p className="mt-1 text-4xl font-semibold tracking-[-0.05em] tabular-nums sm:text-5xl">{formatSpacedINR(principal)}</p>
                <div className="mt-6 grid gap-4 border-t border-white/15 pt-5 sm:grid-cols-3">
                    <Metric icon={<CircleDollarSign className="h-4 w-4" />} label="Monthly EMI" value={formatSpacedINR(monthly)} />
                    <Metric icon={<HandCoins className="h-4 w-4" />} label="Tracked loans" value={String(loans.length)} />
                    <Metric icon={<ReceiptIndianRupee className="h-4 w-4" />} label="Detected payments" value={formatSpacedINR(paid)} />
                </div>
            </div>
        </section>

        <section aria-label="Loan activity">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-xl font-bold tracking-tight">Loan workspace</h2>
                    <p className="mt-1 text-xs text-[#66685D]">Manage your loans and review payment activity.</p>
                </div>
                <div className="inline-flex rounded-xl border border-[#E1E2D8] bg-[#EEEEE6] p-1" aria-label="Workspace view">
                    {(["loans", "payments"] as const).map(tab => <button key={tab} type="button" aria-pressed={view === tab} onClick={() => setView(tab)}
                        className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition ${view === tab ? "bg-white text-[#183D32] shadow-sm" : "text-[#66685D] hover:text-[#183D32]"}`}>
                        {tab === "loans" ? `My loans (${loans.length})` : `Payments (${payments.length})`}
                    </button>)}
                </div>
            </div>

            {view === "loans" ? loans.length ? <div className="grid gap-4 xl:grid-cols-2">
                {loans.map(loan => {
                    const elapsed = monthsBetween(loan.startDate);
                    const progress = loan.months > 0 ? Math.min(100, Math.round(elapsed / loan.months * 100)) : 0;
                    const left = loan.months > 0 ? Math.max(0, loan.months - elapsed) : null;
                    const estimatedPaid = Math.min(loan.principal, loan.emi * Math.min(elapsed, loan.months || elapsed));
                    return <article key={loan.id} className="rounded-[24px] border border-[#E1E2D8] bg-white p-5 shadow-[0_3px_12px_rgba(42,53,39,0.04)] sm:p-6">
                        <div className="flex items-start justify-between gap-3">
                            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#E8F0E3] text-[#315B40]"><Landmark className="h-5 w-5" /></span>
                            <div className="flex gap-1">
                                <button type="button" onClick={() => openEdit(loan)} aria-label={`Edit ${loan.name}`} title="Edit loan" className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl text-[#596252] hover:bg-[#EEF2E9]"><Pencil className="h-4 w-4" /></button>
                                <button type="button" onClick={() => setRemoveTarget(loan)} aria-label={`Remove ${loan.name}`} title="Remove loan" className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl text-[#8C5148] hover:bg-[#FCEDEA]"><Trash2 className="h-4 w-4" /></button>
                            </div>
                        </div>
                        <h3 className="mt-4 break-words text-lg font-bold tracking-tight">{loan.name}</h3>
                        <p className="mt-1 text-xs text-[#66685D]">Original principal · {formatSpacedINR(loan.principal)}</p>
                        <div className="mt-5 rounded-2xl bg-[#F5F7F1] p-4">
                            <div className="flex items-end justify-between gap-2">
                                <div><p className="text-[11px] font-medium text-[#596252]">Estimated remaining</p>
                                    <p className="mt-1 text-2xl font-semibold tracking-tight text-[#183D32] tabular-nums">{loan.emi > 0 ? formatSpacedINR(loan.principal - estimatedPaid) : "—"}</p></div>
                                {loan.months > 0 && <span className="text-xs font-semibold text-[#416447]">{progress}% tenure</span>}
                            </div>
                            {loan.months > 0 && <div role="progressbar" aria-label="Elapsed loan tenure" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} className="mt-3 h-2 overflow-hidden rounded-full bg-[#DDE6D6]"><div className="h-full rounded-full bg-[#62865D]" style={{ width: `${progress}%` }} /></div>}
                            <p className="mt-2 text-[11px] text-[#596252]">{loan.emi > 0 ? `${formatSpacedINR(estimatedPaid)} estimated paid` : "Set an EMI to estimate payments"}</p>
                        </div>
                        <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                            <div className="flex items-start gap-2"><CircleDollarSign className="mt-0.5 h-4 w-4 shrink-0 text-[#66715D]" /><div><p className="text-[#66685D]">Monthly EMI</p><p className="mt-1 font-semibold">{loan.emi > 0 ? formatSpacedINR(loan.emi) : "Not set"}</p></div></div>
                            <div className="flex items-start gap-2"><CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-[#66715D]" /><div><p className="text-[#66685D]">Time left</p><p className="mt-1 font-semibold">{left === null ? "Not set" : `${left} months`}</p></div></div>
                        </div>
                        <p className="mt-4 border-t border-[#EBEDE5] pt-3 text-[11px] text-[#66685D]">Started {loan.startDate || "—"} · Estimates use elapsed months and EMI.</p>
                    </article>;
                })}
            </div> : <div className="rounded-[24px] border border-dashed border-[#C9D3C1] bg-white px-6 py-12 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#E8F0E3] text-[#315B40]"><Wallet className="h-6 w-6" /></span>
                <h3 className="mt-4 text-lg font-semibold">No loans yet</h3>
                <p className="mx-auto mt-1 max-w-sm text-sm text-[#66685D]">Add a loan to track its principal, monthly installment and estimated repayment progress.</p>
                <button type="button" onClick={openAdd} className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#183D32] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#245342]"><Plus className="h-4 w-4" /> Add your first loan</button>
            </div> : <div className="overflow-hidden rounded-[24px] border border-[#E1E2D8] bg-white">
                <div className="border-b border-[#E1E2D8] bg-[#F5F7F1] px-5 py-4">
                    <h3 className="font-semibold">Payment history</h3>
                    <p className="mt-1 text-xs text-[#66685D]">Expense transactions containing “loan” or “EMI” in their details.</p>
                </div>
                {payments.length ? <div className="divide-y divide-[#EBEDE5]">{payments.map(tx => <div key={tx.id} className="flex items-center justify-between gap-3 px-5 py-4">
                    <div className="flex min-w-0 items-center gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#E8F0E3] text-[#315B40]"><ArrowUpRight className="h-4 w-4" /></span>
                        <div className="min-w-0"><p className="truncate text-sm font-semibold">{tx.title}</p><p className="mt-1 truncate text-xs text-[#66685D]">{tx.date} · {tx.account}</p></div>
                    </div>
                    <p className="shrink-0 text-sm font-semibold tabular-nums">−{formatSpacedINR(Math.abs(tx.amount))}</p>
                </div>)}</div> : <div className="px-6 py-12 text-center">
                    <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#E8F0E3] text-[#315B40]"><ReceiptIndianRupee className="h-5 w-5" /></span>
                    <p className="mt-3 font-semibold">No payments detected</p>
                    <p className="mt-1 text-sm text-[#66685D]">Loan and EMI expenses will appear here when recorded in transactions.</p>
                </div>}
            </div>}
        </section>

        <FormModal open={Boolean(removeTarget)} title="Remove loan?" subtitle="This removes the loan from your local tracker." icon={<Trash2 className="h-5 w-5" />} onClose={() => setRemoveTarget(null)}>
            <p className="text-sm text-[#66685D]">Remove {removeTarget?.name}? Your transactions will remain unchanged.</p>
            <div className="mt-5 flex justify-end gap-2">
                <button type="button" onClick={() => setRemoveTarget(null)} className="cursor-pointer rounded-xl border border-[#E1E2D8] px-4 py-2 text-sm font-semibold">Cancel</button>
                <button type="button" onClick={() => { if (removeTarget) { setLoans(prev => prev.filter(loan => loan.id !== removeTarget.id)); setRemoveTarget(null); toast.success("Loan removed."); } }} className="cursor-pointer rounded-xl bg-[#963D31] px-4 py-2 text-sm font-semibold text-white">Remove loan</button>
            </div>
        </FormModal>
        <FormModal open={showForm} title={editingId ? "Edit loan" : "Add loan"} subtitle="Enter the details of your loan or EMI." icon={<HandCoins className="h-5 w-5" />} onClose={closeForm}>
            <form onSubmit={save} className="space-y-4">
                <div><label htmlFor="loan-name" className={labelClass}>Loan name</label>
                    <input id="loan-name" required value={draft.name} onChange={e => setDraft(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Home loan" className={inputClass} /></div>
                <div className="grid gap-3 sm:grid-cols-2">
                    <div><label htmlFor="loan-principal" className={labelClass}>Principal amount</label>
                        <input id="loan-principal" type="number" min="0.01" step="any" required value={draft.principal} onChange={e => setDraft(p => ({ ...p, principal: e.target.value }))} placeholder="₹ 0" className={inputClass} /></div>
                    <div><label htmlFor="loan-emi" className={labelClass}>Monthly EMI</label>
                        <input id="loan-emi" type="number" min="0" step="any" value={draft.emi} onChange={e => setDraft(p => ({ ...p, emi: e.target.value }))} placeholder="₹ 0" className={inputClass} /></div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                    <div><label htmlFor="loan-months" className={labelClass}>Tenure (months)</label>
                        <input id="loan-months" type="number" min="0" step="1" value={draft.months} onChange={e => setDraft(p => ({ ...p, months: e.target.value }))} placeholder="0" className={inputClass} /></div>
                    <div><label htmlFor="loan-start" className={labelClass}>Start date</label>
                        <input id="loan-start" type="date" required value={draft.startDate} onChange={e => setDraft(p => ({ ...p, startDate: e.target.value }))} className={inputClass} /></div>
                </div>
                <div className="flex justify-end gap-2 pt-1">
                    <button type="button" onClick={closeForm} className="cursor-pointer rounded-xl border border-[#DDE3D8] px-4 py-2 text-sm font-semibold">Cancel</button>
                    <PrimaryActionButton type="submit">{editingId ? "Save changes" : "Add loan"}</PrimaryActionButton>
                </div>
            </form>
        </FormModal>
    </div>;
}
export default LoansPage;
