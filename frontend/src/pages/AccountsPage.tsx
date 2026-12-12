import React, { useMemo, useState } from "react";
import { Landmark, Pencil } from "lucide-react";
import type { AuthUser, Transaction } from "../types/finance";
import { AccountCard } from "../components/accounts/AccountCard";
import { AccountEditForm } from "../components/accounts/AccountEditForm";
import { AccountStatCards } from "../components/accounts/AccountStatCards";
import { AccountsEmptyState } from "../components/accounts/AccountsEmptyState";
import { AccountsHeader } from "../components/accounts/AccountsHeader";
import { AddAccountForm } from "../components/accounts/AddAccountForm";
import {
    DEFAULT_ACCOUNTS_STORAGE_KEY,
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

    const totals = useMemo(() => getAccountTotals(accounts), [accounts]);

    const editingAccount = useMemo(
        () =>
            accounts.find((account) => account.id === editingAccountId) ?? null,
        [accounts, editingAccountId]
    );

    const displayName = user?.name?.trim() || user?.username?.trim();

    return (
        <div className="page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            <AccountsHeader onAdd={() => setShowAddForm(true)} />

            <AccountStatCards totals={totals} userName={displayName} />

            {accounts.length === 0 ? (
                <AccountsEmptyState />
            ) : (
                <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                    {accounts.map((account) => (
                        <AccountCard
                            key={account.id}
                            account={account}
                            onStartEdit={() => startEdit(account)}
                            onRemove={() => removeAccount(account)}
                        />
                    ))}
                </div>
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
