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
import DashboardPage from "./pages/DashboardPage";
import CalendarPage from "./pages/CalendarPage";
import TransactionPage from "./pages/TransactionPage";
import TransactionDetailsPage from "./pages/TransactionDetailsPage";
import ReportPage from "./pages/ReportPage";
import GoalsPage from "./pages/GoalsPage";
import BudgetsPage from "./pages/BudgetsPage";
import AccountsPage from "./pages/AccountsPage";
import WhatsAppPage from "./pages/WhatsAppPage";
import SettingsPage from "./pages/SettingsPage";
import { transactionApi } from "./services/transactionApi";
import { authApi } from "./services/authApi";
import { Toaster } from "sonner";
import type {
  AuthUser,
  NavSectionId,
  ProfilePreferences,
  Transaction,
} from "./types/finance";

interface AppContentProps {
  user: AuthUser | null;
  authLoading: boolean;
  onLogin: (username: string, password: string) => Promise<AuthUser>;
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

  const activeNav: NavSectionId = location.pathname.startsWith("/settings")
    ? "settings"
    : location.pathname.startsWith("/whatsapp")
      ? "whatsapp"
      : location.pathname.startsWith("/budgets")
        ? "budgets"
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
                  : location.pathname.startsWith("/overview")
                    ? "overview"
                    : "transactions";

  const handleSelectNav = useCallback(
    (id: NavSectionId) => {
      if (id === "settings") {
        navigate("/settings");
        return;
      }
      if (id === "goals") {
        navigate("/goals");
        return;
      }
      if (id === "reports") {
        navigate("/reports");
        return;
      }
      if (id === "overview") {
        navigate("/overview");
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
    return (
      <div className="font-inter flex min-h-screen items-center justify-center bg-[#FAF8F3] text-xs text-[#70674f]">
        Checking session...
      </div>
    );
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
          path="/signup"
          element={<SignupPage onRegister={onRegister} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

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
        <Route path="/" element={<Navigate to="/overview" replace />} />
        <Route path="/login" element={<Navigate to="/overview" replace />} />
        <Route path="/signup" element={<Navigate to="/overview" replace />} />
        <Route
          path="/overview"
          element={
            <OverviewPage
              transactions={transactions}
              loading={loading}
              error={error}
              user={user}
            />
          }
        />
        <Route
          path="/dashboard"
          element={
            <DashboardPage transactions={transactions} loading={loading} />
          }
        />
        <Route
          path="/calendar"
          element={<CalendarPage transactions={transactions} />}
        />
        <Route
          path="/transactions"
          element={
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
              onDeleteTransaction={async (id) => {
                await onDeleteTransaction(id);
                await onReloadTransactions();
              }}
            />
          }
        />
        <Route
          path="/transactions/:id"
          element={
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
          }
        />
        <Route
          path="/reports"
          element={
            <ReportPage
              transactions={transactions}
              loading={loading}
              error={error}
            />
          }
        />
        <Route
          path="/budgets"
          element={<BudgetsPage transactions={transactions} />}
        />
        <Route path="/goals" element={<GoalsPage />} />
        <Route
          path="/accounts"
          element={<AccountsPage transactions={transactions} user={user} />}
        />
        <Route
          path="/whatsapp"
          element={
            <WhatsAppPage
              onTransactionsChanged={onReloadTransactions}
            />
          }
        />
        <Route
          path="/settings"
          element={
            <SettingsPage
              user={user}
              onUpdatePreferences={onUpdatePreferences}
            />
          }
        />
        <Route path="*" element={<Navigate to="/overview" replace />} />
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
          void loadTransactions();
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
    async (username: string, password: string): Promise<AuthUser> => {
      const loggedIn = await authApi.login(username, password);
      const normalized: AuthUser = { ...loggedIn, password: "" };
      setUser(normalized);
      await loadTransactions();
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