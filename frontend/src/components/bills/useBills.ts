import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
    DEFAULT_BILLS_STORAGE_KEY,
    addDays,
    getFrequencyDays,
    type BillDraft,
    type BillItem,
    loadManualBills,
    persistManualBills,
} from "./billsUtils";
import { parseDateToLocalDate, toDateInputValue } from "../transactions/transactionUtils";

export function useBills(storageKey = DEFAULT_BILLS_STORAGE_KEY) {
    const [bills, setBills] = useState<BillItem[]>(() =>
        loadManualBills(storageKey)
    );
    const [editingBillId, setEditingBillId] = useState<string | null>(null);

    useEffect(() => {
        const error = persistManualBills(storageKey, bills);
        if (error) {
            toast.error("Could not save bills", {
                id: "bills-storage-error",
                description: error,
            });
        }
    }, [bills, storageKey]);

    const startEdit = useCallback((bill: BillItem) => {
        setEditingBillId(bill.id);
    }, []);

    const cancelEdit = useCallback(() => {
        setEditingBillId(null);
    }, []);

    const createBill = useCallback((draft: BillDraft): boolean => {
        const title = draft.title.trim();
        if (!title) {
            toast.error("Name required", {
                description: "Enter a name for this bill or subscription.",
            });
            return false;
        }
        if (!Number.isFinite(draft.amount) || draft.amount <= 0) {
            toast.error("Invalid amount", {
                description: "Amount must be greater than zero.",
            });
            return false;
        }
        if (!draft.nextDue) {
            toast.error("Next due date required", {
                description: "Choose when the next payment is due.",
            });
            return false;
        }

        const created: BillItem = {
            id: `bill-${Date.now()}`,
            title,
            amount: Math.round(draft.amount),
            category: draft.category,
            account: draft.account.trim() || "Unspecified account",
            frequency: draft.frequency,
            nextDue: draft.nextDue,
            kind: draft.kind,
            notes: draft.notes?.trim() || undefined,
            source: "manual",
        };

        setBills((prev) => [created, ...prev]);
        toast.success("Bill added", {
            description: `${created.title} · ${created.frequency}`,
        });
        return true;
    }, []);

    const updateBill = useCallback(
        (billId: string, draft: BillDraft): boolean => {
            const title = draft.title.trim();
            if (!title) {
                toast.error("Name required", {
                    description: "Enter a name for this bill or subscription.",
                });
                return false;
            }
            if (!Number.isFinite(draft.amount) || draft.amount <= 0) {
                toast.error("Invalid amount", {
                    description: "Amount must be greater than zero.",
                });
                return false;
            }
            if (!draft.nextDue) {
                toast.error("Next due date required", {
                    description: "Choose when the next payment is due.",
                });
                return false;
            }

            setBills((prev) =>
                prev.map((bill) =>
                    bill.id === billId
                        ? {
                              ...bill,
                              title,
                              amount: Math.round(draft.amount),
                              category: draft.category,
                              account:
                                  draft.account.trim() ||
                                  "Unspecified account",
                              frequency: draft.frequency,
                              nextDue: draft.nextDue,
                              kind: draft.kind,
                              notes: draft.notes?.trim() || undefined,
                          }
                        : bill
                )
            );
            setEditingBillId(null);
            toast.success("Bill updated", { description: title });
            return true;
        },
        []
    );

    const removeBill = useCallback((billId: string) => {
        const target = bills.find((bill) => bill.id === billId);
        setBills((prev) => prev.filter((bill) => bill.id !== billId));
        setEditingBillId((prev) => (prev === billId ? null : prev));
        toast.success("Bill removed", {
            description: target?.title ?? "The bill has been deleted.",
        });
    }, [bills]);

    const markBillPaid = useCallback((billId: string) => {
        const today = new Date();
        const todayValue = toDateInputValue(today);
        setBills((prev) =>
            prev.map((bill) => {
                if (bill.id !== billId) return bill;
                const dueDate = parseDateToLocalDate(bill.nextDue) ?? today;
                const base = dueDate > today ? dueDate : today;
                const nextDue = addDays(base, getFrequencyDays(bill.frequency));
                return {
                    ...bill,
                    lastPaid: todayValue,
                    nextDue: toDateInputValue(nextDue),
                };
            })
        );
    }, []);

    return {
        bills,
        editingBillId,
        startEdit,
        cancelEdit,
        createBill,
        updateBill,
        removeBill,
        markBillPaid,
    };
}
