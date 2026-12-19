import React, { useCallback, useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import AppShell from "./components/AppShell";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import OverviewPage from "./pages/OverviewPage";
import CalendarPage from "./pages/CalendarPage";
import TransactionPage from "./pages/TransactionPage";
import TransactionDetailsPage from "./pages/TransactionDetailsPage";
import ReportPage from "./pages/ReportPage";
import GoalsPage from "./pages/GoalsPage";
import BudgetsPage from "./pages/BudgetsPage";
import BillsAndSubscriptionsPage from "./pages/BillsAndSubscriptionsPage";
import PersonalTrackerPage from "./pages/PersonalTrackerPage";
import AccountsPage from "./pages/AccountsPage";
import LoansPage from "./pages/LoansPage";
import SettingsPage from "./pages/SettingsPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import AdminAccessDenied from "./pages/AdminAccessDenied";
import LoadingSpinner from "./components/ui/LoadingSpinner";
import { transactionApi } from "./services/transactionApi";
import { authApi } from "./services/authApi";
import { Toaster } from "sonner";
import type {
  AuthUser,
  NavSectionId,
  ProfilePreferences,
  Transaction,
  UserRole,
} from "./types/finance";
import { DEFAULT_BUDGETS_STORAGE_KEY } from "./components/budgets/budgetsUtils";
import { DEFAULT_ACCOUNTS_STORAGE_KEY } from "./components/accounts/accountsUtils";

interface AppContentProps {
  user: AuthUser | null;
  authLoading: boolean;
  onLogin: (
    username: string,
    password: string,
    role?: UserRole
  ) => Promise<AuthUser>;
  onRegister: (
    name: string,
    username: string,
    password: string
  ) => Promise<AuthUser>;
  onLogout: () => Promise<void>;
  onUpdatePreferences: (prefs: ProfilePreferences) => Promise<void>;
  transactions: Transaction[];
  loading: boolean;
  error: string | null;
  onReloadTransactions: () => Promise<void>;
  onAddTransaction: (created: Omit<Transaction, "id">) => Promise<Transaction>;
  onUpdateTransaction: (updated: Transaction) => Promise<Transaction>;
  onDeleteTransaction: (id: string) => Promise<void>;
}

const AppContent: React.FC<AppContentProps> = ({
  user,
  authLoading,
  onLogin,
  onRegister,
  onLogout,
  onUpdatePreferences,
  transactions,
  loading,
  error,
  onReloadTransactions,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const financeStorageSuffix = encodeURIComponent(user?.id || user?.username || "guest");
  const budgetsStorageKey = `${DEFAULT_BUDGETS_STORAGE_KEY}_${financeStorageSuffix}`;
  const accountsStorageKey = `${DEFAULT_ACCOUNTS_STORAGE_KEY}_${financeStorageSuffix}`;

  useEffect(() => {
    if (!user || user.role === "admin") return;
    const syncFinanceLists = () => {
      try {
        const legacyOwnerKey = "tmm_finance_legacy_owner";
        const legacyOwner = localStorage.getItem(legacyOwnerKey);
        if (!localStorage.getItem(budgetsStorageKey) && !localStorage.getItem(accountsStorageKey) && (!legacyOwner || legacyOwner === user.id)) {
          const legacyBudgets = localStorage.getItem(DEFAULT_BUDGETS_STORAGE_KEY);
          const legacyAccounts = localStorage.getItem(DEFAULT_ACCOUNTS_STORAGE_KEY);
          if (legacyBudgets || legacyAccounts) {
            if (legacyBudgets) localStorage.setItem(budgetsStorageKey, legacyBudgets);
            if (legacyAccounts) localStorage.setItem(accountsStorageKey, legacyAccounts);
            localStorage.setItem(legacyOwnerKey, user.id || user.username);
          }
        }
        const budgets = JSON.parse(localStorage.getItem(budgetsStorageKey) || "[]");
        const accounts = JSON.parse(localStorage.getItem(accountsStorageKey) || "[]");
        void fetch(`${import.meta.env.VITE_API_URL ?? ""}/api/whatsapp/sync`, {
          method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ budgets, accounts }),
        });
      } catch { /* Ignore unavailable browser storage. */ }
    };
    syncFinanceLists();
    window.addEventListener("tmm:finance-storage", syncFinanceLists);
    return () => window.removeEventListener("tmm:finance-storage", syncFinanceLists);
  }, [user, budgetsStorageKey, accountsStorageKey]);

  const activeNav: NavSectionId = location.pathname.startsWith("/admin/users")
    ? "admin-users"
    : location.pathname.startsWith("/admin")
      ? "admin-users"
      : location.pathname.startsWith("/loans")
        ? "loans"
        : location.pathname.startsWith("/budgets")
          ? "budgets"
          : location.pathname.startsWith("/bills")
            ? "bills"
            : location.pathname.startsWith("/accounts")
              ? "accounts"
              : location.pathname.startsWith("/goals")
                ? "goals"
                : location.pathname.startsWith("/reports")
                  ? "reports"
                  : location.pathname.startsWith("/dashboard")
                    ? "dashboard"
                    : location.pathname.startsWith("/calendar")
                      ? "calendar"
                      : location.pathname.startsWith("/personal")
                        ? "personal"
                        : location.pathname.startsWith("/overview")
                          ? "overview"
                          : "transactions";

  const handleSelectNav = useCallback(
    (id: NavSectionId) => {
      if (id === "bills") {
        navigate("/bills");
        return;
      }
      if (id === "goals") {
        navigate("/goals");
        return;
      }
      if (id === "loans") {
        navigate("/loans");
        return;
      }
      if (id === "reports") {
        navigate("/reports");
        return;
      }
      if (id === "admin" || id === "admin-users" || id === "admin-activity" || id === "admin-settings") {
        navigate("/admin/users");
        return;
      }
      if (id === "overview") {
        navigate("/overview");
        return;
      }
      if (id === "personal") {
        navigate("/personal");
        return;
      }
      if (id === "transactions") {
        navigate("/transactions");
        return;
      }
      navigate(`/${id}`);
    },
    [navigate]
  );

  const handleLogoutClick = useCallback(async () => {
    setSearchQuery("");
    await onLogout();
    navigate("/login", { replace: true });
  }, [navigate, onLogout]);

  const handleOpenAuthFromLanding = useCallback(
    (mode: "login" | "signup") => {
      navigate(mode === "signup" ? "/signup" : "/login");
    },
    [navigate]
  );

  if (authLoading) {
    return <LoadingSpinner fullScreen label="Checking session..." />;
  }

  if (!user) {
    return (
      <Routes>
        <Route
          path="/"
          element={
            <LandingPage
              onOpenAuth={handleOpenAuthFromLanding}
              onGetStarted={() => navigate("/signup")}
            />
          }
        />
        <Route path="/login" element={<LoginPage onLogin={onLogin} />} />
        <Route
          path="/admin/login"
          element={<LoginPage onLogin={onLogin} initialRole="admin" />}
        />
        <Route
          path="/admin"
          element={<Navigate to="/admin/login" replace />}
        />
        <Route
          path="/admin/users"
          element={<Navigate to="/admin/login" replace />}
        />
        <Route
          path="/signup"
          element={<SignupPage onRegister={onRegister} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  const memberOnly = (element: React.ReactElement): React.ReactElement =>
    user.role === "admin" ? <Navigate to="/admin/users" replace /> : element;

  const adminOnly = (element: React.ReactElement): React.ReactElement =>
    user.role === "admin" ? element : <AdminAccessDenied />;

  return (
    <AppShell
      activeNav={activeNav}
      onSelectNav={handleSelectNav}
      user={user}
      onLogout={handleLogoutClick}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      transactions={transactions}
    >
      <Routes>
        <Route
          path="/"
          element={
            <Navigate
              to={user.role === "admin" ? "/admin/users" : "/overview"}
              replace
            />
          }
        />
        <Route
          path="/login"
          element={
            <Navigate
              to={user.role === "admin" ? "/admin/users" : "/overview"}
              replace
            />
          }
        />
        <Route
          path="/signup"
          element={
            <Navigate
              to={user.role === "admin" ? "/admin/users" : "/overview"}
              replace
            />
          }
        />
        <Route
          path="/admin/login"
          element={
            <Navigate
              to={user.role === "admin" ? "/admin/users" : "/overview"}
              replace
            />
          }
        />
        <Route
          path="/admin"
          element={<Navigate to="/admin/users" replace />}
        />
        <Route
          path="/admin/users"
          element={adminOnly(<AdminUsersPage />)}
        />
        <Route
          path="/admin/activity"
          element={<Navigate to="/admin/users" replace />}
        />
        <Route
          path="/admin/settings"
          element={<Navigate to="/admin/users" replace />}
        />
        <Route
          path="/overview"
          element={memberOnly(
            <OverviewPage
              transactions={transactions}
              loading={loading}
              error={error}
              user={user}
            />
          )}
        />
        <Route
          path="/dashboard"
          element={<Navigate to="/personal" replace />}
        />
        <Route
          path="/calendar"
          element={memberOnly(
            <CalendarPage transactions={transactions} />
          )}
        />
        <Route
          path="/personal"
          element={memberOnly(
            <PersonalTrackerPage
              transactions={transactions}
              loading={loading}
              onAddTransaction={onAddTransaction}
              onReloadTransactions={onReloadTransactions}
            />
          )}
        />
        <Route
          path="/transactions"
          element={memberOnly(
            <TransactionPage
              transactions={transactions}
              loading={loading}
              error={error}
              externalSearchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onAddTransaction={async (payload) => {
                const saved = await onAddTransaction(payload);
                await onReloadTransactions();
                return saved;
              }}
              onUpdateTransaction={async (updated) => {
                const saved = await onUpdateTransaction(updated);
                await onReloadTransactions();
                return saved;
              }}
              onDeleteTransaction={async (id) => {
                await onDeleteTransaction(id);
                await onReloadTransactions();
              }}
            />
          )}
        />
        <Route
          path="/transactions/:id"
          element={memberOnly(
            <TransactionDetailsPage
              transactions={transactions}
              onAddTransaction={async (payload) => {
                const saved = await onAddTransaction(payload);
                await onReloadTransactions();
                return saved;
              }}
              onUpdateTransaction={async (updated) => {
                const saved = await onUpdateTransaction(updated);
                await onReloadTransactions();
                return saved;
              }}
              onDeleteTransaction={async (id) => {
                await onDeleteTransaction(id);
                await onReloadTransactions();
              }}
            />
          )}
        />
        <Route
          path="/reports"
          element={memberOnly(
            <ReportPage
              transactions={transactions}
              loading={loading}
              error={error}
              user={user}
            />
          )}
        />
        <Route
          path="/budgets"
          element={memberOnly(
            <BudgetsPage transactions={transactions} storageKey={budgetsStorageKey} />
          )}
        />
        <Route path="/goals" element={memberOnly(<GoalsPage />)} />
        <Route
          path="/bills"
          element={memberOnly(
            <BillsAndSubscriptionsPage
              transactions={transactions}
              onAddTransaction={onAddTransaction}
              onReloadTransactions={onReloadTransactions}
              onSearchTransactions={setSearchQuery}
            />
          )}
        />
        <Route
          path="/accounts"
          element={memberOnly(
            <AccountsPage transactions={transactions} user={user} storageKey={accountsStorageKey} />
          )}
        />
        <Route
          path="/loans"
          element={memberOnly(<LoansPage transactions={transactions} />)}
        />
        <Route path="/analytics" element={<Navigate to="/reports" replace />} />
        <Route
          path="/settings"
          element={
            user.role === "admin" ? (
              <Navigate to="/admin/users" replace />
            ) : (
              <SettingsPage
                user={user}
                onUpdatePreferences={onUpdatePreferences}
              />
            )
          }
        />
        <Route
          path="*"
          element={
            <Navigate
              to={user.role === "admin" ? "/admin/users" : "/overview"}
              replace
            />
          }
        />
      </Routes>
    </AppShell>
  );
};

export function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await transactionApi.list();
      setTransactions(items);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to fetch transactions from MongoDB."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    authApi
      .me()
      .then((profile) => {
        if (!active) return;
        if (profile) {
          setUser({ ...profile, password: "" });
          if (profile.role === "admin") {
            setTransactions([]);
            setError(null);
            setLoading(false);
          } else {
            void loadTransactions();
          }
        } else {
          setUser(null);
          setTransactions([]);
        }
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setTransactions([]);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadTransactions]);

  const handleLogin = useCallback(
    async (
      username: string,
      password: string,
      role?: UserRole
    ): Promise<AuthUser> => {
      const loggedIn = await authApi.login(username, password, role);
      const normalized: AuthUser = { ...loggedIn, password: "" };
      setUser(normalized);
      if (normalized.role === "admin") {
        setTransactions([]);
        setError(null);
        setLoading(false);
      } else {
        await loadTransactions();
      }
      return normalized;
    },
    [loadTransactions]
  );

  const handleRegister = useCallback(
    async (
      name: string,
      username: string,
      password: string
    ): Promise<AuthUser> => {
      const created = await authApi.register(name, username, password);
      const normalized: AuthUser = { ...created, password: "" };
      setUser(normalized);
      setTransactions([]);
      return normalized;
    },
    []
  );

  const handleLogout = useCallback(async () => {
    await authApi.logout().catch(() => {});
    setUser(null);
    setTransactions([]);
    setError(null);
  }, []);

  const handleUpdatePreferences = useCallback(
    async (prefs: ProfilePreferences) => {
      const updatedUser = await authApi.updatePreferences(prefs);
      setUser((prev) => ({
        ...(prev ?? {}),
        ...updatedUser,
        password: "",
      }));
    },
    []
  );

  const handleAddTransaction = useCallback(
    async (payload: Omit<Transaction, "id">): Promise<Transaction> => {
      const saved = await transactionApi.create(payload);
      setTransactions((prev) => [saved, ...prev]);
      return saved;
    },
    []
  );

  const handleUpdateTransaction = useCallback(
    async (updated: Transaction): Promise<Transaction> => {
      const saved = await transactionApi.update(updated);
      setTransactions((prev) =>
        prev.map((item) => (item.id === saved.id ? saved : item))
      );
      return saved;
    },
    []
  );

  const handleDeleteTransaction = useCallback(async (id: string): Promise<void> => {
    await transactionApi.remove(id);
    setTransactions((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return (
    <BrowserRouter>
      <AppContent
        user={user}
        authLoading={authLoading}
        onLogin={handleLogin}
        onRegister={handleRegister}
        onLogout={handleLogout}
        onUpdatePreferences={handleUpdatePreferences}
        transactions={transactions}
        loading={loading}
        error={error}
        onReloadTransactions={loadTransactions}
        onAddTransaction={handleAddTransaction}
        onUpdateTransaction={handleUpdateTransaction}
        onDeleteTransaction={handleDeleteTransaction}
      />
      <Toaster
        position="top-right"
        richColors
        closeButton={false}
        duration={5000}
        toastOptions={{
          classNames: {
            toast: "font-inter",
            title: "text-xs font-semibold",
            description: "text-[11px]",
          },
        }}
      />
    </BrowserRouter>
  );
}

export default App;
