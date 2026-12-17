import React from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "../ui/PageHeader";
import { PrimaryActionButton } from "../ui/PrimaryActionButton";

export interface GoalsHeaderProps {
    onAdd: () => void;
}

export const GoalsHeader: React.FC<GoalsHeaderProps> = ({ onAdd }) => (
    <PageHeader
        title="Goals"
        subtitle="Turn plans into milestones and watch your savings grow."
        action={
            <PrimaryActionButton onClick={onAdd} icon={<Plus className="h-3.5 w-3.5" />}>
                New goal
            </PrimaryActionButton>
        }
    />
);

export default GoalsHeader;
