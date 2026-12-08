let loadPromise: Promise<typeof google.maps.importLibrary> | null = null;
let placesLibraryPromise: Promise<google.maps.PlacesLibrary> | null = null;

export function getGoogleMapsApiKey() {
  return import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() ?? "";
}

/**
 * Installs Google's dynamic importLibrary bootstrap, then returns importLibrary.
 * @see https://developers.google.com/maps/documentation/javascript/load-maps-js-api
 */
export function loadGoogleMaps(): Promise<typeof google.maps.importLibrary> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Maps can only load in the browser."));
  }

  if (window.google?.maps?.importLibrary) {
    return Promise.resolve(window.google.maps.importLibrary.bind(window.google.maps));
  }

  if (loadPromise) return loadPromise;

  const apiKey = getGoogleMapsApiKey();
  if (!apiKey) {
    return Promise.reject(
      new Error("Missing VITE_GOOGLE_MAPS_API_KEY in the environment."),
    );
  }

  loadPromise = new Promise((resolve, reject) => {
    try {
      ((g: Record<string, unknown>) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const w = window as any;
        const c = "google";
        const l = "importLibrary";
        const q = "__ib__";
        w[c] = w[c] || {};
        w[c].maps = w[c].maps || {};
        const d = w[c].maps;
        const r = new Set<string>();
        const e = new URLSearchParams();
        let h: Promise<void> | undefined;

        const u = () =>
          (h ??= new Promise<void>((f, n) => {
            const a = document.createElement("script");
            e.set("libraries", [...r].join(","));
            for (const k of Object.keys(g)) {
              e.set(
                k.replace(/[A-Z]/g, (t) => "_" + t[0].toLowerCase()),
                String(g[k]),
              );
            }
            e.set("callback", c + ".maps." + q);
            a.src = `https://maps.googleapis.com/maps/api/js?` + e;
            d[q] = f;
            a.onerror = () =>
              n(new Error("The Google Maps JavaScript API could not load."));
            const nonceScript = document.querySelector("script[nonce]");
            a.nonce =
              nonceScript instanceof HTMLScriptElement
                ? nonceScript.nonce
                : "";
            document.head.append(a);
          }));

        if (d[l]) {
          console.warn("The Google Maps JavaScript API only loads once.");
        } else {
          d[l] = (f: string, ...n: unknown[]) =>
            r.add(f) && u().then(() => d[l](f, ...n));
        }
      })({
        key: apiKey,
        v: "weekly",
      });

      if (!window.google?.maps?.importLibrary) {
        reject(new Error("Google Maps bootstrap failed."));
        loadPromise = null;
        return;
      }

      resolve(window.google.maps.importLibrary.bind(window.google.maps));
    } catch (error) {
      loadPromise = null;
      reject(error instanceof Error ? error : new Error(String(error)));
    }
  });

  return loadPromise;
}

export async function loadPlacesLibrary() {
  if (placesLibraryPromise) return placesLibraryPromise;
  placesLibraryPromise = (async () => {
    const importLibrary = await loadGoogleMaps();
    return (await importLibrary("places")) as google.maps.PlacesLibrary;
  })();
  return placesLibraryPromise;
}

export type SelectedPlaceAddress = {
  formattedAddress: string;
  placeId: string;
  lat: number;
  lng: number;
  city?: string;
  state?: string;
};

export type PlaceSuggestion = {
  id: string;
  label: string;
  secondary?: string;
  prediction: google.maps.places.PlacePrediction;
};

function componentLongText(
  components: google.maps.places.AddressComponent[] | undefined,
  type: string,
) {
  return (
    components
      ?.find((component) => component.types?.includes(type))
      ?.longText?.trim() || undefined
  );
}

export async function fetchPlaceSuggestions(
  input: string,
  sessionToken: google.maps.places.AutocompleteSessionToken,
): Promise<PlaceSuggestion[]> {
  const trimmed = input.trim();
  if (trimmed.length < 2) return [];

  const { AutocompleteSuggestion } = await loadPlacesLibrary();
  const { suggestions } =
    await AutocompleteSuggestion.fetchAutocompleteSuggestions({
      input: trimmed,
      sessionToken,
      includedRegionCodes: ["ng"],
      region: "ng",
      language: "en",
    });

  const results: PlaceSuggestion[] = [];
  suggestions.forEach((suggestion, index) => {
    const prediction = suggestion.placePrediction;
    if (!prediction) return;
    const label =
      prediction.mainText?.text?.trim() ||
      prediction.text?.text?.trim() ||
      prediction.text?.toString().trim() ||
      "";
    if (!label) return;
    results.push({
      id: prediction.placeId || `${label}-${index}`,
      label,
      secondary: prediction.secondaryText?.text?.trim() || undefined,
      prediction,
    });
  });
  return results;
}

export async function resolvePlacePrediction(
  prediction: google.maps.places.PlacePrediction,
): Promise<SelectedPlaceAddress | null> {
  const place = prediction.toPlace();
  await place.fetchFields({
    fields: [
      "id",
      "formattedAddress",
      "location",
      "displayName",
      "addressComponents",
    ],
  });

  const formattedAddress =
    place.formattedAddress?.trim() || place.displayName?.trim() || "";
  const location = place.location;
  if (!formattedAddress || !location) return null;

  return {
    formattedAddress,
    placeId: place.id ?? prediction.placeId ?? "",
    lat: location.lat(),
    lng: location.lng(),
    city:
      componentLongText(place.addressComponents, "locality") ||
      componentLongText(place.addressComponents, "postal_town") ||
      componentLongText(
        place.addressComponents,
        "administrative_area_level_2",
      ),
    state: componentLongText(
      place.addressComponents,
      "administrative_area_level_1",
    ),
  };
}

export async function createAutocompleteSessionToken() {
  const { AutocompleteSessionToken } = await loadPlacesLibrary();
  return new AutocompleteSessionToken();
}
