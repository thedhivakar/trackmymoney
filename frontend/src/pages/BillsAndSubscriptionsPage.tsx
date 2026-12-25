import React, { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { CalendarClock, Plus } from "lucide-react";
import type { Transaction } from "../types/finance";

import { AddBillForm } from "../components/bills/AddBillForm";
import { BillCard } from "../components/bills/BillCard";
import { BillSummaryStrip } from "../components/bills/BillSummaryStrip";
import { BillsHeader } from "../components/bills/BillsHeader";
import {
    type BillDraft,
    type BillItem,
    type BillKind,
    type BillStatus,
    deriveBillsFromTransactions,
    formatFrequency,
    getBillSummary,
    getBillStatus,
    isPaidThisMonth,
    normalizeBillTitle,
} from "../components/bills/billsUtils";
import { useBills } from "../components/bills/useBills";
import { FormModal } from "../components/ui/FormModal";
import { SearchInput } from "../components/ui/SearchInput";
import { SelectDropdown } from "../components/ui/SelectDropdown";
import { Toolbar } from "../components/ui/Toolbar";
import {
    formatMonthKey,
    formatSpacedINR,
    parseDateToLocalDate,
    toDateInputValue,
    toTimeInputValue,
} from "../components/transactions/transactionUtils";

export interface BillsAndSubscriptionsPageProps {
    transactions: Transaction[];
    onAddTransaction: (
        transaction: Omit<Transaction, "id">
    ) => Promise<Transaction | void> | Transaction | void;
    onReloadTransactions: () => Promise<void>;
    onSearchTransactions: (query: string) => void;
}

type KindFilter = "all" | BillKind;
type StatusFilter = "all" | "paid" | BillStatus;

const KIND_TABS: { id: KindFilter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "bill", label: "Bills" },
    { id: "subscription", label: "Subscriptions" },
    { id: "recurring", label: "Recurring" },
];

const STATUS_FILTERS: { id: StatusFilter; label: string }[] = [
    { id: "all", label: "All statuses" },
    { id: "overdue", label: "Overdue" },
    { id: "due-soon", label: "Due soon" },
    { id: "upcoming", label: "Upcoming" },
    { id: "paid", label: "Paid this month" },
];

export const BillsAndSubscriptionsPage: React.FC<
    BillsAndSubscriptionsPageProps
