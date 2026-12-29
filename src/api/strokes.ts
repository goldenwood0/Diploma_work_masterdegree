import { z } from "zod"
import type { CourseLanguage } from "../app/course"
import manifest from "./strokeManifest.json"
import manifestJa from "./strokeManifestJa.json"
import manifestKo from "./strokeManifestKo.json"

export const strokeSchema = z.object({
  strokes: z.array(z.string().min(1).max(30000).regex(/^[MmZzLlHhVvCcSsQqTtAa\d\s.,+\-]+$/)).min(1).max(64),
  medians: z.array(z.array(z.tuple([z.number().finite(), z.number().finite()])).min(2).max(1000)).min(1).max(64),
}).refine((value) => value.strokes.length === value.medians.length)
export type StrokeData = z.infer<typeof strokeSchema>
const characters: Record<CourseLanguage, string | string[]> = { zh: manifest.characters, ja: manifestJa.characters, ko: manifestKo.characters }
// Japanese glyphs and stroke order differ from Chinese ones, so each language has its own files.
export function hasStrokes(character: string, language: CourseLanguage = "zh") {
  return Array.from(characters[language]).includes(character)
}
export async function getStrokes(character: string, signal: AbortSignal, language: CourseLanguage = "zh") {
  if (!hasStrokes(character, language)) return null
  const response = await fetch(`/strokes/${language === "zh" ? "" : `${language}/`}${character.codePointAt(0)!.toString(16)}.json`, { signal })
  if (!response.ok) throw new Error("Stroke data unavailable")
  return strokeSchema.parse(await response.json())
}
