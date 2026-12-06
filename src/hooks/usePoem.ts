import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { getDayKey, todayStr } from '../lib/dates'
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

  useEffect(() => {
    fetchPoem()
  }, [startDate])

  return { poem, dayKey, loading, error, retry: fetchPoem }
}
