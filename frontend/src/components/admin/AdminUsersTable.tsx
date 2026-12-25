import React, { useCallback, useMemo } from "react";
import { AgGridReact } from "ag-grid-react";
import {
    AllCommunityModule,
    ModuleRegistry,
    type ColDef,
    type ICellRendererParams,
    themeQuartz,
} from "ag-grid-community";
import { ShieldCheck, UserRound } from "lucide-react";
import type { AdminUserSummary } from "../../types/admin";
import {
    formatAdminDate,
    formatRelativeTime,
    getInitials,
    getUserStatus,
    roleMeta,
} from "./adminUtils";

ModuleRegistry.registerModules([AllCommunityModule]);

export interface AdminUsersTableProps {
    users: AdminUserSummary[];
}

const ROW_HEIGHT = 72;
const HEADER_HEIGHT = 44;

const adminGridTheme = themeQuartz.withParams({
    backgroundColor: "#FFFFFF",
    foregroundColor: "#1C1917",
    borderColor: "#EAE5DA",
    chromeBackgroundColor: "#FCFBF8",
    headerBackgroundColor: "#FCFBF8",
    headerTextColor: "#8C8475",
    oddRowBackgroundColor: "#FFFFFF",
    rowHoverColor: "#FCFAF5",
    selectedRowBackgroundColor: "#FDF9EE",
    rowBorder: { color: "#F3EFE7", width: 1, style: "solid" },
    headerRowBorder: { color: "#F0EBE0", width: 1, style: "solid" },
    columnBorder: { style: "solid", color: "transparent" },
    headerColumnBorder: { style: "solid", color: "transparent" },
    headerFontSize: 11,
    headerFontWeight: 700,
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
    fontSize: 12,
    spacing: 4,
    cellHorizontalPadding: 14,
    focusShadow: "none",
});

const getLastActiveValue = (user: AdminUserSummary): string | null =>
    user.lastLoginAt ?? user.lastTransactionAt ?? null;

const UserCell: React.FC<ICellRendererParams<AdminUserSummary>> = ({ data }) => {
    if (!data) return null;
    return (
        <div className="flex h-full items-center gap-3 leading-tight">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#F3EEE3] text-[11px] font-bold text-[#736E5E] ring-1 ring-[#EAE5DA]">
                {getInitials(data.name, data.username)}
            </span>
            <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-[#1C1917]">
                    {data.name}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-[#8C8475]">
                    @{data.username}
                    <span className="mx-1.5 text-[#D6D0C4]">·</span>
                    <span className="font-mono text-[10px] text-[#A8A29E]">
                        {data.id.slice(0, 8)}
                    </span>
                </p>
            </div>
        </div>
    );
};

const RoleCell: React.FC<ICellRendererParams<AdminUserSummary>> = ({ data }) => {
    if (!data) return null;
    const role = roleMeta[data.role];
    const RoleIcon = data.role === "admin" ? ShieldCheck : UserRound;
    return (
        <div className="flex h-full items-center">
            <span
                className={`inline-flex h-fit w-fit shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold leading-none ${role.badge}`}
            >
                <RoleIcon className="h-3 w-3 shrink-0" />
                {role.label}
            </span>
        </div>
    );
};

const StatusCell: React.FC<ICellRendererParams<AdminUserSummary>> = ({ data }) => {
    if (!data) return null;
    const status = getUserStatus(data.lastLoginAt);
    return (
        <div className="flex h-full items-center">
            <span
                className={`inline-flex h-fit w-fit shrink-0 items-center gap-1.5 rounded-full bg-[#F5F2EB] px-2.5 py-1 text-[10px] font-semibold leading-none ${status.textClass}`}
            >
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${status.dotClass}`} />
                {status.label}
            </span>
        </div>
    );
};

const DateCell: React.FC<
    ICellRendererParams<AdminUserSummary, string | null> & {
        mode?: "active" | "joined";
    }
> = ({ data, mode = "joined" }) => {
    if (!data) return null;
    const value = mode === "active" ? getLastActiveValue(data) : data.joinedAt;
    const primary =
        mode === "active" ? formatRelativeTime(value) : formatAdminDate(value);
    const secondary =
        mode === "active" ? formatAdminDate(value) : formatRelativeTime(value);
    return (
        <div className="flex h-full flex-col justify-center leading-tight">
            <p className="truncate text-[12px] font-medium text-[#44403C]">
                {primary}
            </p>
            <p className="mt-0.5 truncate text-[10px] text-[#A8A29E]">
                {secondary}
            </p>
        </div>
    );
};

export const AdminUsersTable: React.FC<AdminUsersTableProps> = ({ users }) => {
    const columnDefs = useMemo<ColDef<AdminUserSummary>[]>(
        () => [
            {
                headerName: "User",
                field: "name",
                minWidth: 260,
                flex: 1.8,
                cellRenderer: UserCell,
            },
            {
                headerName: "Role",
                field: "role",
                minWidth: 140,
                flex: 0.9,
                cellRenderer: RoleCell,
            },
            {
                headerName: "Status",
                minWidth: 165,
                flex: 1,
                cellRenderer: StatusCell,
            },
            {
                headerName: "Last activity",
                minWidth: 170,
                flex: 1.1,
                cellRenderer: (params: ICellRendererParams<AdminUserSummary>) => (
                    <DateCell {...params} mode="active" />
                ),
            },
            {
                headerName: "Joined",
                field: "joinedAt",
                minWidth: 165,
                flex: 1.1,
                cellRenderer: (params: ICellRendererParams<AdminUserSummary>) => (
                    <DateCell {...params} mode="joined" />
                ),
            },
        ],
        []
    );

    const defaultColDef = useMemo<ColDef<AdminUserSummary>>(
        () => ({
            resizable: true,
            suppressMovable: true,
            sortable: false,
            minWidth: 120,
        }),
        []
    );

    const getRowId = useCallback(
        (params: { data: AdminUserSummary }) => params.data.id,
        []
    );

    return (
        <section className="overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-2xs">
            <div className="ag-theme-quartz w-full">
                <AgGridReact<AdminUserSummary>
                    rowData={users}
                    columnDefs={columnDefs}
                    defaultColDef={defaultColDef}
                    theme={adminGridTheme}
                    domLayout="autoHeight"
                    rowHeight={ROW_HEIGHT}
                    headerHeight={HEADER_HEIGHT}
                    suppressCellFocus
                    animateRows={false}
                    getRowId={getRowId}
                    overlayNoRowsTemplate="<span style='color:#78716C;font-size:12px;'>No users found.</span>"
                />
            </div>
        </section>
    );
};

export default AdminUsersTable;
