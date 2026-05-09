import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "./Sidebar.css";

interface Props {
  collapsed: boolean;
  onCollapse: (v: boolean) => void;
}

const ITEMS = [
  { path: "/numerology", icon: "✦", label: "Нумерология" },
  { path: "/zodiac",     icon: "☽", label: "Знак зодиака" },
  { path: "/natal",      icon: "⊕", label: "Натальная карта" },
];

export function Sidebar({ collapsed, onCollapse }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  function handleMobileNav(path: string) {
    navigate(path);
    setMenuOpen(false);
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside className={`sidebar sidebar--desktop ${collapsed ? "sidebar--collapsed" : ""}`}>
        <nav className="sidebar__nav">
          {ITEMS.map((item) => (
            <div key={item.path} className="sidebar__item-wrap">
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `sidebar__item ${isActive ? "sidebar__item--active" : ""}`
                }
              >
                <span className="sidebar__item-icon">{item.icon}</span>
                <span className="sidebar__item-label">{item.label}</span>
              </NavLink>
              <div className="sidebar__tooltip">{item.label}</div>
            </div>
          ))}
        </nav>
        <button
          className="sidebar__toggle"
          onClick={() => onCollapse(!collapsed)}
          aria-label={collapsed ? "Развернуть" : "Свернуть"}
        >
          <span className="sidebar__toggle-icon">{collapsed ? "›" : "‹"}</span>
          <span className="sidebar__toggle-label">Свернуть</span>
        </button>
      </aside>

      {/* Mobile burger */}
      <div className="sidebar--mobile">
        <button
          className="burger"
          onClick={() => setMenuOpen(v => !v)}
          aria-label="Меню"
        >
          <span className={`burger__line ${menuOpen ? "burger__line--open" : ""}`} />
          <span className={`burger__line ${menuOpen ? "burger__line--open" : ""}`} />
          <span className={`burger__line ${menuOpen ? "burger__line--open" : ""}`} />
        </button>

        {menuOpen && (
          <>
            <div className="burger__overlay" onClick={() => setMenuOpen(false)} />
            <nav className="burger__menu">
              {ITEMS.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `burger__item ${isActive ? "burger__item--active" : ""}`
                  }
                  onClick={() => handleMobileNav(item.path)}
                >
                  <span className="burger__item-icon">{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </>
        )}
      </div>
    </>
  );
}
