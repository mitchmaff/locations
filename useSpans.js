import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export function useSpans() {
  const [spans, setSpans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Initial fetch
    const fetchSpans = async () => {
      const { data, error } = await supabase
        .from('spans')
        .select('*')
        .order('start_date', { ascending: true })

      if (error) {
        setError(error.message)
      } else {
        setSpans(data || [])
      }
      setLoading(false)
    }

    fetchSpans()

    // Real-time subscription
    const channel = supabase
      .channel('spans-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'spans' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setSpans(prev => [...prev, payload.new].sort((a, b) => a.start_date.localeCompare(b.start_date)))
        } else if (payload.eventType === 'UPDATE') {
          setSpans(prev => prev.map(s => s.id === payload.new.id ? payload.new : s))
        } else if (payload.eventType === 'DELETE') {
          setSpans(prev => prev.filter(s => s.id !== payload.old.id))
        }
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const createSpan = async (spanData) => {
    const { error } = await supabase.from('spans').insert([spanData])
    if (error) throw error
  }

  const updateSpan = async (id, spanData) => {
    const { error } = await supabase.from('spans').update(spanData).eq('id', id)
    if (error) throw error
  }

  const deleteSpan = async (id) => {
    const { error } = await supabase.from('spans').delete().eq('id', id)
    if (error) throw error
  }

  return { spans, loading, error, createSpan, updateSpan, deleteSpan }
}
