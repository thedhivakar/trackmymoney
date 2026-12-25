import React from "react";
import { Download } from "lucide-react";
import { PageHeader } from "../ui/PageHeader";

interface ReportHeaderProps {
    exportDisabled: boolean;
    onExportCsv: () => void;
}

export const ReportHeader: React.FC<ReportHeaderProps> = ({
    exportDisabled,
    onExportCsv,
}) => {
    return (
        <PageHeader
            title="Reports & Analytics"
            subtitle="Track income, spending, and cash flow trends."
            className="gap-3"
            action={
                <button
                    type="button"
                    onClick={onExportCsv}
                    disabled={exportDisabled}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#9A6B0A] px-3.5 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(154,107,10,0.28)] transition hover:bg-[#855C09] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export CSV</span>
                </button>
            }
        />
    );
};
