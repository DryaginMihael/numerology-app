import { useState } from "react";
import "./Sidebar.css";

export type Section = "numerology" | "zodiac" | "natal";

interface Props {
  active: Section;
  onChange: (s: Section) => void;
  collapsed: boolean;
  onCollapse: (v: boolean) => void;
}

const ITEMS: { id: Section; icon: string; label: string }[] = [
  { id: "numerology", icon: "✦", label: "Нумерология" },
  { id: "zodiac",     icon: "☽", label: "Знак зодиака" },
  { id: "natal",      icon: "⊕", label: "Натальная карта" },
];

export function Sidebar({ active, onChange, collapsed, onCollapse }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  function handleMobileNav(id: Section) {
    onChange(id);
    setMenuOpen(false);
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside className={`sidebar sidebar--desktop ${collapsed ? "sidebar--collapsed" : ""}`}>
        <nav className="sidebar__nav">
          {ITEMS.map((item) => (
            <div key={item.id} className="sidebar__item-wrap">
              <button
                className={`sidebar__item ${active === item.id ? "sidebar__item--active" : ""}`}
                onClick={() => onChange(item.id)}
              >
                <span className="sidebar__item-icon">{item.icon}</span>
                <span className="sidebar__item-label">{item.label}</span>
              </button>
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
                <button
                  key={item.id}
                  className={`burger__item ${active === item.id ? "burger__item--active" : ""}`}
                  onClick={() => handleMobileNav(item.id)}
                >
                  <span className="burger__item-icon">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </nav>
          </>
        )}
      </div>
    </>
  );
}
