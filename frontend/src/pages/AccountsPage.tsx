import React, { useMemo, useState } from "react";
import { Landmark, Pencil } from "lucide-react";
import type { AuthUser, Transaction } from "../types/finance";
import { AccountEditForm } from "../components/accounts/AccountEditForm";
import {
    AccountFilterBar,
    type AccountTypeFilter,
} from "../components/accounts/AccountFilterBar";
import { AccountStatCards } from "../components/accounts/AccountStatCards";
import { AccountTable } from "../components/accounts/AccountTable";
import { AccountsEmptyState } from "../components/accounts/AccountsEmptyState";
import { AccountsHeader } from "../components/accounts/AccountsHeader";
import { AddAccountForm } from "../components/accounts/AddAccountForm";
import {
    ACCOUNT_TYPES,
    DEFAULT_ACCOUNTS_STORAGE_KEY,
    type AccountType,
    getAccountTotals,
} from "../components/accounts/accountsUtils";
import { useAccounts } from "../components/accounts/useAccounts";
import { FormModal } from "../components/ui/FormModal";

export interface AccountsPageProps {
    transactions: Transaction[];
    user?: AuthUser | null;
    storageKey?: string;
}

export const AccountsPage: React.FC<AccountsPageProps> = ({
    transactions,
    user,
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
    const [typeFilter, setTypeFilter] = useState<AccountTypeFilter>("all");
    const [pageSize, setPageSize] = useState(10);
    const [page, setPage] = useState(1);

    const totals = useMemo(() => getAccountTotals(accounts), [accounts]);

    const counts = useMemo(
        () =>
            ACCOUNT_TYPES.reduce(
                (acc, type) => {
                    acc[type] = accounts.filter(
                        (account) => account.type === type
                    ).length;
                    return acc;
                },
                {} as Record<AccountType, number>
            ),
        [accounts]
    );

    const activeTypeFilter: AccountTypeFilter =
        typeFilter !== "all" && counts[typeFilter] > 0 ? typeFilter : "all";

    const visibleAccounts = useMemo(
        () =>
            activeTypeFilter === "all"
                ? accounts
                : accounts.filter((account) => account.type === activeTypeFilter),
        [accounts, activeTypeFilter]
    );

    const totalPages = Math.max(1, Math.ceil(visibleAccounts.length / pageSize));
    const currentPage = Math.min(page, totalPages);

    const pageRows = useMemo(
        () =>
            visibleAccounts.slice(
                (currentPage - 1) * pageSize,
                (currentPage - 1) * pageSize + pageSize
            ),
        [visibleAccounts, currentPage, pageSize]
    );

    const editingAccount = useMemo(
        () =>
            accounts.find((account) => account.id === editingAccountId) ?? null,
        [accounts, editingAccountId]
    );

    const displayName = user?.name?.trim() || user?.username?.trim();

    const handleTypeFilterChange = (next: AccountTypeFilter) => {
        setTypeFilter(next);
        setPage(1);
    };

    const handlePageSizeChange = (size: number) => {
        setPageSize(size);
        setPage(1);
    };

    const clearFilters = () => {
        setTypeFilter("all");
        setPage(1);
    };

    return (
        <div className="page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            <AccountsHeader onAdd={() => setShowAddForm(true)} />

            {accounts.length === 0 ? (
                <AccountsEmptyState onAdd={() => setShowAddForm(true)} />
            ) : (
                <>
                    <AccountStatCards totals={totals} userName={displayName} />

                    {accounts.length > 1 && (
                        <AccountFilterBar
                            value={activeTypeFilter}
                            onChange={handleTypeFilterChange}
                            counts={counts}
                            totalCount={accounts.length}
                        />
                    )}

                    <AccountTable
                        accounts={pageRows}
                        filteredCount={visibleAccounts.length}
                        pageSize={pageSize}
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onStartEdit={startEdit}
                        onRemove={(account) => removeAccount(account)}
                        onPageChange={setPage}
                        onPageSizeChange={handlePageSizeChange}
                        onClearFilters={clearFilters}
                    />
                </>
            )}

            <FormModal
                open={showAddForm}
                title="Add account"
                subtitle="Track another bank, cash, wallet or card balance."
                icon={<Landmark className="h-5 w-5" />}
                onClose={() => setShowAddForm(false)}
            >
                <AddAccountForm
                    onCreate={(draft) => {
                        const created = createAccount(draft);
                        if (created) setShowAddForm(false);
                        return created;
                    }}
                    onCancel={() => setShowAddForm(false)}
                />
            </FormModal>

            <FormModal
                open={Boolean(editingAccount)}
                title="Edit account"
                subtitle={
                    editingAccount
                        ? `Update details for ${editingAccount.name}.`
                        : undefined
                }
                icon={<Pencil className="h-5 w-5" />}
                onClose={cancelEdit}
            >
                {editingAccount && (
                    <AccountEditForm
                        key={editingAccount.id}
                        account={editingAccount}
                        onCancel={cancelEdit}
                        onSubmit={(draft) =>
                            updateAccount(editingAccount, draft)
                        }
                    />
                )}
            </FormModal>
        </div>
    );
};

export default AccountsPage;
