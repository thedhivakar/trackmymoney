import React, { useMemo } from "react";
import type { ColDef, ICellRendererParams } from "ag-grid-community";
import {
    Clock3,
    Pencil,
    Trash2,
    TrendingDown,
    TrendingUp,
} from "lucide-react";
import {
    ACCOUNT_TYPE_META,
    type AccountSummary,
    formatAccountActivity,
    formatAmount,
} from "./accountsUtils";
import { DataTableShell } from "../ui/DataTableShell";
import { Badge } from "../ui/batch/Badge";

export interface AccountTableProps {
    accounts: AccountSummary[];
    filteredCount: number;
    pageSize: number;
    currentPage: number;
    totalPages: number;
    onStartEdit: (account: AccountSummary) => void;
    onRemove: (account: AccountSummary) => void;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
    onClearFilters?: () => void;
}

export const AccountTable: React.FC<AccountTableProps> = ({
    accounts,
    filteredCount,
    pageSize,
    currentPage,
    totalPages,
    onStartEdit,
    onRemove,
    onPageChange,
    onPageSizeChange,
    onClearFilters,
}) => {
    const columnDefs = useMemo<ColDef<AccountSummary>[]>(
        () => [
            {
                headerName: "ACCOUNT",
                field: "name",
                minWidth: 230,
                flex: 1.5,
                wrapText: false,
                cellStyle: {
                    display: "flex",
                    alignItems: "center",
                    overflow: "hidden",
                },
                cellRenderer: (params: ICellRendererParams<AccountSummary>) => {
                    const row = params.data;
                    if (!row) return null;

                    return (
                        <div className="flex h-full w-full min-w-0 flex-col justify-center gap-1 overflow-hidden py-1">
                            <span className="block truncate text-[13px] font-semibold leading-5 text-[#1C1917]">
                                {row.name}
                            </span>
                            <span className="block truncate text-[11px] leading-4 text-[#78716C]">
                                {row.institution ||
                                    (row.manual ? "Manual account" : "Linked account")}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "TYPE",
                field: "type",
                minWidth: 125,
                flex: 0.85,
                cellRenderer: (params: ICellRendererParams<AccountSummary>) => {
                    const row = params.data;
                    if (!row) return null;

                    const meta = ACCOUNT_TYPE_META[row.type];
                    const label = row.type === "wallet" ? "UPI/Wallet" : meta.label;

                    return (
                        <div className="flex h-full items-center">
                            <Badge tone="gray" className="min-w-[92px] whitespace-nowrap">
                                {label}
                            </Badge>
                        </div>
                    );
                },
            },
            {
                headerName: "NET WORTH",
                field: "balance",
                minWidth: 145,
                flex: 1,
                cellRenderer: (params: ICellRendererParams<AccountSummary>) => {
                    const row = params.data;
                    if (!row) return null;

                    return (
                        <div className="flex h-full items-center">
                            <span
                                className={`whitespace-nowrap text-[13.5px] font-bold tabular-nums ${
                                    row.balance < 0
                                        ? "text-[#A3201A]"
                                        : "text-[#1C1917]"
                                }`}
                            >
                                {row.balance < 0 ? "-" : ""}
                                {formatAmount(Math.abs(row.balance))}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "MONEY IN",
                field: "totalIn",
                minWidth: 145,
                flex: 1,
                cellRenderer: (params: ICellRendererParams<AccountSummary>) => {
                    const row = params.data;
                    if (!row) return null;

                    return (
                        <div className="flex h-full items-center gap-1.5 whitespace-nowrap">
                            <TrendingUp className="h-3.5 w-3.5 shrink-0 text-[#0B4F3A]" />
                            <span className="whitespace-nowrap text-[12.5px] font-semibold tabular-nums text-[#0B4F3A]">
                                {formatAmount(row.totalIn)}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "MONEY OUT",
                field: "totalOut",
                minWidth: 145,
                flex: 1,
                cellRenderer: (params: ICellRendererParams<AccountSummary>) => {
                    const row = params.data;
                    if (!row) return null;

                    return (
                        <div className="flex h-full items-center gap-1.5 whitespace-nowrap">
                            <TrendingDown className="h-3.5 w-3.5 shrink-0 text-[#A3201A]" />
                            <span className="whitespace-nowrap text-[12.5px] font-semibold tabular-nums text-[#A3201A]">
                                {formatAmount(row.totalOut)}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "TRANSACTIONS",
                field: "transactionCount",
                minWidth: 125,
                flex: 0.8,
                cellRenderer: (params: ICellRendererParams<AccountSummary>) => {
                    const row = params.data;
                    if (!row) return null;

                    return (
                        <div className="flex h-full items-center">
                            <span className="whitespace-nowrap text-[12.5px] font-semibold tabular-nums text-[#57534E]">
                                {row.transactionCount}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "LAST ACTIVITY",
                field: "lastActivity",
                minWidth: 155,
                flex: 1,
                cellRenderer: (params: ICellRendererParams<AccountSummary>) => {
                    const row = params.data;
                    if (!row) return null;

                    return (
                        <div className="flex h-full items-center gap-1.5 whitespace-nowrap text-[12px] text-[#78716C]">
                            <Clock3 className="h-3.5 w-3.5 shrink-0" />
                            <span className="whitespace-nowrap">
                                {formatAccountActivity(row.lastActivity)}
                            </span>
                        </div>
                    );
                },
            },
            {
                colId: "actions",
                headerName: "",
                width: 92,
                minWidth: 92,
                maxWidth: 92,
                pinned: "right",
                sortable: false,
                filter: false,
                resizable: false,
                cellRenderer: (params: ICellRendererParams<AccountSummary>) => {
                    const row = params.data;
                    if (!row) return null;

                    const linked = row.transactionCount > 0;

                    return (
                        <div className="flex h-full items-center justify-center gap-1">
                            <button
                                type="button"
                                onClick={() => onStartEdit(row)}
                                aria-label={`Edit ${row.name}`}
                                title={`Edit ${row.name}`}
                                className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg text-[#9A6B0A] transition hover:bg-[#FDF3D7]"
                            >
                                <Pencil className="h-3.5 w-3.5" />
                            </button>

                            <button
                                type="button"
                                disabled={linked}
                                onClick={() => onRemove(row)}
                                aria-label={`Remove ${row.name}`}
                                title={
                                    linked
                                        ? "Accounts with transactions cannot be removed"
                                        : `Remove ${row.name}`
                                }
                                className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg text-[#A3201A] transition hover:bg-[#FBEAE8] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    );
                },
            },
        ],
        [onStartEdit, onRemove]
    );

    return (
        <DataTableShell<AccountSummary>
            rows={accounts}
            columnDefs={columnDefs}
            getRowId={(row) => row.id}
            filteredCount={filteredCount}
            pageSize={pageSize}
            currentPage={currentPage}
            totalPages={totalPages}
            entityLabel="accounts"
            emptyTitle="No accounts found"
            emptyDescription="Try a different type or add a new account."
            onClearFilters={onClearFilters}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
            autoFitColumns={false}
            showFooter={false}
        />
    );
};

export default AccountTable;
