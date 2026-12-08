import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  createAutocompleteSessionToken,
  fetchPlaceSuggestions,
  resolvePlacePrediction,
  type PlaceSuggestion,
  type SelectedPlaceAddress,
} from "@/shared/lib/google-maps";
import { Input } from "@/shared/components/ui/input";
import { cn } from "cn";

type AddressAutocompleteProps = {
  id: string;
  value: string;
  placeholder?: string;
  invalid?: boolean;
  disabled?: boolean;
  className?: string;
  onAddressChange: (value: string) => void;
  onPlaceSelect: (place: SelectedPlaceAddress) => void;
};

const DEBOUNCE_MS = 280;

export function AddressAutocomplete({
  id,
  value,
  placeholder = "Start typing an address",
  invalid,
  disabled,
  className,
  onAddressChange,
  onPlaceSelect,
}: AddressAutocompleteProps) {
  const listId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const blurTimeoutRef = useRef<number | null>(null);
  const requestIdRef = useRef(0);
  const skipSearchRef = useRef(false);
  const focusedRef = useRef(false);
  const sessionTokenRef =
    useRef<google.maps.places.AutocompleteSessionToken | null>(null);

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    return () => {
      if (blurTimeoutRef.current) window.clearTimeout(blurTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (skipSearchRef.current) {
      skipSearchRef.current = false;
      return;
    }

    if (!focusedRef.current) {
      setOpen(false);
      setLoading(false);
      return;
    }

    const query = value.trim();
    if (query.length < 3) {
      setSuggestions([]);
      setLoading(false);
      setActiveIndex(-1);
      setOpen(false);
      setHasSearched(false);
      return;
    }

    let cancelled = false;
    const requestId = ++requestIdRef.current;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        if (!sessionTokenRef.current) {
          sessionTokenRef.current = await createAutocompleteSessionToken();
        }
        const next = await fetchPlaceSuggestions(
          query,
          sessionTokenRef.current,
        );
        if (cancelled || requestId !== requestIdRef.current) return;
        setSuggestions(next);
        setActiveIndex(-1);
        setHasSearched(true);
        setOpen(true);
        setErrorMessage(null);
      } catch (error) {
        console.error("[AddressAutocomplete]", error);
        if (cancelled || requestId !== requestIdRef.current) return;
        setSuggestions([]);
        setHasSearched(false);
        setOpen(false);
        setErrorMessage(
          "Address search is unavailable right now. You can still type the full address.",
        );
      } finally {
        if (!cancelled && requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    }, DEBOUNCE_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [value]);

  useEffect(() => {
    if (activeIndex < 0 || !listRef.current) return;
    const option = listRef.current.querySelector<HTMLElement>(
      `#${CSS.escape(`${listId}-option-${activeIndex}`)}`,
    );
    option?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, listId]);

  async function selectSuggestion(suggestion: PlaceSuggestion) {
    const preview = suggestion.secondary
      ? `${suggestion.label}, ${suggestion.secondary}`
      : suggestion.label;

    skipSearchRef.current = true;
    setOpen(false);
    setSuggestions([]);
    setActiveIndex(-1);
    setHasSearched(false);
    setLoading(false);
    onAddressChange(preview);

    try {
      const place = await resolvePlacePrediction(suggestion.prediction);
      sessionTokenRef.current = null;
      if (!place) return;
      skipSearchRef.current = true;
      onAddressChange(place.formattedAddress);
      onPlaceSelect(place);
      setErrorMessage(null);
    } catch (error) {
      console.error("[AddressAutocomplete]", error);
      setErrorMessage("Couldn’t confirm that address. Try another suggestion.");
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!open) {
      if (event.key === "Escape") setOpen(false);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (suggestions.length === 0) return;
      setActiveIndex((current) =>
        current < suggestions.length - 1 ? current + 1 : 0,
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (suggestions.length === 0) return;
      setActiveIndex((current) =>
        current <= 0 ? suggestions.length - 1 : current - 1,
      );
      return;
    }

    if (event.key === "Enter") {
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        event.preventDefault();
        void selectSuggestion(suggestions[activeIndex]);
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    }
  }

  const showPanel = open && (loading || hasSearched);

  return (
    <div className="relative w-full">
      <Input
        id={id}
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        aria-invalid={invalid}
        aria-autocomplete="list"
        aria-controls={listId}
        aria-expanded={showPanel}
        aria-busy={loading || undefined}
        aria-activedescendant={
          activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined
        }
        role="combobox"
        disabled={disabled}
        className={className}
        onChange={(event) => {
          onAddressChange(event.target.value);
          setErrorMessage(null);
        }}
        onFocus={() => {
          focusedRef.current = true;
          if (blurTimeoutRef.current) {
            window.clearTimeout(blurTimeoutRef.current);
            blurTimeoutRef.current = null;
          }
          if (suggestions.length > 0 || hasSearched) setOpen(true);
        }}
        onBlur={() => {
          focusedRef.current = false;
          blurTimeoutRef.current = window.setTimeout(() => {
            setOpen(false);
          }, 120);
        }}
        onKeyDown={handleKeyDown}
      />

      {showPanel ? (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          className="absolute top-full left-0 z-50 mt-1.5 max-h-60 w-full overflow-auto rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-xs"
        >
          {loading && suggestions.length === 0 ? (
            <li className="px-3 py-2.5 text-[13px] text-muted-foreground">
              Searching…
            </li>
          ) : null}

          {!loading && hasSearched && suggestions.length === 0 ? (
            <li className="px-3 py-2.5 text-[13px] text-muted-foreground">
              No matching addresses. Try a street or landmark.
            </li>
          ) : null}

          {suggestions.map((suggestion, index) => {
            const active = index === activeIndex;
            return (
              <li key={suggestion.id} role="presentation">
                <button
                  id={`${listId}-option-${index}`}
                  type="button"
                  role="option"
                  aria-selected={active}
                  className={cn(
                    "flex w-full flex-col items-start gap-0.5 rounded-lg px-3 py-2 text-left transition-colors",
                    active
                      ? "bg-muted text-navy"
                      : "text-navy hover:bg-muted/70",
                  )}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => void selectSuggestion(suggestion)}
                >
                  <span className="text-[13px] font-medium">
                    {suggestion.label}
                  </span>
                  {suggestion.secondary ? (
                    <span className="text-xs text-muted-foreground">
                      {suggestion.secondary}
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

      {errorMessage ? (
        <p className="mt-1.5 text-xs text-muted-foreground">{errorMessage}</p>
      ) : null}
    </div>
  );
}
