import { useState, useRef, useEffect } from "react";
import { DayPicker } from "react-day-picker";
import { ru } from "react-day-picker/locale";
import "react-day-picker/style.css";
import "./DateForm.css";

interface Props {
  onSubmit: (date: Date) => void;
  initialDate?: Date | null;
}

export function DateForm({ onSubmit, initialDate }: Props) {
  const [selected, setSelected] = useState<Date | undefined>(initialDate ?? undefined);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [month, setMonth] = useState<Date>(initialDate ?? new Date(1990, 0));
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleSelect(date: Date | undefined) {
    setSelected(date);
    setError("");
    setOpen(false);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) {
      setError("Выберите дату рождения");
      return;
    }
    setError("");
    onSubmit(selected);
  }

  const label = selected
    ? selected.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })
    : "Выберите дату";

  return (
    <form className="date-form" onSubmit={handleSubmit}>
      <div className="date-form__row" ref={containerRef}>
        <div className="date-form__picker-wrap">
          <button
            type="button"
            className={`date-form__trigger ${open ? "date-form__trigger--open" : ""} ${selected ? "date-form__trigger--filled" : ""}`}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="date-form__trigger-icon">☽</span>
            <span className="date-form__trigger-label">{label}</span>
            <span className="date-form__trigger-arrow">{open ? "▲" : "▼"}</span>
          </button>

          {open && (
            <div className="date-form__popover">
              <DayPicker
                mode="single"
                locale={ru}
                selected={selected}
                onSelect={handleSelect}
                month={month}
                onMonthChange={setMonth}
                disabled={{ after: new Date() }}
                captionLayout="dropdown"
                navLayout="around"
                startMonth={new Date(1920, 0)}
                endMonth={new Date()}
              />
            </div>
          )}
        </div>

        <button className="date-form__button" type="submit">
          Рассчитать
        </button>
      </div>
      {error && <p className="date-form__error">{error}</p>}
    </form>
  );
}
