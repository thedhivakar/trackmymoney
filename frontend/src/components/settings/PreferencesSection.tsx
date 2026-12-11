import React from "react";
import { BellRing, Coins, Table2, Target } from "lucide-react";
import {
    CURRENCY_OPTIONS,
    type CurrencyCode,
    type DevicePreferences,
} from "./settingsUtils";

export interface PreferencesSectionProps {
    preferences: DevicePreferences;
    onChange: <K extends keyof DevicePreferences>(
        key: K,
        value: DevicePreferences[K]
    ) => void;
}

interface ToggleSwitchProps {
    id: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
    id,
    checked,
    onChange,
}) => (
    <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5.5 w-10 shrink-0 cursor-pointer items-center rounded-full transition ${
            checked ? "bg-[#9A6B0A]" : "bg-[#E3DED2]"
        }`}
    >
        <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition ${
                checked ? "translate-x-5.5" : "translate-x-1"
            }`}
        />
    </button>
);

interface PreferenceRowProps {
    icon: React.ReactNode;
    title: string;
    description: string;
    control: React.ReactNode;
    htmlFor?: string;
}

const PreferenceRow: React.FC<PreferenceRowProps> = ({
    icon,
    title,
    description,
    control,
    htmlFor,
}) => (
    <div className="flex items-center justify-between gap-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#FDF3D7] text-[#9A6B0A]">
                {icon}
            </span>
            <label htmlFor={htmlFor} className="min-w-0">
                <p className="text-xs font-medium text-[#1C1917]">{title}</p>
                <p className="mt-0.5 text-[10.5px] text-[#78716C]">
                    {description}
                </p>
            </label>
        </div>
        {control}
    </div>
);

export const PreferencesSection: React.FC<PreferencesSectionProps> = ({
    preferences,
    onChange,
}) => (
    <div className="divide-y divide-[#EFECE4]">
        <PreferenceRow
            icon={<Coins className="h-4 w-4" />}
            title="Currency display"
            description="Preferred currency for amounts"
            htmlFor="settings-currency"
            control={
                <select
                    id="settings-currency"
                    value={preferences.currency}
                    onChange={(e) =>
                        onChange("currency", e.target.value as CurrencyCode)
                    }
                    className="h-9 cursor-pointer rounded-xl border border-[#EAE5DA] bg-white px-2.5 text-xs font-medium text-[#1C1917] focus:border-[#9A6B0A] focus:outline-none"
                >
                    {CURRENCY_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.symbol} {option.value} · {option.label}
                        </option>
                    ))}
                </select>
            }
        />

        <PreferenceRow
            icon={<Table2 className="h-4 w-4" />}
            title="Compact tables"
            description="Show denser rows in transaction lists"
            htmlFor="settings-compact"
            control={
                <ToggleSwitch
                    id="settings-compact"
                    checked={preferences.compactTables}
                    onChange={(checked) => onChange("compactTables", checked)}
                />
            }
        />

        <PreferenceRow
            icon={<BellRing className="h-4 w-4" />}
            title="Budget alerts"
            description="Notify when spending nears a budget"
            htmlFor="settings-budget-alerts"
            control={
                <ToggleSwitch
                    id="settings-budget-alerts"
                    checked={preferences.budgetAlerts}
                    onChange={(checked) => onChange("budgetAlerts", checked)}
                />
            }
        />

        <PreferenceRow
            icon={<Target className="h-4 w-4" />}
            title="Goal milestones"
            description="Celebrate progress on savings goals"
            htmlFor="settings-goal-milestones"
            control={
                <ToggleSwitch
                    id="settings-goal-milestones"
                    checked={preferences.goalMilestones}
                    onChange={(checked) => onChange("goalMilestones", checked)}
                />
            }
        />
    </div>
);

export default PreferencesSection;
