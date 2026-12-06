export interface WordByWord {
  char: string
  jyutping: string
  meaning: string
}

export interface LineByLine {
  zh: string
  jyutping: string
  en: string
  words: WordByWord[]
}

export interface VocabEntry {
  character: string
  jyutping: string
  meaning: string
  note?: string
}

export interface DailyImages {
  [day: string]: string  // "thu" (day 0): url, "fri" (day 1): url, etc.
}

export interface Poem {
  id: string
  date: string                   // date this poem starts (see poemStartDate)
  title_zh: string
  title_en: string
  author_zh: string
  author_en: string
  lines_zh: string[]
  lines_jyutping: string[]
  translation_en: string
  line_by_line: LineByLine[]
  vocabulary: VocabEntry[]
  author_bio: string
  poem_background: string
  literary_note: string
  sources: string[]
  season_hint: 'spring' | 'summer' | 'autumn' | 'winter' | null
  image_prompts: string[] | null  // 7 prompts, day 0 through day 6
  daily_images: DailyImages | null
  created_at: string
}

export type Season = 'spring' | 'summer' | 'autumn' | 'winter'

export const DAY_KEYS = ['thu', 'fri', 'sat', 'sun', 'mon', 'tue', 'wed'] as const
export type DayKey = typeof DAY_KEYS[number]
