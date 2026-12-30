import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { ApiError, searchPlaces } from "../api";
import { cityIn, describePlace, searchTerm, type ErrorCode, type Lang } from "../lib/i18n";
import { useSettings } from "../settings";
import type { Place } from "../types";
import { Logo } from "./Logo";

interface Props {
  saved: Place[];
  onPick: (place: Place) => void;
  onRemove: (place: Place) => void;
  onLocate: () => void;
}

const keyOf = (place: Place) => `${place.lat},${place.lon}`;

export function Header({ saved, onPick, onRemove, onLocate }: Props) {
  const { lang, setLang, t } = useSettings();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Place[] | null>(null);
  const [error, setError] = useState<ErrorCode | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();

  const term = query.trim();
  const searching = term.length >= 2;
  const options = searching ? (results ?? []) : saved;

  useEffect(() => {
    setResults(null);
    setError(null);
    setActive(0);
    if (!searching) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      searchPlaces(searchTerm(term), controller.signal)
        .then(setResults)
        .catch((reason: unknown) => {
          if (!controller.signal.aborted) setError(reason instanceof ApiError ? reason.code : "service");
        });
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [term, searching]);

  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  const pick = (place: Place) => {
    onPick(place);
    setQuery("");
    setOpen(false);
    input.current?.blur();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") setOpen(false);
    if (event.key === "Enter" && options[active]) {
      event.preventDefault();
      pick(options[active]);
    }
    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && options.length > 0) {
      event.preventDefault();
      setOpen(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((active + step + options.length) % options.length);
    }
  };

  let message = "";
  if (error) message = t.errors[error];
  else if (searching && results === null) message = t.searching;
  else if (searching && options.length === 0) message = t.noMatch(term);
  else if (!searching && saved.length === 0) message = t.noSaved;

  return (
    <header className="header">
      <Logo />
      <div className="search" ref={root}>
        <input
          ref={input}
          type="search"
          role="combobox"
          placeholder={t.search}
          aria-label={t.search}
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && options[active] ? `${listId}-${active}` : undefined}
          autoComplete="off"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
        />
        <button type="button" className="locate" onClick={onLocate} aria-label={t.locate} title={t.locate}>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="6" />
            <circle cx="11" cy="11" r="1.8" fill="currentColor" stroke="none" />
            <path d="M11 2v3M11 17v3M2 11h3M17 11h3" />
          </svg>
        </button>
        {open && (
          <div className="results">
            {!searching && saved.length > 0 && <p className="results-title">{t.savedPlaces}</p>}
            {message && <p className="results-message" role="status">{message}</p>}
            <ul id={listId} role="listbox" aria-label={searching ? t.results : t.savedPlaces}>
              {options.map((place, i) => (
                <li key={keyOf(place)} role="option" id={`${listId}-${i}`} aria-selected={i === active}>
                  <button type="button" className="result" tabIndex={-1} onClick={() => pick(place)}>
                    <b>{cityIn(lang, place)}</b>
                    <span>{describePlace(lang, place)}</span>
                  </button>
                  {!searching && (
                    <button type="button" className="remove" onClick={() => onRemove(place)} aria-label={t.removePlace(cityIn(lang, place))}>
                      {t.remove}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <select className="language" aria-label={t.language} value={lang} onChange={(event) => setLang(event.target.value as Lang)}>
        <option value="pl">PL</option>
        <option value="en">EN</option>
      </select>
    </header>
  );
}
