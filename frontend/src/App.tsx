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
import BillsAndSubscriptionsPage from "./pages/BillsAndSubscriptionsPage";
import AccountsPage from "./pages/AccountsPage";
import WhatsAppPage from "./pages/WhatsAppPage";
import SettingsPage from "./pages/SettingsPage";
import AdminPage from "./pages/AdminPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import AdminActivityPage from "./pages/AdminActivityPage";
import AdminAccessDenied from "./pages/AdminAccessDenied";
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

  const activeNav: NavSectionId = location.pathname.startsWith("/admin/users")
    ? "admin-users"
    : location.pathname.startsWith("/admin/activity")
      ? "admin-activity"
      : location.pathname.startsWith("/admin/settings")
        ? "admin-settings"
        : location.pathname.startsWith("/admin")
          ? "admin"
          : location.pathname.startsWith("/settings")
            ? "settings"
            : location.pathname.startsWith("/whatsapp")
              ? "whatsapp"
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
                          : location.pathname.startsWith("/overview")
                            ? "overview"
                            : "transactions";

  const handleSelectNav = useCallback(
    (id: NavSectionId) => {
      if (id === "settings") {
        navigate("/settings");
        return;
      }
      if (id === "bills") {
        navigate("/bills");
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
      if (id === "admin") {
        navigate("/admin");
        return;
      }
      if (id === "admin-users") {
        navigate("/admin/users");
        return;
      }
      if (id === "admin-activity") {
        navigate("/admin/activity");
        return;
      }
      if (id === "admin-settings") {
        navigate("/admin/settings");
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
          path="/admin/login"
          element={<LoginPage onLogin={onLogin} initialRole="admin" />}
        />
        <Route
          path="/admin"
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
    user.role === "admin" ? <Navigate to="/admin" replace /> : element;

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
              to={user.role === "admin" ? "/admin" : "/overview"}
              replace
            />
          }
        />
        <Route
          path="/login"
          element={
            <Navigate
              to={user.role === "admin" ? "/admin" : "/overview"}
              replace
            />
          }
        />
        <Route
          path="/signup"
          element={
            <Navigate
              to={user.role === "admin" ? "/admin" : "/overview"}
              replace
            />
          }
        />
        <Route
          path="/admin/login"
          element={
            <Navigate
              to={user.role === "admin" ? "/admin" : "/overview"}
              replace
            />
          }
        />
        <Route path="/admin" element={adminOnly(<AdminPage />)} />
        <Route
          path="/admin/users"
          element={adminOnly(<AdminUsersPage />)}
        />
        <Route
          path="/admin/activity"
          element={adminOnly(<AdminActivityPage />)}
        />
        <Route
          path="/admin/settings"
          element={adminOnly(
            <SettingsPage
              user={user}
              onUpdatePreferences={onUpdatePreferences}
            />
          )}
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
          element={memberOnly(
            <DashboardPage transactions={transactions} loading={loading} />
          )}
        />
        <Route
          path="/calendar"
          element={memberOnly(
            <CalendarPage transactions={transactions} />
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
            />
          )}
        />
        <Route
          path="/budgets"
          element={memberOnly(
            <BudgetsPage transactions={transactions} />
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
            <AccountsPage transactions={transactions} user={user} />
          )}
        />
        <Route
          path="/whatsapp"
          element={memberOnly(
            <WhatsAppPage
              onTransactionsChanged={onReloadTransactions}
            />
          )}
        />
        <Route
          path="/settings"
          element={
            user.role === "admin" ? (
              <Navigate to="/admin/settings" replace />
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
              to={user.role === "admin" ? "/admin" : "/overview"}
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