import { useEffect, useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Plus, X } from "lucide-react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "./api.js";
import { Button } from "./components/ui/button.jsx";
import AppToast from "./components/layout/AppToast.jsx";
import PageTransition from "./components/layout/PageTransition.jsx";
import Sidebar from "./components/layout/Sidebar.jsx";
import Topbar from "./components/layout/Topbar.jsx";
import Loading from "./components/common/Loading.jsx";
import EmptyRoute from "./components/common/EmptyRoute.jsx";
import GroupForm from "./components/forms/GroupForm.jsx";
import MemberForm from "./components/forms/MemberForm.jsx";
import ExpenseForm from "./components/forms/ExpenseForm.jsx";
import SettlementForm from "./components/forms/SettlementForm.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import ExpensesPage from "./pages/ExpensesPage.jsx";
import GroupsPage from "./pages/GroupsPage.jsx";
import GroupPage from "./pages/GroupPage.jsx";
import SettlementsPage from "./pages/SettlementsPage.jsx";
import AnalyticsPage from "./pages/AnalyticsPage.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import { collectExpenses, getDashboardStats } from "./lib/analytics.js";

const SESSION_CHECK_ATTEMPTS = 10;
const SESSION_CHECK_DELAY_MS = 500;

async function loadCurrentUser() {
  for (let attempt = 0; attempt < SESSION_CHECK_ATTEMPTS; attempt += 1) {
    try {
      return await apiRequest("/auth/me");
    } catch (requestError) {
      const canRetry = requestError.status === undefined || requestError.status >= 500;
      if (!canRetry) throw requestError;
      if (attempt === SESSION_CHECK_ATTEMPTS - 1) {
        throw new Error("The server is still starting. Check the API and refresh in a moment.");
      }
      await new Promise((resolve) => window.setTimeout(resolve, SESSION_CHECK_DELAY_MS));
    }
  }
}

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [groups, setGroups] = useState([]);
  const [groupDetails, setGroupDetails] = useState([]);
  const [activeGroup, setActiveGroup] = useState(null);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [page, setPageState] = useState("overview");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [showMemberForm, setShowMemberForm] = useState(false);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showSettlementForm, setShowSettlementForm] = useState(false);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("pennywise-theme") === "dark"
  );

  function setPage(nextPage, groupId) {
    setPageState(nextPage);
    setMobileMenuOpen(false);
    if (nextPage === "group") {
      navigate(`/groups/${groupId || activeGroup?._id}`);
      return;
    }

    navigate(
      {
        overview: "/",
        groups: "/groups",
        expenses: "/expenses",
        settlements: "/settlements",
        analytics: "/analytics",
        settings: "/settings",
      }[nextPage] || "/"
    );
  }

  useEffect(() => {
    const groupMatch = location.pathname.match(/^\/groups\/([^/]+)$/);
    if (groupMatch) {
      setPageState("group");
      if (activeGroup?._id !== groupMatch[1]) loadGroup(groupMatch[1], false);
      return;
    }

    const pageByPath = {
      "/": "overview",
      "/groups": "groups",
      "/expenses": "expenses",
      "/settlements": "settlements",
      "/analytics": "analytics",
      "/settings": "settings",
    };
    setPageState(pageByPath[location.pathname] || "overview");
    setActiveGroup(null);
  }, [location.pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("pennywise-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(""), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    let active = true;
    loadCurrentUser()
      .then((result) => {
        if (active) setUser(result.user);
      })
      .catch((requestError) => {
        if (active && requestError.status !== 401) setError(requestError.message);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function loadGroups() {
    setError("");
    try {
      const savedGroups = await apiRequest("/groups");
      setGroups(savedGroups);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadGroup(groupId, selectGroup = true) {
    try {
      const group = await apiRequest(`/groups/${groupId}`);
      setActiveGroup(group);
      if (selectGroup) setPage("group", group._id);
      return group;
    } catch (requestError) {
      setError(requestError.message);
      return null;
    }
  }

  useEffect(() => {
    if (!user) {
      setGroups([]);
      setGroupDetails([]);
      setActiveGroup(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    loadGroups();
  }, [user]);

  useEffect(() => {
    let active = true;
    if (!groups.length) {
      setGroupDetails([]);
      return () => {
        active = false;
      };
    }

    Promise.all(groups.map((group) => apiRequest(`/groups/${group._id}`)))
      .then((savedGroups) => {
        if (active) setGroupDetails(savedGroups);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });

    return () => {
      active = false;
    };
  }, [groups]);

  async function refresh(groupId = activeGroup?._id) {
    if (groupId) await loadGroup(groupId, false);
    await loadGroups();
  }

  async function perform(action, successMessage) {
    setError("");
    setNotice("");
    try {
      await action();
      await refresh();
      setNotice(successMessage);
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    }
  }

  async function createGroup(form) {
    const group = await apiRequest("/groups", {
      method: "POST",
      body: JSON.stringify(form),
    });
    await loadGroups();
    await loadGroup(group._id);
    setShowGroupForm(false);
    setNotice("Your group is ready.");
  }

  async function deleteGroup() {
    if (!activeGroup || !window.confirm(`Delete "${activeGroup.name}" and all its records?`))
      return;
    const groupId = activeGroup._id;
    const done = await perform(
      () => apiRequest(`/groups/${groupId}`, { method: "DELETE" }),
      "Group deleted."
    );
    if (done) {
      setActiveGroup(null);
      setPage("groups");
      await loadGroups();
    }
  }

  const visibleGroups = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return groups;
    return groups.filter((group) => group.name.toLowerCase().includes(query));
  }, [groups, search]);

  const allExpenses = useMemo(() => collectExpenses(groupDetails), [groupDetails]);
  const stats = useMemo(
    () => getDashboardStats(groupDetails, allExpenses),
    [groupDetails, allExpenses]
  );
  const searchResults = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (query.length < 2) return [];
    return allExpenses
      .filter(
        (item) =>
          item.title.toLowerCase().includes(query) ||
          item.group.name.toLowerCase().includes(query) ||
          (item.category || "Other").toLowerCase().includes(query)
      )
      .slice(0, 5);
  }, [allExpenses, search]);

  const pageTitles = {
    overview: "Dashboard",
    groups: "Groups",
    group: activeGroup?.name || "Group",
    expenses: "Expenses",
    settlements: "Settlements",
    analytics: "Analytics",
    settings: "Profile & settings",
  };

  function openExpense(expense) {
    loadGroup(expense.group._id);
  }

  async function startExpense() {
    if (activeGroup) {
      setShowExpenseForm(true);
    } else if (groups.length === 1) {
      const group = await loadGroup(groups[0]._id);
      if (group) setShowExpenseForm(true);
    } else {
      setPage("groups");
      setError("Choose a group first, then add an expense.");
    }
  }

  function onAuthenticated(authenticatedUser) {
    setError("");
    setUser(authenticatedUser);
    navigate("/");
  }

  async function saveProfile(data) {
    const result = await apiRequest("/auth/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    });
    setUser(result.user);
  }

  async function logOut() {
    await apiRequest("/auth/logout", { method: "POST" });
    setUser(null);
    setGroups([]);
    setGroupDetails([]);
    navigate("/");
  }

  if (authLoading)
    return (
      <div className="auth-loading">
        <Loading />
      </div>
    );
  if (!user)
    return (
      <LoginPage
        onAuthenticated={onAuthenticated}
        initialError={error}
        clearInitialError={() => setError("")}
      />
    );

  return (
    <div className={darkMode ? "app-shell theme-dark" : "app-shell"}>
      <Sidebar
        page={page}
        groupCount={groups.length}
        user={user}
        onNavigate={setPage}
        onClose={() => setMobileMenuOpen(false)}
        isOpen={mobileMenuOpen}
      />

      <main className="main-content">
        <Topbar
          title={pageTitles[page]}
          setMobileMenuOpen={setMobileMenuOpen}
          search={search}
          setSearch={setSearch}
          searchOpen={searchOpen}
          setSearchOpen={setSearchOpen}
          searchResults={searchResults}
          openExpense={openExpense}
          stats={stats}
          groupDetails={groupDetails}
          notificationsOpen={notificationsOpen}
          setNotificationsOpen={setNotificationsOpen}
          loadGroup={loadGroup}
          setPage={setPage}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          user={user}
        />

        <section className="page-content">
          {error && (
            <div className="alert alert-error" role="alert">
              <span>{error}</span>
              <button onClick={() => setError("")}>
                <X size={15} />
              </button>
            </div>
          )}
          <AppToast message={notice} onClose={() => setNotice("")} />
          {loading ? (
            <Loading />
          ) : (
            <AnimatePresence mode="wait">
              <Routes location={location} key={location.pathname}>
                <Route
                  path="/"
                  element={
                    <PageTransition>
                      <DashboardPage
                        groups={groupDetails}
                        stats={stats}
                        onOpen={(id) => loadGroup(id)}
                        onCreate={() => setShowGroupForm(true)}
                        onAddExpense={startExpense}
                      />
                    </PageTransition>
                  }
                />
                <Route
                  path="/groups"
                  element={
                    <PageTransition>
                      <GroupsPage
                        groups={visibleGroups}
                        search={search}
                        setSearch={setSearch}
                        onOpen={(id) => loadGroup(id)}
                        onCreate={() => setShowGroupForm(true)}
                      />
                    </PageTransition>
                  }
                />
                <Route
                  path="/groups/:groupId"
                  element={
                    <PageTransition>
                      {activeGroup ? (
                        <GroupPage
                          group={activeGroup}
                          onBack={() => setPage("groups")}
                          onAddMember={() => setShowMemberForm(true)}
                          onAddExpense={() => setShowExpenseForm(true)}
                          onAddSettlement={() => setShowSettlementForm(true)}
                          onDeleteGroup={deleteGroup}
                          runAction={perform}
                        />
                      ) : (
                        <Loading />
                      )}
                    </PageTransition>
                  }
                />
                <Route
                  path="/expenses"
                  element={
                    <PageTransition>
                      <ExpensesPage
                        groups={groupDetails}
                        expenses={allExpenses}
                        search={search}
                        setSearch={setSearch}
                        onOpen={(id) => loadGroup(id)}
                        onAddExpense={startExpense}
                      />
                    </PageTransition>
                  }
                />
                <Route
                  path="/settlements"
                  element={
                    <PageTransition>
                      <SettlementsPage groups={groupDetails} onOpen={(id) => loadGroup(id)} />
                    </PageTransition>
                  }
                />
                <Route
                  path="/analytics"
                  element={
                    <PageTransition>
                      <AnalyticsPage groups={groupDetails} />
                    </PageTransition>
                  }
                />
                <Route
                  path="/settings"
                  element={
                    <PageTransition>
                      <SettingsPage user={user} onSaveProfile={saveProfile} onLogout={logOut} />
                    </PageTransition>
                  }
                />
                <Route
                  path="*"
                  element={
                    <PageTransition>
                      <EmptyRoute onHome={() => setPage("overview")} />
                    </PageTransition>
                  }
                />
              </Routes>
            </AnimatePresence>
          )}
        </section>
      </main>

      <Button
        className="floating-create"
        aria-label="Create a group"
        onClick={() => setShowGroupForm(true)}
      >
        <Plus size={19} />
        <span>New group</span>
      </Button>
      {showGroupForm && <GroupForm onClose={() => setShowGroupForm(false)} onSave={createGroup} />}
      {showMemberForm && activeGroup && (
        <MemberForm
          group={activeGroup}
          onClose={() => setShowMemberForm(false)}
          onSave={async (data) => {
            const done = await perform(
              () =>
                apiRequest(`/groups/${activeGroup._id}/members`, {
                  method: "POST",
                  body: JSON.stringify(data),
                }),
              "Member added."
            );
            if (done) setShowMemberForm(false);
          }}
        />
      )}
      {showExpenseForm && activeGroup && (
        <ExpenseForm
          group={activeGroup}
          onClose={() => setShowExpenseForm(false)}
          onSave={async (data) => {
            const done = await perform(
              () =>
                apiRequest(`/groups/${activeGroup._id}/expenses`, {
                  method: "POST",
                  body: JSON.stringify(data),
                }),
              "Expense added."
            );
            if (done) setShowExpenseForm(false);
          }}
        />
      )}
      {showSettlementForm && activeGroup && (
        <SettlementForm
          group={activeGroup}
          onClose={() => setShowSettlementForm(false)}
          onSave={async (data) => {
            const done = await perform(
              () =>
                apiRequest(`/groups/${activeGroup._id}/settlements`, {
                  method: "POST",
                  body: JSON.stringify(data),
                }),
              "Settlement recorded."
            );
            if (done) setShowSettlementForm(false);
          }}
        />
      )}
    </div>
  );
}

export default App;
