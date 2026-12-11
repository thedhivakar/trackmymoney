import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import type { Transaction } from "../../types/finance";
import {
    DEFAULT_ACCOUNTS_STORAGE_KEY,
    type AccountDraft,
    type AccountSummary,
    ACCOUNT_TYPES,
    buildAccountSummaries,
    inferAccountType,
    loadStoredAccounts,
    makeAccountId,
    normalizeAccountName,
    persistStoredAccounts,
    type StoredAccount,
} from "./accountsUtils";

const cleanName = (name: string): string =>
    name.trim().replace(/\s+/g, " ");

export function useAccounts(
    transactions: Transaction[],
    storageKey: string = DEFAULT_ACCOUNTS_STORAGE_KEY
) {
    const [storedAccounts, setStoredAccounts] = useState<StoredAccount[]>(() =>
        loadStoredAccounts(storageKey)
    );
    const [editingAccountId, setEditingAccountId] = useState<string | null>(
        null
    );

    const summaries = useMemo(
        () => buildAccountSummaries(storedAccounts, transactions),
        [storedAccounts, transactions]
    );

    useEffect(() => {
        const error = persistStoredAccounts(storageKey, storedAccounts);
        if (error) {
            toast.error("Could not save accounts", {
                id: "accounts-storage-error",
                description: error,
            });
        }
    }, [storedAccounts, storageKey]);

    const startEdit = useCallback((account: AccountSummary) => {
        setEditingAccountId(account.id);
    }, []);

    const cancelEdit = useCallback(() => {
        setEditingAccountId(null);
    }, []);

    const createAccount = useCallback(
        (draft: AccountDraft): boolean => {
            const name = cleanName(draft.name);
            if (!name) {
                toast.error("Account name required", {
                    description: "Give this account a name.",
                });
                return false;
            }

            const key = normalizeAccountName(name);
            if (
                summaries.some(
                    (account) => normalizeAccountName(account.name) === key
                )
            ) {
                toast.error("Account already exists", {
                    description: `${name} is already in your accounts list.`,
                });
                return false;
            }

            const openingBalance = Number(draft.openingBalance);
            if (!Number.isFinite(openingBalance)) {
                toast.error("Invalid opening balance", {
                    description: "Enter a valid number for the balance.",
                });
                return false;
            }

            const account: StoredAccount = {
                id: makeAccountId(name),
                name,
                type: ACCOUNT_TYPES.includes(draft.type)
                    ? draft.type
                    : inferAccountType(name),
                institution: draft.institution?.trim() || undefined,
                openingBalance: Math.round(openingBalance),
            };

            setStoredAccounts((prev) => [account, ...prev]);
            toast.success("Account added", {
                description: `${account.name} is ready to track.`,
            });
            return true;
        },
        [summaries]
    );

    const updateAccount = useCallback(
        (summary: AccountSummary, draft: AccountDraft): boolean => {
            const name = cleanName(draft.name);
            if (!name) {
                toast.error("Account name required", {
                    description: "Give this account a name.",
                });
                return false;
            }

            const nextKey = normalizeAccountName(name);
            const currentKey = normalizeAccountName(summary.name);

            if (summary.transactionCount > 0 && nextKey !== currentKey) {
                toast.error("Cannot rename a linked account", {
                    description:
                        "Accounts with transactions keep their original name so balances stay correct.",
                });
                return false;
            }

            if (
                summaries.some(
                    (account) =>
                        account.id !== summary.id &&
                        normalizeAccountName(account.name) === nextKey
                )
            ) {
                toast.error("Account already exists", {
                    description: `${name} is already in your accounts list.`,
                });
                return false;
            }

            const openingBalance = Number(draft.openingBalance);
            if (!Number.isFinite(openingBalance)) {
                toast.error("Invalid opening balance", {
                    description: "Enter a valid number for the balance.",
                });
                return false;
            }

            const next: StoredAccount = {
                id: summary.id || makeAccountId(name),
                name,
                type: ACCOUNT_TYPES.includes(draft.type)
                    ? draft.type
                    : summary.type,
                institution: draft.institution?.trim() || undefined,
                openingBalance: Math.round(openingBalance),
            };

            setStoredAccounts((prev) => {
                const index = prev.findIndex(
                    (account) =>
                        account.id === summary.id ||
                        normalizeAccountName(account.name) === currentKey
                );

                if (index === -1) return [next, ...prev];
                const copy = [...prev];
                copy[index] = next;
                return copy;
            });
            setEditingAccountId(null);
            toast.success("Account updated", { description: next.name });
            return true;
        },
        [summaries]
    );

    const removeAccount = useCallback(
        (summary: AccountSummary): boolean => {
            if (summary.transactionCount > 0) {
                toast.error("Account has transactions", {
                    description:
                        "Delete or reassign its transactions before removing this account.",
                });
                return false;
            }

            setStoredAccounts((prev) =>
                prev.filter(
                    (account) =>
                        account.id !== summary.id &&
                        normalizeAccountName(account.name) !==
                            normalizeAccountName(summary.name)
                )
            );
            setEditingAccountId((prev) =>
                prev === summary.id ? null : prev
            );
            toast.success("Account removed", {
                description: summary.name,
            });
            return true;
        },
        []
    );

    return {
        accounts: summaries,
        editingAccountId,
        startEdit,
        cancelEdit,
        createAccount,
        updateAccount,
        removeAccount,
    };
}
