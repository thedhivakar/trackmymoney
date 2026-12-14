import React, { useMemo, useState } from "react";
import { Landmark, Pencil, Search } from "lucide-react";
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
    const [query, setQuery] = useState("");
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

    const normalizedQuery = query.trim().toLowerCase();

    const visibleAccounts = useMemo(() => {
        const byType =
            activeTypeFilter === "all"
                ? accounts
                : accounts.filter(
                      (account) => account.type === activeTypeFilter
                  );

        if (!normalizedQuery) return byType;

        return byType.filter((account) =>
            `${account.name} ${account.institution ?? ""} ${account.type}`
                .toLowerCase()
                .includes(normalizedQuery)
        );
    }, [accounts, activeTypeFilter, normalizedQuery]);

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

    const handleQueryChange = (value: string) => {
        setQuery(value);
        setPage(1);
    };

    const handlePageSizeChange = (size: number) => {
        setPageSize(size);
        setPage(1);
    };

    const clearFilters = () => {
        setTypeFilter("all");
        setQuery("");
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

                    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                        {accounts.length > 1 && (
                            <AccountFilterBar
                                value={activeTypeFilter}
                                onChange={handleTypeFilterChange}
                                counts={counts}
                                totalCount={accounts.length}
                                visibleCount={visibleAccounts.length}
                            />
                        )}

                        <div className="relative w-full sm:w-auto">
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#A8A29E]" />
                            <input
                                type="text"
                                value={query}
                                onChange={(event) =>
                                    handleQueryChange(event.target.value)
                                }
                                placeholder="Search accounts..."
                                className="h-9 w-full rounded-xl border border-[#EAE5DA] bg-white pr-3 pl-8 text-xs text-stone-800 placeholder-[#A8A29E] focus:border-[#9A6B0A] focus:outline-none sm:w-52"
                            />
                        </div>
                    </div>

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
