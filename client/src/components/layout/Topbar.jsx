import { Menu } from "lucide-react";
import GlobalSearch from "./GlobalSearch.jsx";
import Notifications from "./Notifications.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import { initials } from "../../lib/view-helpers.jsx";

export default function Topbar({
  title,
  setMobileMenuOpen,
  search,
  setSearch,
  searchOpen,
  setSearchOpen,
  searchResults,
  openExpense,
  stats,
  groupDetails,
  notificationsOpen,
  setNotificationsOpen,
  loadGroup,
  setPage,
  darkMode,
  setDarkMode,
  user,
}) {
  function openExpenseFromSearch(expense) {
    setSearch("");
    setSearchOpen(false);
    openExpense(expense);
  }

  return (
    <header className="topbar">
      <button
        className="mobile-menu-button"
        aria-label="Open navigation"
        onClick={() => setMobileMenuOpen(true)}
      >
        <Menu size={19} />
      </button>
      <div className="breadcrumb">
        <span>Workspace</span>
        <span className="crumb-slash">/</span>
        <strong>{title}</strong>
      </div>
      <div className="top-actions">
        <GlobalSearch
          search={search}
          setSearch={setSearch}
          isOpen={searchOpen}
          setIsOpen={setSearchOpen}
          results={searchResults}
          onOpenExpense={openExpenseFromSearch}
        />
        <Notifications
          groups={groupDetails}
          stats={stats}
          isOpen={notificationsOpen}
          setIsOpen={(isOpen) => {
            setNotificationsOpen(isOpen);
            setSearchOpen(false);
          }}
          onOpenGroup={loadGroup}
          onShowSettlements={() => setPage("settlements")}
        />
        <ThemeToggle darkMode={darkMode} onToggle={() => setDarkMode(!darkMode)} />
        <button
          className="top-avatar"
          title={user.email}
          aria-label="Open profile and settings"
          onClick={() => setPage("settings")}
        >
          {initials(user.name)}
        </button>
      </div>
    </header>
  );
}
