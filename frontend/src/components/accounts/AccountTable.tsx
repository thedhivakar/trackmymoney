import React, { useMemo } from "react";
import type { ColDef, ICellRendererParams } from "ag-grid-community";
import {
    ArrowDownLeft,
    ArrowUpRight,
    Clock3,
    Pencil,
    Trash2,
} from "lucide-react";
import {
    ACCOUNT_TYPE_META,
    type AccountSummary,
    formatAccountActivity,
    formatSpacedINR,
} from "./accountsUtils";
import { DataTableShell } from "../ui/DataTableShell";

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
                minWidth: 210,
                flex: 1.5,
                cellRenderer: (params: ICellRendererParams<AccountSummary>) => {
                    const row = params.data;
                    if (!row) return null;
                    const meta = ACCOUNT_TYPE_META[row.type];
                    const Icon = meta.icon;

                    return (
                        <div className="flex h-full items-center gap-2.5">
                            <span
                                className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${meta.iconBox}`}
                            >
                                <Icon className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                                <span className="block truncate text-[13px] font-semibold text-[#1C1917]">
                                    {row.name}
                                </span>
                                <span className="block truncate text-[11px] text-[#78716C]">
                                    {row.institution ||
                                        (row.manual ? "Manual account" : "Linked account")}
                                </span>
                            </div>
                        </div>
                    );
                },
            },
            {
                headerName: "TYPE",
                field: "type",
                minWidth: 130,
                flex: 0.9,
                cellRenderer: (params: ICellRendererParams<AccountSummary>) => {
                    const row = params.data;
                    if (!row) return null;
                    const meta = ACCOUNT_TYPE_META[row.type];

                    return (
                        <div className="flex h-full items-center">
                            <span
                                className={`inline-flex min-w-[104px] items-center justify-center rounded-full border px-2.5 py-1 text-[11px] font-medium leading-none ${meta.badge}`}
                            >
                                {meta.label}
                            </span>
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
                                className={`text-[13.5px] font-bold tabular-nums ${
                                    row.balance < 0
                                        ? "text-[#A3201A]"
                                        : "text-[#0B4F3A]"
                                }`}
                            >
                                {row.balance < 0 ? "-" : ""}
                                {formatSpacedINR(Math.abs(row.balance))}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "MONEY IN",
                field: "totalIn",
                minWidth: 130,
                flex: 0.9,
                cellRenderer: (params: ICellRendererParams<AccountSummary>) => {
                    const row = params.data;
                    if (!row) return null;

                    return (
                        <div className="flex h-full items-center gap-1.5">
                            <ArrowDownLeft className="h-3.5 w-3.5 shrink-0 text-[#0B4F3A]" />
                            <span className="text-[12.5px] font-semibold tabular-nums text-[#0B4F3A]">
                                {formatSpacedINR(row.totalIn)}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "MONEY OUT",
                field: "totalOut",
                minWidth: 130,
                flex: 0.9,
                cellRenderer: (params: ICellRendererParams<AccountSummary>) => {
                    const row = params.data;
                    if (!row) return null;

                    return (
                        <div className="flex h-full items-center gap-1.5">
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#A3201A]" />
                            <span className="text-[12.5px] font-semibold tabular-nums text-[#A3201A]">
                                {formatSpacedINR(row.totalOut)}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "TRANSACTIONS",
                field: "transactionCount",
                minWidth: 120,
                flex: 0.8,
                cellRenderer: (params: ICellRendererParams<AccountSummary>) => {
                    const row = params.data;
                    if (!row) return null;

                    return (
                        <span className="text-[12.5px] font-semibold tabular-nums text-[#57534E]">
                            {row.transactionCount}
                        </span>
                    );
                },
            },
            {
                headerName: "LAST ACTIVITY",
                field: "lastActivity",
                minWidth: 145,
                flex: 1,
                cellRenderer: (params: ICellRendererParams<AccountSummary>) => {
                    const row = params.data;
                    if (!row) return null;

                    return (
                        <div className="flex h-full items-center gap-1.5 text-[12px] text-[#78716C]">
                            <Clock3 className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">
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
                                className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-[#9A6B0A] transition hover:bg-[#FDF3D7]"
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
                                className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-[#A3201A] transition hover:bg-[#FBEAE8] disabled:cursor-not-allowed disabled:opacity-40"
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
            emptyDescription="Try a different type or search term, or add a new account."
            onClearFilters={onClearFilters}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
        />
    );
};

export default AccountTable;
