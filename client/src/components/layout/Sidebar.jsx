import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeftRight,
  ChartNoAxesCombined,
  CircleDollarSign,
  ChevronDown,
  LayoutDashboard,
  Settings,
  Users,
  Wallet,
} from "lucide-react";
import NavItem from "./NavItem.jsx";
import { initials } from "../../lib/view-helpers.jsx";

export default function Sidebar({ page, groupCount, user, onNavigate, onClose, isOpen }) {
  return (
    <>
      <aside className={isOpen ? "sidebar open" : "sidebar"}>
        <Link className="brand" to="/" onClick={() => onNavigate("overview")}>
          <span className="brand-icon">
            <CircleDollarSign size={19} />
          </span>
          <span>
            pennywise<span className="brand-period">.</span>
          </span>
        </Link>

        <div className="workspace-picker">
          <div className="workspace-avatar">{initials(user.name)}</div>
          <div>
            <strong>{user.name}</strong>
            <span>Private account</span>
          </div>
          <ChevronDown size={15} />
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          <NavItem
            to="/"
            icon={LayoutDashboard}
            label="Dashboard"
            active={page === "overview"}
            onClick={() => onNavigate("overview")}
          />
          <NavItem
            to="/groups"
            icon={Users}
            label="Groups"
            active={page === "groups" || page === "group"}
            count={groupCount}
            onClick={() => onNavigate("groups")}
          />
          <NavItem
            to="/expenses"
            icon={Wallet}
            label="Expenses"
            active={page === "expenses"}
            onClick={() => onNavigate("expenses")}
          />
          <NavItem
            to="/settlements"
            icon={ArrowLeftRight}
            label="Settlements"
            active={page === "settlements"}
            onClick={() => onNavigate("settlements")}
          />
          <NavItem
            to="/analytics"
            icon={ChartNoAxesCombined}
            label="Analytics"
            active={page === "analytics"}
            onClick={() => onNavigate("analytics")}
          />
        </nav>

        <div className="workspace-label nav-secondary-label">PREFERENCES</div>
        <nav className="main-nav">
          <NavItem
            to="/settings"
            icon={Settings}
            label="Profile & settings"
            active={page === "settings"}
            onClick={() => onNavigate("settings")}
          />
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-upgrade">
            <div className="upgrade-glyph">✳</div>
            <strong>Make every split feel simple.</strong>
            <span>All your shared spending, in one calm place.</span>
            <button onClick={() => onNavigate("analytics")}>
              Explore analytics <ArrowRight size={13} />
            </button>
          </div>
          <div className="profile">
            <div className="avatar avatar-dark">{initials(user.name)}</div>
            <div>
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
            <button
              className="profile-menu"
              aria-label="Open settings"
              onClick={() => onNavigate("settings")}
            >
              ···
            </button>
          </div>
        </div>
      </aside>
      {isOpen && (
        <button className="sidebar-scrim" aria-label="Close navigation" onClick={onClose} />
      )}
    </>
  );
}
