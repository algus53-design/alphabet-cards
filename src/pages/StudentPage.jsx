import { useState, useEffect, useRef } from 'react'
import Header from '../components/Header'
import Card from '../components/Card'
import { useCards } from '../hooks/useCards'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { shuffleSpread } from '../utils/shuffle'

// 학생 페이지: 한 화면에 카드 1장씩, 이전/다음으로 넘겨본다
export default function StudentPage() {
  const [index, setIndex] = useState(0)

  // 내장 카드 + 교사 추가 카드
  const { all, loading } = useCards()

  // 카드 순서: 카드 수가 바뀌면(교사 카드가 로드되면) 다시 섞는다
  // (같은 첫 글자가 연달아 안 나오게)
  const [deck, setDeck] = useState([])
  const shuffledCount = useRef(0)
  useEffect(() => {
    if (!loading && all.length > 0 && all.length !== shuffledCount.current) {
      shuffledCount.current = all.length
      setDeck(shuffleSpread(all, (c) => c.letters[0]))
      setIndex(0)
    }
  }, [loading, all])

  const total = deck.length

  // 본 카드 id 목록 (localStorage에 저장 — 새로고침해도 유지)
  const [seenIds, setSeenIds] = useLocalStorage('alpha-seen', [])

  // 카드를 뒤집으면 "봤음"으로 기록 (중복 없이 추가)
  const markSeen = (id) => {
    setSeenIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }

  // 이전/다음 (끝에서 반대편으로 순환)
  const goPrev = () => setIndex((i) => (i - 1 + total) % total)
  const goNext = () => setIndex((i) => (i + 1) % total)

  // 아직 카드 준비 중이면 로딩 표시
  if (total === 0) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
        <Header />
        <div className="flex flex-1 items-center justify-center text-slate-500">
          카드를 불러오는 중…
        </div>
      </div>
    )
  }

  const card = deck[index]
  const seenCount = seenIds.length

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <Header />

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center px-4 py-6">
        {/* 진도 표시: 현재 위치 + 지금까지 본 카드 수 */}
        <div className="mb-4 flex w-full max-w-xs items-center justify-between text-sm text-slate-400">
          <span>
            {index + 1} / {total}
          </span>
          <span className="rounded-full bg-slate-800 px-3 py-1 text-xs">
            👀 본 카드 {seenCount} / {total}
          </span>
        </div>

        {/* 진도 막대 */}
        <div className="mb-4 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-sky-500 transition-all duration-300"
            style={{ width: `${(seenCount / total) * 100}%` }}
          />
        </div>

        {/* 카드 1장 (key로 카드가 바뀔 때마다 앞면부터 다시 시작) */}
        <div className="w-full max-w-xs">
          <Card key={card.id} card={card} onSeen={markSeen} />
        </div>

        {/* 이전 / 다음 버튼 */}
        <div className="mt-6 flex w-full max-w-xs items-center justify-between gap-4">
          <button
            type="button"
            onClick={goPrev}
            className="flex-1 rounded-xl bg-slate-800 py-3 font-bold text-slate-100 shadow transition hover:bg-slate-700 active:scale-95"
          >
            ← 이전
          </button>
          <button
            type="button"
            onClick={goNext}
            className="flex-1 rounded-xl bg-sky-500 py-3 font-bold text-white shadow transition hover:bg-sky-600 active:scale-95"
          >
            다음 →
          </button>
        </div>
      </main>
    </div>
  )
}
