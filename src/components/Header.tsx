import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { searchPlaces } from "../api";
import type { Place } from "../types";

interface Props {
  saved: Place[];
  onPick: (place: Place) => void;
  onRemove: (place: Place) => void;
  onLocate: () => void;
}

const describe = (place: Place) => [place.region, place.country].filter(Boolean).join(", ");
const keyOf = (place: Place) => `${place.lat},${place.lon}`;

export function Header({ saved, onPick, onRemove, onLocate }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Place[] | null>(null);
  const [error, setError] = useState("");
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
    setError("");
    setActive(0);
    if (!searching) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      searchPlaces(term, controller.signal)
        .then(setResults)
        .catch((reason: Error) => {
          if (!controller.signal.aborted) setError(reason.message);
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
  if (error) message = error;
  else if (searching && results === null) message = "Searching…";
  else if (searching && options.length === 0) message = `No places match "${term}". Check the spelling or try a bigger town nearby.`;
  else if (!searching && saved.length === 0) message = "Type a town to search. Places you save will show up here.";

  return (
    <header className="header">
      <a className="logo" href="/" aria-label="SkyScope">
        <svg width="38" height="28" viewBox="0 0 38 28" fill="none" stroke="#77d4fc" strokeWidth="3" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 26h20a7 7 0 0 0 2-13.7A8 8 0 0 0 23.5 8 8.5 8.5 0 0 0 9 11.5 7.3 7.3 0 0 0 9 26Z" />
        </svg>
        <span>SkyScope</span>
      </a>
      <div className="search" ref={root}>
        <input
          ref={input}
          type="search"
          role="combobox"
          placeholder="Search for a town"
          aria-label="Search for a town"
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
        <button type="button" className="locate" onClick={onLocate} aria-label="Use my location" title="Use my location">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="6" />
            <circle cx="11" cy="11" r="1.8" fill="currentColor" stroke="none" />
            <path d="M11 2v3M11 17v3M2 11h3M17 11h3" />
          </svg>
        </button>
        {open && (
          <div className="results">
            {!searching && saved.length > 0 && <p className="results-title">Saved places</p>}
            {message && <p className="results-message" role="status">{message}</p>}
            <ul id={listId} role="listbox" aria-label={searching ? "Search results" : "Saved places"}>
              {options.map((place, i) => (
                <li key={keyOf(place)} role="option" id={`${listId}-${i}`} aria-selected={i === active}>
                  <button type="button" className="result" tabIndex={-1} onClick={() => pick(place)}>
                    <b>{place.name}</b>
                    <span>{describe(place)}</span>
                  </button>
                  {!searching && (
                    <button type="button" className="remove" onClick={() => onRemove(place)} aria-label={`Remove ${place.name} from saved places`}>
                      Remove
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </header>
  );
}
