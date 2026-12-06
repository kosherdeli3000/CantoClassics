import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { getDayKey, poemStartDate, todayStr } from '../lib/dates'
import type { Poem, DayKey } from '../types/poem'

interface UsePoemResult {
  poem: Poem | null
  dayKey: DayKey
  loading: boolean
  error: string | null
  retry: () => void
}

/** Load the poem stored under `startDate`, generating it if it doesn't exist
 *  yet. `startDate` must be a poem start date (see poemStartDate). */
export function usePoem(startDate: string): UsePoemResult {
  const [poem, setPoem] = useState<Poem | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const dayKey = getDayKey(startDate, todayStr())

  async function fetchPoem() {
    setLoading(true)
    setError(null)

    try {
      const { data: existing } = await supabase
        .from('poems')
        .select('*')
        .eq('date', startDate)
        .single()

      if (existing) {
        setPoem(existing as Poem)
        setLoading(false)
        fillTodaysImage(existing as Poem)
        return
      }

      // If not found, call the edge function to generate
      const { data, error: fnError } = await supabase.functions.invoke(
        'generate-poem',
        { body: { date: startDate } }
      )

      if (fnError) throw new Error(fnError.message)
      if (data?.error) throw new Error(data.error)

      setPoem(data as Poem)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load poem')
    } finally {
      setLoading(false)
    }
  }

  // Each poem has an evolving painting per day, but only the first is made
  // when the poem is generated. If today's is missing on the poem that is
  // showing today, ask the edge function to paint it, without holding up the
  // poem itself.
  async function fillTodaysImage(existing: Poem) {
    const today = todayStr()
    if (poemStartDate(today) !== startDate) return
    if (existing.daily_images?.[dayKey] || !existing.image_prompts?.length) return

    const { data } = await supabase.functions.invoke('generate-poem', {
      body: { date: today },
    })
    if (data && !data.error && data.date === startDate) setPoem(data as Poem)
  }

  useEffect(() => {
    fetchPoem()
  }, [startDate])

  return { poem, dayKey, loading, error, retry: fetchPoem }
}
