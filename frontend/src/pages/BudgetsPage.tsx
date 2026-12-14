import React, { useMemo, useState } from "react";
import { Pencil, Search, Wallet } from "lucide-react";
import type { Transaction, TransactionCategory } from "../types/finance";
import { AddBudgetForm } from "../components/budgets/AddBudgetForm";
import { BudgetEditForm } from "../components/budgets/BudgetEditForm";
import { BudgetStatCards } from "../components/budgets/BudgetStatCards";
import { BudgetTable, type BudgetTableRow } from "../components/budgets/BudgetTable";
import { BudgetsEmptyState } from "../components/budgets/BudgetsEmptyState";
import { BudgetUnbudgeted } from "../components/budgets/BudgetUnbudgeted";
import { BudgetsHeader } from "../components/budgets/BudgetsHeader";
import {
    BUDGETABLE_CATEGORIES,
    DEFAULT_BUDGETS_STORAGE_KEY,
    getBudgetProgress,
    getBudgetStats,
    getCurrentMonthLabel,
    getMonthlySpendingByCategory,
    getUnbudgetedSpending,
} from "../components/budgets/budgetsUtils";
import { useBudgets } from "../components/budgets/useBudgets";
import { FormModal } from "../components/ui/FormModal";

export interface BudgetsPageProps {
    transactions: Transaction[];
    storageKey?: string;
}

