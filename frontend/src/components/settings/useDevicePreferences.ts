import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
    DEFAULT_DEVICE_PREFERENCES,
    getDevicePreferencesKey,
    loadDevicePreferences,
    persistDevicePreferences,
    type DevicePreferences,
} from "./settingsUtils";

const PREFERENCE_LABELS: Record<keyof DevicePreferences, string> = {
    currency: "Currency display",
    compactTables: "Compact tables",
    budgetAlerts: "Budget alerts",
    goalMilestones: "Goal milestones",
};

export function useDevicePreferences(userIdentifier: string) {
    const storageKey = useMemo(
        () => getDevicePreferencesKey(userIdentifier),
        [userIdentifier]
    );

    const [preferences, setPreferences] = useState<DevicePreferences>(() =>
        loadDevicePreferences(storageKey)
    );

    useEffect(() => {
        const error = persistDevicePreferences(storageKey, preferences);
        if (error) {
            toast.error("Could not save preferences", {
                id: "settings-pref-error",
                description: error,
            });
        }
    }, [preferences, storageKey]);

    const updatePreference = useCallback(
        <K extends keyof DevicePreferences>(
            key: K,
            value: DevicePreferences[K]
        ) => {
            if (preferences[key] === value) return;

            setPreferences((prev) => ({ ...prev, [key]: value }));
            toast.success("Preference updated", {
                id: "settings-pref",
                description: `${PREFERENCE_LABELS[key]} saved on this device.`,
            });
        },
        [preferences]
    );

    const resetPreferences = useCallback(() => {
        setPreferences(DEFAULT_DEVICE_PREFERENCES);
        toast.info("Preferences reset", {
            id: "settings-pref",
            description: "Device preferences are back to their defaults.",
        });
    }, []);

    return { preferences, updatePreference, resetPreferences };
}
