import computersImage from "@/assets/vecteezy_minimalist-imac-setup-with-green-display_69734053.png";
import filingImage from "@/assets/vecteezy_four-colorful-binders-in-a-row-isolated-on-transparent_86448170.png";
import furnitureImage from "@/assets/vecteezy_chair-isolated-on-transparent-background_48723245.png";
import hygieneImage from "@/assets/vecteezy_blue-detergent-bottles-sponges-cleaning-brush_87865748.png";
import pantryImage from "@/assets/vecteezy_a-coffee-maker-coffee-cup-and-knife-on-a-white-background_47308609.png";
import paperImage from "@/assets/vecteezy_black-wire-inbox-tray-with-blank-white-paper_87471723.png";
import printingImage from "@/assets/vecteezy_realistic-printer-on-transparent-background_59494201.png";
import writingImage from "@/assets/vecteezy_a-collection-of-various-stylish-writing-pens-neatly_87951166.png";
import type { IconWeight } from "@phosphor-icons/react";

export const categoryImages: Partial<Record<string, string>> = {
  "breakroom-pantry": pantryImage,
  "computers-accessories": computersImage,
  "filing-organisation": filingImage,
  "hygiene-cleaning": hygieneImage,
  "office-furniture": furnitureImage,
  "paper-notebooks": paperImage,
  "printing-consumables": printingImage,
  "writing-correction": writingImage,
};

export type ProductMediaSlide =
  | { id: string; kind: "image"; src: string }
  | { id: string; kind: "icon"; weight: IconWeight };

export function productMediaSlides(
  categorySlug: string,
  images?: string[],
): ProductMediaSlide[] {
  if (images && images.length > 0) {
    return images.map((src, index) => ({
      id: `photo-${index}`,
      kind: "image" as const,
      src,
    }));
  }

  const image = categoryImages[categorySlug];
  const slides: ProductMediaSlide[] = [];

  if (image) {
    slides.push({ id: "photo", kind: "image", src: image });
  }

  slides.push(
    { id: "icon-regular", kind: "icon", weight: "regular" },
    { id: "icon-duotone", kind: "icon", weight: "duotone" },
    { id: "icon-thin", kind: "icon", weight: "thin" },
    { id: "icon-bold", kind: "icon", weight: "bold" },
    { id: "icon-light", kind: "icon", weight: "light" },
  );

  return slides.slice(0, 5);
}