export const BudgetsPage: React.FC<BudgetsPageProps> = ({
    transactions,
    storageKey = DEFAULT_BUDGETS_STORAGE_KEY,
}) => {
    const {
        budgets,
        editingBudgetId,
        startEdit,
        cancelEdit,
        createBudget,
        updateBudget,
        removeBudget,
    } = useBudgets(storageKey);

    const [showAddForm, setShowAddForm] = useState(false);
    const [suggestedCategory, setSuggestedCategory] =
        useState<TransactionCategory | null>(null);
    const [query, setQuery] = useState("");
    const [categoryFilter, setCategoryFilter] = useState<
        "all" | TransactionCategory
    >("all");
    const [pageSize, setPageSize] = useState(10);
    const [page, setPage] = useState(1);

    const spending = useMemo(
        () => getMonthlySpendingByCategory(transactions),
        [transactions]
    );
    const stats = useMemo(
        () => getBudgetStats(budgets, spending),
        [budgets, spending]
    );
    const unbudgeted = useMemo(
        () => getUnbudgetedSpending(budgets, spending),
        [budgets, spending]
    );

    const tableRows = useMemo<BudgetTableRow[]>(
        () =>
            budgets.map((budget) => {
                const spent = spending.get(budget.category) ?? 0;
                return {
                    budget,
                    spent,
                    progress: getBudgetProgress(budget, spent),
                };
            }),
        [budgets, spending]
    );

    const normalizedQuery = query.trim().toLowerCase();

    const visibleRows = useMemo(
        () =>
            tableRows.filter((row) => {
                if (
                    categoryFilter !== "all" &&
                    row.budget.category !== categoryFilter
                )
                    return false;
                if (!normalizedQuery) return true;

                return row.budget.category
                    .toLowerCase()
                    .includes(normalizedQuery);
            }),
        [tableRows, categoryFilter, normalizedQuery]
    );

    const totalPages = Math.max(1, Math.ceil(visibleRows.length / pageSize));
    const currentPage = Math.min(page, totalPages);

    const pageRows = useMemo(
        () =>
            visibleRows.slice(
                (currentPage - 1) * pageSize,
                (currentPage - 1) * pageSize + pageSize
            ),
        [visibleRows, currentPage, pageSize]
    );

    const budgetedCategories = useMemo(
        () => new Set(budgets.map((budget) => budget.category)),
        [budgets]
    );
    const availableCategories = useMemo(
        () =>
            BUDGETABLE_CATEGORIES.filter(
                (category) => !budgetedCategories.has(category)
            ),
        [budgetedCategories]
    );
    const filterCategories = useMemo(
        () =>
            BUDGETABLE_CATEGORIES.filter((category) =>
                budgetedCategories.has(category)
            ),
        [budgetedCategories]
    );

    const editingBudget = useMemo(
        () =>
            budgets.find((budget) => budget.id === editingBudgetId) ?? null,
        [budgets, editingBudgetId]
    );

    const closeAddForm = () => {
        setShowAddForm(false);
        setSuggestedCategory(null);
    };

    const handleQuickAdd = (category: TransactionCategory) => {
        setSuggestedCategory(category);
        setShowAddForm(true);
    };

    const handleQueryChange = (value: string) => {
        setQuery(value);
        setPage(1);
    };

    const handleCategoryFilterChange = (
        value: "all" | TransactionCategory
    ) => {
        setCategoryFilter(value);
        setPage(1);
    };

    const handlePageSizeChange = (size: number) => {
        setPageSize(size);
        setPage(1);
    };

    const clearFilters = () => {
        setCategoryFilter("all");
        setQuery("");
        setPage(1);
    };

    return (
        <div className="page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            <BudgetsHeader onAdd={() => setShowAddForm(true)} />

            <BudgetStatCards stats={stats} monthLabel={getCurrentMonthLabel()} />

            {budgets.length === 0 ? (
                <BudgetsEmptyState />
            ) : (
                <>
                    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                        <div className="inline-flex items-center gap-2 rounded-full border border-[#EAE5DA] bg-white px-3 py-2 text-[11px] font-semibold text-[#78716C]">
                            All budgets
                            <span className="rounded-full bg-[#F1EDE4] px-1.5 py-0.5 text-[10px] tabular-nums text-[#9A6B0A]">
                                {budgets.length}
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <div className="relative w-full sm:w-auto">
                                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#A8A29E]" />
                                <input
                                    type="text"
                                    value={query}
                                    onChange={(event) =>
                                        handleQueryChange(event.target.value)
                                    }
                                    placeholder="Search categories..."
                                    className="h-9 w-full rounded-xl border border-[#EAE5DA] bg-white pr-3 pl-8 text-xs text-stone-800 placeholder-[#A8A29E] focus:border-[#9A6B0A] focus:outline-none sm:w-48"
                                />
                            </div>

                            <select
                                aria-label="Filter by category"
                                value={categoryFilter}
                                onChange={(event) =>
                                    handleCategoryFilterChange(
                                        event.target.value as
                                            | "all"
                                            | TransactionCategory
                                    )
                                }
                                className="h-9 cursor-pointer rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs font-medium text-stone-700 focus:border-[#9A6B0A] focus:outline-none"
                            >
                                <option value="all">All Categories</option>
                                {filterCategories.map((category) => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <BudgetTable
                        rows={pageRows}
                        filteredCount={visibleRows.length}
                        pageSize={pageSize}
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onStartEdit={startEdit}
                        onRemove={(budget) => removeBudget(budget.id)}
                        onPageChange={setPage}
                        onPageSizeChange={handlePageSizeChange}
                        onClearFilters={clearFilters}
                    />
                </>
            )}

            <BudgetUnbudgeted items={unbudgeted} onQuickAdd={handleQuickAdd} />

            <FormModal
                open={showAddForm}
                title="Add budget"
                subtitle={
                    suggestedCategory
                        ? `Set a monthly limit for ${suggestedCategory}.`
                        : "Set a monthly limit for a category."
                }
                icon={<Wallet className="h-5 w-5" />}
                onClose={closeAddForm}
            >
                <AddBudgetForm
                    key={suggestedCategory ?? "new-budget"}
                    availableCategories={availableCategories}
                    defaultCategory={suggestedCategory ?? undefined}
                    onCreate={(draft) => {
                        const created = createBudget(draft);
                        if (created) closeAddForm();
                        return created;
                    }}
                    onCancel={closeAddForm}
                />
            </FormModal>

            <FormModal
                open={Boolean(editingBudget)}
                title="Edit budget"
                subtitle={
                    editingBudget
                        ? `Update the limit for ${editingBudget.category}.`
                        : undefined
                }
                icon={<Pencil className="h-5 w-5" />}
                onClose={cancelEdit}
            >
                {editingBudget && (
                    <BudgetEditForm
                        key={editingBudget.id}
                        budget={editingBudget}
                        onCancel={cancelEdit}
                        onSubmit={(draft) =>
                            updateBudget(editingBudget.id, draft)
                        }
                    />
                )}
            </FormModal>
        </div>
    );
};

export default BudgetsPage;
