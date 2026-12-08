export {};

declare global {
  interface Window {
    google?: {
      maps: {
        importLibrary: {
          (name: "places"): Promise<google.maps.PlacesLibrary>;
          (name: string): Promise<unknown>;
          bind(thisArg: unknown): typeof google.maps.importLibrary;
        };
      };
    };
  }

  namespace google.maps {
    function importLibrary(name: "places"): Promise<PlacesLibrary>;
    function importLibrary(name: string): Promise<unknown>;

    interface PlacesLibrary {
      AutocompleteSuggestion: typeof places.AutocompleteSuggestion;
      AutocompleteSessionToken: {
        new (): places.AutocompleteSessionToken;
      };
    }

    namespace places {
      interface AutocompleteSessionToken {}

      interface AutocompleteRequest {
        input: string;
        sessionToken?: AutocompleteSessionToken;
        includedRegionCodes?: string[];
        language?: string;
        region?: string;
      }

      interface AutocompleteSuggestion {
        placePrediction?: PlacePrediction;
      }

      namespace AutocompleteSuggestion {
        function fetchAutocompleteSuggestions(
          request: AutocompleteRequest,
        ): Promise<{ suggestions: AutocompleteSuggestion[] }>;
      }

      interface PlacePrediction {
        placeId?: string;
        text?: { text?: string; toString(): string };
        mainText?: { text?: string; toString(): string };
        secondaryText?: { text?: string; toString(): string };
        toPlace(): Place;
      }

      interface AddressComponent {
        longText?: string;
        shortText?: string;
        types?: string[];
      }

      interface Place {
        id?: string;
        formattedAddress?: string;
        displayName?: string;
        location?: LatLng;
        addressComponents?: AddressComponent[];
        fetchFields(options: { fields: string[] }): Promise<void>;
      }

      interface LatLng {
        lat(): number;
        lng(): number;
      }
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace google {}
}
