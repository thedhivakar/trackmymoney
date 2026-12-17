import React from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "../ui/PageHeader";
import { PrimaryActionButton } from "../ui/PrimaryActionButton";

export interface BudgetsHeaderProps {
    onAdd: () => void;
}

export const BudgetsHeader: React.FC<BudgetsHeaderProps> = ({ onAdd }) => (
    <PageHeader
        title="Budgets"
        subtitle="Set monthly limits and keep every category in check."
        action={
            <PrimaryActionButton onClick={onAdd} icon={<Plus className="h-3.5 w-3.5" />}>
                Add Budget
            </PrimaryActionButton>
        }
    />
);

export default BudgetsHeader;
