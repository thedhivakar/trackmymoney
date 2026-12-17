import React from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "../ui/PageHeader";
import { PrimaryActionButton } from "../ui/PrimaryActionButton";

export interface BillsHeaderProps {
    onAdd: () => void;
}

export const BillsHeader: React.FC<BillsHeaderProps> = ({ onAdd }) => (
    <PageHeader
        title={<>Bills &amp; Subscriptions</>}
        subtitle="Keep recurring payments and upcoming dues in one place."
        action={
            <PrimaryActionButton onClick={onAdd} icon={<Plus className="h-3.5 w-3.5" />}>
                Add bill
            </PrimaryActionButton>
        }
    />
);

export default BillsHeader;
