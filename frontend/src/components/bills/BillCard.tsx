import React from "react";
import {
    ArrowRight,
    Check,
    Clock3,
    Pencil,
    ReceiptText,
    Repeat,
    Trash2,
    AlertTriangle,
} from "lucide-react";
import {
    BILL_STATUS_LABELS,
    type BillItem,
    type BillStatus,
    formatFrequency,
    getBillStatus,
    isPaidThisMonth,
} from "./billsUtils";
import {
    CATEGORY_META,
    formatDisplayDate,
    formatSpacedINR,
} from "../transactions/transactionUtils";
import { Badge } from "../ui/batch/Badge";

export interface BillCardProps {
    bill: BillItem;
    markingPaid: boolean;
    onMarkPaid: (bill: BillItem) => void;
    onEdit: (bill: BillItem) => void;
    onRemove: (bill: BillItem) => void;
    onViewTransactions: (bill: BillItem) => void;
}

const STATUS_CLASSES: Record<BillStatus, string> = {
    overdue: "border-[#F0C4C0] bg-[#FBEAE8] text-[#A3201A]",
    "due-soon": "border-[#E7E2D8] bg-[#F5F2EB] text-[#57534E]",
    upcoming: "border-[#E7E2D8] bg-[#F5F2EB] text-[#57534E]",
};

const StatusIcon: React.FC<{ status: BillStatus }> = ({ status }) => {
    if (status === "overdue") return <AlertTriangle className="h-3 w-3" />;
    if (status === "due-soon") return <Clock3 className="h-3 w-3" />;
    return <Check className="h-3 w-3" />;
};

export const BillCard: React.FC<BillCardProps> = ({
    bill,
    markingPaid,
    onMarkPaid,
    onEdit,
    onRemove,
    onViewTransactions,
}) => {
    const status = getBillStatus(bill);
    const paidThisMonth = isPaidThisMonth(bill);
    const categoryMeta = CATEGORY_META[bill.category];
    const Icon = bill.kind === "subscription" ? Repeat : ReceiptText;

    return (
        <div className="flex flex-col rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-2xs transition hover:border-[#E0D9C9] hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                    <span
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                            bill.kind === "subscription"
                                ? "bg-[#F5F2EB] text-[#57534E]"
                                : "bg-[#FBEAE8] text-[#A3201A]"
                        }`}
                    >
                        <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-[#1C1917]">
                            {bill.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${categoryMeta?.badge ?? "border-[#E7E2D8] bg-[#F5F2EB] text-[#57534E]"}`}
                            >
                                {bill.category}
                            </span>
                            <span className="rounded-full border border-[#E7E2D8] bg-[#F5F2EB] px-2 py-0.5 text-[10px] font-medium text-[#57534E]">
                                {bill.kind === "subscription"
                                    ? "Subscription"
                                    : bill.kind === "recurring"
                                      ? "Recurring"
                                      : "Bill"}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="shrink-0 text-right">
                    <p className="text-[15px] font-bold tracking-tight tabular-nums text-[#1C1917]">
                        {formatSpacedINR(bill.amount)}
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-[#A8A29E]">
                        {formatFrequency(bill.frequency)}
                    </p>
                </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
                <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10.5px] font-semibold ${STATUS_CLASSES[status]}`}
                >
                    <StatusIcon status={status} />
                    {BILL_STATUS_LABELS[status]}
                </span>
                {paidThisMonth && (
                    <Badge tone="green" className="gap-1 text-[10.5px] font-semibold">
                        <Check className="h-3 w-3" />
                        Paid this month
                    </Badge>
                )}
                {bill.source === "detected" && (
                    <span className="text-[10px] text-[#A8A29E]">
                        From {bill.occurrences ?? 1} transaction
                        {(bill.occurrences ?? 1) === 1 ? "" : "s"}
                    </span>
                )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#F1EDE3] pt-3 text-[11px]">
                <div>
                    <p className="text-[#A8A29E]">Next due</p>
                    <p className="mt-0.5 font-medium text-[#57534E]">
                        {formatDisplayDate(bill.nextDue)}
                    </p>
                </div>
                <div>
                    <p className="text-[#A8A29E]">Account</p>
                    <p className="mt-0.5 truncate font-medium text-[#57534E]">
                        {bill.account}
                    </p>
                </div>
                {bill.lastPaid && (
                    <div>
                        <p className="text-[#A8A29E]">Last paid</p>
                        <p className="mt-0.5 font-medium text-[#57534E]">
                            {formatDisplayDate(bill.lastPaid)}
                        </p>
                    </div>
                )}
                {bill.notes && (
                    <div className="col-span-2">
                        <p className="text-[#A8A29E]">Notes</p>
                        <p className="mt-0.5 line-clamp-2 font-medium text-[#57534E]">
                            {bill.notes}
                        </p>
                    </div>
                )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#F1EDE3] pt-3">
                <button
                    type="button"
                    disabled={markingPaid}
                    onClick={() => onMarkPaid(bill)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-3.5 text-[11px] font-semibold text-[#9A6B0A] transition hover:bg-[#FCEBBE] disabled:opacity-50"
                >
                    {markingPaid ? (
                        <Clock3 className="h-3.5 w-3.5 animate-pulse" />
                    ) : (
                        <Check className="h-3.5 w-3.5" />
                    )}
                    {markingPaid ? "Saving..." : "Mark paid"}
                </button>
                <button
                    type="button"
                    onClick={() => onViewTransactions(bill)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-[#EAE5DA] bg-white px-3 text-[11px] font-semibold text-[#57534E] transition hover:bg-[#F5F2EB]"
                >
                    View transactions
                    <ArrowRight className="h-3 w-3" />
                </button>
                <div className="ml-auto flex items-center gap-1">
                    {bill.source === "manual" && (
                        <>
                            <button
                                type="button"
                                onClick={() => onEdit(bill)}
                                aria-label={`Edit ${bill.title}`}
                                className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-[#78716C] transition hover:bg-[#F5F2EB] hover:text-[#1C1917]"
                            >
                                <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => onRemove(bill)}
                                aria-label={`Remove ${bill.title}`}
                                className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-[#A3201A] transition hover:bg-[#FBEAE8]"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BillCard;
