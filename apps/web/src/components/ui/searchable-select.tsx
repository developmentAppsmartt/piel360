"use client";

import { useId, useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { normalizeText } from "@/lib/normalize-text";
import { cn } from "@/lib/utils";

const MAX_RESULTS = 50;

/**
 * Lista desplegable con buscador para elegir uno de `options` (o ninguno, con
 * la primera opción `allLabel`). No acepta texto libre: al salir sin elegir se
 * vuelve a ver el valor elegido. Mismo z-index que `CatalogCombobox`.
 */
export function SearchableSelect({
  value,
  onChange,
  options,
  allLabel,
  placeholder,
  className,
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  allLabel: string;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  // La primera fila (valor vacío) es «todos».
  const results = useMemo(() => {
    const q = normalizeText(query.trim());
    const matches = q ? options.filter((o) => normalizeText(o).includes(q)) : options;
    return ["", ...matches.slice(0, MAX_RESULTS)];
  }, [options, query]);

  function openList() {
    setQuery("");
    setActive(0);
    setOpen(true);
  }

  function pick(option: string) {
    onChange(option);
    setOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") return setOpen(false);
    if (!open) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + step + results.length) % results.length);
    } else if (e.key === "Enter") {
      // Elegir la fila resaltada, no enviar el formulario.
      e.preventDefault();
      pick(results[active] ?? "");
    }
  }

  return (
    <div className="relative" onBlur={() => setOpen(false)}>
      <input
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        autoComplete="off"
        className={cn(className, "pr-8")}
        placeholder={open ? placeholder : allLabel}
        value={open ? query : value}
        onFocus={openList}
        onClick={() => (open ? undefined : openList())}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onKeyDown={onKeyDown}
      />
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      {open ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-[1200] mt-1 max-h-64 w-full overflow-y-auto rounded-xl border border-border bg-popover py-1 shadow-lg"
        >
          {results.map((option, i) => (
            <li key={option || "__all"} role="option" aria-selected={option === value}>
              <button
                type="button"
                tabIndex={-1}
                // Sin esto el input pierde el foco y la lista se cierra antes del clic.
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(option)}
                className={cn(
                  "block w-full truncate px-3 py-2 text-left text-sm",
                  i === active ? "bg-primary/10" : "",
                  option === value ? "font-semibold text-primary" : "text-foreground",
                  option ? "" : "text-muted-foreground",
                )}
              >
                {option || allLabel}
              </button>
            </li>
          ))}
          {results.length === 1 && query.trim() ? (
            <li className="px-3 py-2 text-sm text-muted-foreground">Sin resultados.</li>
          ) : null}
        </ul>
      ) : null}
    </div>
  );
}
