import { useState, useEffect, useCallback } from 'react'
import { cards as builtinCards } from '../data/cards'
import { fetchRemoteCards } from '../lib/cardsApi'

// 내장 카드 + 교사가 추가한 카드(Supabase)를 합쳐서 돌려주는 훅
export function useCards() {
  const [remote, setRemote] = useState([])
  const [loading, setLoading] = useState(true)

  const reload = useCallback(async () => {
    setLoading(true)
    const r = await fetchRemoteCards()
    setRemote(r)
    setLoading(false)
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  return { all: [...builtinCards, ...remote], remote, loading, reload }
}
