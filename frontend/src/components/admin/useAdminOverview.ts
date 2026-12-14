import { useCallback, useEffect, useState } from "react";
import type { AdminOverview } from "../../types/admin";
import { adminApi } from "../../services/adminApi";

const getErrorMessage = (err: unknown): string =>
    err instanceof Error
        ? err.message
        : "Unable to load the administrator overview.";

export const useAdminOverview = () => {
    const [data, setData] = useState<AdminOverview | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let active = true;

        adminApi
            .overview()
            .then((overview) => {
                if (!active) return;
                setData(overview);
                setError(null);
            })
            .catch((err) => {
                if (active) setError(getErrorMessage(err));
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const refresh = useCallback(async () => {
        setRefreshing(true);
        setError(null);

        try {
            const overview = await adminApi.overview();
            setData(overview);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setRefreshing(false);
        }
    }, []);

    return {
        data,
        loading,
        refreshing,
        error,
        refresh,
    };
};
