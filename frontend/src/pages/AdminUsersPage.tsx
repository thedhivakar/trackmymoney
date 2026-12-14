import React from "react";
import {
    AdminErrorBanner,
    AdminErrorState,
} from "../components/admin/AdminErrorState";
import { AdminHeader } from "../components/admin/AdminHeader";
import { AdminSkeleton } from "../components/admin/AdminSkeleton";
import { AdminUsersTable } from "../components/admin/AdminUsersTable";
import { useAdminOverview } from "../components/admin/useAdminOverview";

export const AdminUsersPage: React.FC = () => {
    const { data, loading, refreshing, error, refresh } = useAdminOverview();

    return (
        <div className="page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            <AdminHeader
                title="User directory"
                subtitle="Search every account, inspect roles and see how people use Track My Money."
                lastUpdated={data?.generatedAt}
                refreshing={refreshing}
                onRefresh={refresh}
            />

            {error && data && (
                <AdminErrorBanner error={error} onRetry={refresh} />
            )}

            {loading && !data ? (
                <AdminSkeleton />
            ) : error && !data ? (
                <AdminErrorState error={error} onRetry={refresh} />
            ) : data ? (
                <AdminUsersTable users={data.users} />
            ) : null}
        </div>
    );
};

export default AdminUsersPage;
