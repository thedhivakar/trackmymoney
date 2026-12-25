import React from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "../ui/PageHeader";
import { PrimaryActionButton } from "../ui/PrimaryActionButton";

export interface BillsHeaderProps {
    onAdd: () => void;
}

export const BillsHeader: React.FC<BillsHeaderProps> = ({ onAdd }) => (
    <PageHeader
        title="Recurring Expenses"
        subtitle="Stay ahead of bills, subscriptions, and upcoming payments."
        action={
            <PrimaryActionButton
                className="h-10 gap-2 shadow-[0_8px_20px_rgba(154,107,10,0.24)]"
                onClick={onAdd}
                icon={<Plus className="h-4 w-4" />}
            >
                Add payment
            </PrimaryActionButton>
        }
    />
);

export default BillsHeader;
