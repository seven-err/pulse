import type { Letter } from "../types/pulse";

export type LetterFontStyle = Letter["fontStyle"];

export function getLetterFontClass(
  fontStyle?: string,
  size: "sm" | "md" = "md"
): string {
  const classicSize = size === "sm" ? "text-sm leading-7" : "text-sm leading-7";
  const handwrittenSize = size === "sm" ? "text-base leading-7" : "text-lg leading-8";

  switch (fontStyle) {
    case "handwritten":
      return `letter-font-handwritten ${handwrittenSize}`;
    case "elegant":
      return `letter-font-elegant ${classicSize}`;
    case "typewriter":
      return `letter-font-typewriter ${classicSize}`;
    default:
      return `letter-font-classic ${classicSize}`;
  }
}
