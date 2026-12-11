import React, { useMemo, useState } from "react";
import type { Transaction } from "../types/finance";
import { AccountCard } from "../components/accounts/AccountCard";
import { AccountStatCards } from "../components/accounts/AccountStatCards";
import { AccountsBreakdown } from "../components/accounts/AccountsBreakdown";
import { AccountsEmptyState } from "../components/accounts/AccountsEmptyState";
import { AccountsHeader } from "../components/accounts/AccountsHeader";
import { AccountsTypeFilter } from "../components/accounts/AccountsTypeFilter";
import { AddAccountForm } from "../components/accounts/AddAccountForm";
import {
    ACCOUNT_TYPES,
    DEFAULT_ACCOUNTS_STORAGE_KEY,
    type AccountType,
    getAccountTotals,
    getAccountTypeSummaries,
} from "../components/accounts/accountsUtils";
import { useAccounts } from "../components/accounts/useAccounts";

export interface AccountsPageProps {
    transactions: Transaction[];
    storageKey?: string;
}

export const AccountsPage: React.FC<AccountsPageProps> = ({
    transactions,
    storageKey = DEFAULT_ACCOUNTS_STORAGE_KEY,
}) => {
    const {
        accounts,
        editingAccountId,
        startEdit,
        cancelEdit,
        createAccount,
        updateAccount,
        removeAccount,
    } = useAccounts(transactions, storageKey);

    const [showAddForm, setShowAddForm] = useState(false);
    const [typeFilter, setTypeFilter] = useState<AccountType | "all">("all");

    const totals = useMemo(() => getAccountTotals(accounts), [accounts]);
    const typeSummaries = useMemo(
        () => getAccountTypeSummaries(accounts),
        [accounts]
    );
    const typeCounts = useMemo(() => {
        const counts = {} as Record<AccountType, number>;
        for (const type of ACCOUNT_TYPES) counts[type] = 0;
        for (const account of accounts) counts[account.type] += 1;
        return counts;
    }, [accounts]);

    const filteredAccounts = useMemo(
        () =>
            typeFilter === "all"
                ? accounts
                : accounts.filter((account) => account.type === typeFilter),
        [accounts, typeFilter]
    );

    return (
        <div className="font-inter space-y-5 p-6 text-stone-900 sm:p-8">
            <AccountsHeader
                adding={showAddForm}
                onToggleAdd={() => setShowAddForm((prev) => !prev)}
            />

            <AccountStatCards totals={totals} />

            {showAddForm && <AddAccountForm onCreate={createAccount} />}

            <AccountsBreakdown items={typeSummaries} />

            {accounts.length === 0 ? (
                <AccountsEmptyState />
            ) : (
                <>
                    <AccountsTypeFilter
                        active={typeFilter}
                        total={accounts.length}
                        counts={typeCounts}
                        onChange={setTypeFilter}
                    />

                    {filteredAccounts.length === 0 ? (
                        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-6 text-center text-xs text-[#78716C]">
                            No accounts match this type.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {filteredAccounts.map((account) => (
                                <AccountCard
                                    key={account.id}
                                    account={account}
                                    isEditing={
                                        editingAccountId === account.id
                                    }
                                    onStartEdit={() => startEdit(account)}
                                    onCancelEdit={cancelEdit}
                                    onSaveEdit={(draft) =>
                                        updateAccount(account, draft)
                                    }
                                    onRemove={() => removeAccount(account)}
                                />
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default AccountsPage;
