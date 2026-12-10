import { NavLink } from "react-router-dom";

export default function NavItem({ to, icon: Icon, label, active, count, onClick }) {
  return (
    <NavLink
      to={to}
      className={active ? "nav-link selected" : "nav-link"}
      onClick={(event) => {
        event.preventDefault();
        onClick();
      }}
    >
      <Icon size={17} strokeWidth={1.8} />
      <span>{label}</span>
      {count > 0 && <span className="nav-count">{count}</span>}
    </NavLink>
  );
}
