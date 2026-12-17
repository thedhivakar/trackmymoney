import React from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "../ui/PageHeader";
import { PrimaryActionButton } from "../ui/PrimaryActionButton";

export interface AccountsHeaderProps {
    onAdd: () => void;
}

export const AccountsHeader: React.FC<AccountsHeaderProps> = ({ onAdd }) => (
    <PageHeader
        title="Accounts"
        subtitle="Every bank, cash, wallet and card balance in one view."
        action={
            <PrimaryActionButton onClick={onAdd} icon={<Plus className="h-3.5 w-3.5" />}>
                Add account
            </PrimaryActionButton>
        }
    />
);

export default AccountsHeader;