> = ({
    transactions,
    onAddTransaction,
    onReloadTransactions,
    onSearchTransactions,
}) => {
    const navigate = useNavigate();
    const [kindFilter, setKindFilter] = useState<KindFilter>("all");
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
    const [query, setQuery] = useState("");
    const [showAddForm, setShowAddForm] = useState(false);
    const [markingPaidId, setMarkingPaidId] = useState<string | null>(null);

    const {
        bills: manualBills,
        editingBillId,
        startEdit,
        cancelEdit,
        createBill,
        updateBill,
        removeBill,
        markBillPaid,
    } = useBills();

    const detectedBills = useMemo(
        () => deriveBillsFromTransactions(transactions ?? []),
        [transactions]
    );

    const allBills = useMemo(() => {
        const manualTitles = new Set(
            manualBills.map((bill) => normalizeBillTitle(bill.title))
        );
        const uniqueDetected = detectedBills.filter(
            (bill) => !manualTitles.has(normalizeBillTitle(bill.title))
        );
        return [...manualBills, ...uniqueDetected];
    }, [manualBills, detectedBills]);

    const accounts = useMemo(
        () =>
            Array.from(
                new Set(
                    (transactions ?? [])
                        .flatMap((tx) => [tx.account, tx.toAccount])
                        .filter((value): value is string => Boolean(value))
                )
            ),
        [transactions]
    );

    const summary = useMemo(() => getBillSummary(allBills), [allBills]);

    const kindCounts = useMemo(
        () => ({
            all: allBills.length,
            bill: allBills.filter((bill) => bill.kind === "bill").length,
            subscription: allBills.filter(
                (bill) => bill.kind === "subscription"
            ).length,
            recurring: allBills.filter((bill) => bill.kind === "recurring").length,
        }),
        [allBills]
    );

    const visibleBills = useMemo(() => {
        const search = query.trim().toLowerCase();

        return allBills
            .filter((bill) => {
                if (kindFilter !== "all" && bill.kind !== kindFilter)
                    return false;
                if (statusFilter === "paid") {
                    if (!isPaidThisMonth(bill)) return false;
                } else if (
                    statusFilter !== "all" &&
                    getBillStatus(bill) !== statusFilter
                ) {
                    return false;
                }
                if (!search) return true;
                return `${bill.title} ${bill.category} ${bill.account} ${bill.notes ?? ""}`
                    .toLowerCase()
                    .includes(search);
            })
            .sort((a, b) => {
                if (statusFilter === "paid") {
                    const paidA =
                        parseDateToLocalDate(a.lastPaid ?? "")?.getTime() ?? 0;
                    const paidB =
                        parseDateToLocalDate(b.lastPaid ?? "")?.getTime() ?? 0;
                    return paidB - paidA;
                }
                const dateA = parseDateToLocalDate(a.nextDue)?.getTime() ?? 0;
                const dateB = parseDateToLocalDate(b.nextDue)?.getTime() ?? 0;
                return dateA - dateB;
            });
    }, [allBills, kindFilter, statusFilter, query]);

    const editingBill = useMemo(
        () => manualBills.find((bill) => bill.id === editingBillId) ?? null,
        [manualBills, editingBillId]
    );

    const handleMarkPaid = useCallback(
        async (bill: BillItem) => {
            if (markingPaidId) return;
            setMarkingPaidId(bill.id);

            try {
                const today = new Date();
                await onAddTransaction({
                    date: toDateInputValue(today),
                    time: toTimeInputValue(today),
                    month: formatMonthKey(today),
                    title: bill.title,
                    subtitle: `${bill.kind === "subscription" ? "Subscription" : "Bill"} · ${formatFrequency(bill.frequency)}`,
                    category: bill.category,
                    account: bill.account,
                    amount: bill.amount,
                    type: "expense",
                    notes: bill.notes,
                    tags: ["recurring", bill.kind],
                });
                markBillPaid(bill.id);
                await onReloadTransactions();
                toast.success(`${bill.title} marked as paid`, {
                    description: formatSpacedINR(bill.amount),
                });
            } catch (error) {
                toast.error("Could not record payment", {
                    id: `bill-payment-${bill.id}`,
                    description:
                        error instanceof Error
                            ? error.message
                            : "Please try again.",
                });
            } finally {
                setMarkingPaidId(null);
            }
        },
        [markingPaidId, onAddTransaction, onReloadTransactions]
    );

    const handleViewTransactions = useCallback(
        (bill: BillItem) => {
            onSearchTransactions(bill.title);
            navigate("/transactions");
        },
        [navigate, onSearchTransactions]
    );

    const handleCreateBill = useCallback(
        (draft: BillDraft) => {
            const saved = createBill(draft);
            if (saved) setShowAddForm(false);
            return saved;
        },
        [createBill]
    );

    const handleUpdateBill = useCallback(
        (draft: BillDraft) => {
            if (!editingBill) return false;
            return updateBill(editingBill.id, draft);
        },
        [editingBill, updateBill]
    );

    const clearFilters = useCallback(() => {
        setKindFilter("all");
        setStatusFilter("all");
        setQuery("");
    }, []);

    return (
        <div className="page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            <div className="space-y-2">
                <BillsHeader onAdd={() => setShowAddForm(true)} />
                <BillSummaryStrip summary={summary} />
            </div>

            <Toolbar
                className="gap-3"
                left={
                    <div className="no-scrollbar inline-flex w-full max-w-full items-center overflow-x-auto rounded-full border border-[#EAE5DA] bg-white p-1 text-xs sm:w-auto">
                        {KIND_TABS.map((tab) => {
                            const active = kindFilter === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setKindFilter(tab.id)}
                                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                                        active
                                            ? "bg-[#FDF3D7] font-semibold text-[#9A6B0A]"
                                            : "text-[#78716C] hover:text-[#1C1917]"
                                    }`}
                                >
                                    <span>{tab.label}</span>
                                    <span
                                        className={`rounded-full px-1.5 py-0.5 text-[10.5px] tabular-nums ${
                                            active
                                                ? "bg-[#FCEBBE] text-[#9A6B0A]"
                                                : "bg-[#F5F2EB] text-[#78716C]"
                                        }`}
                                    >
                                        {kindCounts[tab.id]}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                }
                right={
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                        <SearchInput
                            value={query}
                            onChange={setQuery}
                            placeholder="Search bills..."
                            containerClassName="min-w-[180px] sm:min-w-[220px]"
                        />
                        <SelectDropdown
                            aria-label="Filter by status"
                            value={statusFilter}
                            onChange={(value) => setStatusFilter(value as StatusFilter)}
                            options={STATUS_FILTERS.map((option) => ({
                                value: option.id,
                                label: option.label,
                            }))}
                        />
                    </div>
                }
            />

            {allBills.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[#D9D2C4] bg-white px-6 py-12 text-center">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#F5F2EB] text-[#57534E]">
                        <CalendarClock className="h-5 w-5" />
                    </span>
                    <div>
                        <p className="text-sm font-semibold text-[#1C1917]">
                            No bills or subscriptions yet
                        </p>
                        <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-[#78716C]">
                            Add one manually, or mark recurring expenses in your
                            transactions and they will show up here
                            automatically.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowAddForm(true)}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-4 text-[11px] font-semibold text-[#9A6B0A] transition hover:bg-[#FCEBBE]"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        Add bill
                    </button>
                </div>
            ) : visibleBills.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[#D9D2C4] bg-white px-6 py-10 text-center">
                    <p className="text-sm font-semibold text-[#1C1917]">
                        No matching payments
                    </p>
                    <p className="max-w-sm text-xs leading-relaxed text-[#78716C]">
                        Try a different status or search term to see more bills.
                    </p>
                    <button
                        type="button"
                        onClick={clearFilters}
                        className="inline-flex h-8 cursor-pointer items-center rounded-full border border-[#EAE5DA] bg-white px-3.5 text-[11px] font-semibold text-[#57534E] transition hover:bg-[#F5F2EB]"
                    >
                        Clear filters
                    </button>
                </div>
            ) : (
                <section className="space-y-3">
                    <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2 2xl:grid-cols-3">
                    {visibleBills.map((bill) => (
                        <BillCard
                            key={bill.id}
                            bill={bill}
                            markingPaid={markingPaidId === bill.id}
                            onMarkPaid={(target) => void handleMarkPaid(target)}
                            onEdit={startEdit}
                            onRemove={(bill) => removeBill(bill.id)}
                            onViewTransactions={handleViewTransactions}
                        />
                    ))}
                    </div>
                </section>
            )}

            <FormModal
                open={showAddForm}
                title="Add bill or subscription"
                subtitle="Track a recurring payment and its next due date."
                icon={<CalendarClock className="h-5 w-5" />}
                onClose={() => setShowAddForm(false)}
            >
                <AddBillForm
                    accounts={accounts}
                    onSubmit={handleCreateBill}
                    onCancel={() => setShowAddForm(false)}
                />
            </FormModal>

            <FormModal
                open={Boolean(editingBill)}
                title="Edit bill"
                subtitle={
                    editingBill
                        ? `Update the details for ${editingBill.title}.`
                        : undefined
                }
                icon={<CalendarClock className="h-5 w-5" />}
                onClose={cancelEdit}
            >
                {editingBill && (
                    <AddBillForm
                        key={editingBill.id}
                        initialBill={editingBill}
                        accounts={accounts}
                        onSubmit={handleUpdateBill}
                        onCancel={cancelEdit}
                    />
                )}
            </FormModal>
        </div>
    );
};

export default BillsAndSubscriptionsPage;
