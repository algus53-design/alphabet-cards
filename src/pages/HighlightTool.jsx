import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { cards } from '../data/cards'

// 강조 박스 좌표 찾기 도구
// - 카드를 고르고, 이미지 위에서 타겟 글자를 마우스로 드래그하면
//   top/left/width/height(%)를 계산해 바로 붙여넣을 수 있는 형태로 보여준다
export default function HighlightTool() {
  const [cardId, setCardId] = useState(cards[0].id)
  const card = cards.find((c) => c.id === cardId)

  const imgRef = useRef(null)
  const [start, setStart] = useState(null) // 드래그 시작점 (%)
  const [box, setBox] = useState(null) // 확정된/그리는 중인 박스 (%)
  const [dragging, setDragging] = useState(false)

  // 마우스 위치를 이미지 대비 %로 변환
  const toPercent = (e) => {
    const rect = imgRef.current.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    return {
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y)),
    }
  }

  const handleDown = (e) => {
    const p = toPercent(e)
    setStart(p)
    setBox({ left: p.x, top: p.y, width: 0, height: 0 })
    setDragging(true)
  }
  const handleMove = (e) => {
    if (!dragging || !start) return
    const p = toPercent(e)
    setBox({
      left: Math.min(start.x, p.x),
      top: Math.min(start.y, p.y),
      width: Math.abs(p.x - start.x),
      height: Math.abs(p.y - start.y),
    })
  }
  const handleUp = () => setDragging(false)

  // 소수점 1자리로 정리
  const r = (n) => Math.round(n * 10) / 10
  const snippet = box
    ? `highlight: { top: '${r(box.top)}%', left: '${r(box.left)}%', width: '${r(box.width)}%', height: '${r(box.height)}%' },`
    : ''

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-6 text-slate-100">
      <div className="mx-auto max-w-xl">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-lg font-bold">강조 박스 좌표 찾기</h1>
          <Link to="/admin" className="text-sm text-slate-400 hover:text-slate-200">
            관리자 →
          </Link>
        </div>

        {/* 카드 선택 */}
        <label className="mb-3 block text-sm text-slate-400">
          카드 선택
          <select
            value={cardId}
            onChange={(e) => {
              setCardId(e.target.value)
              setBox(null)
              setStart(null)
            }}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100"
          >
            {cards.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.letters.join('')})
              </option>
            ))}
          </select>
        </label>

        <p className="mb-2 text-xs text-slate-500">
          아래 이미지에서 타겟 글자를 <b className="text-slate-300">마우스로 드래그</b>
          하세요. (노란색 = 현재 저장된 위치, 파란색 = 새로 그린 박스)
        </p>

        {/* 이미지 + 드래그 영역 */}
        <div
          className="relative mx-auto w-full max-w-md cursor-crosshair select-none rounded-lg bg-white"
          onMouseDown={handleDown}
          onMouseMove={handleMove}
          onMouseUp={handleUp}
          onMouseLeave={handleUp}
        >
          <img
            ref={imgRef}
            src={card.img}
            alt={card.name}
            draggable={false}
            className="w-full"
            style={{ aspectRatio: card.aspect || '1/1', objectFit: 'contain' }}
          />

          {/* 현재 저장된 강조 위치 (참고용) */}
          {card.highlight && (
            <div
              className="pointer-events-none absolute rounded border-2 border-amber-400/70"
              style={{
                top: card.highlight.top,
                left: card.highlight.left,
                width: card.highlight.width,
                height: card.highlight.height,
              }}
            />
          )}

          {/* 새로 그리는 박스 */}
          {box && (
            <div
              className="pointer-events-none absolute border-2 border-sky-500 bg-sky-500/20"
              style={{
                top: `${box.top}%`,
                left: `${box.left}%`,
                width: `${box.width}%`,
                height: `${box.height}%`,
              }}
            />
          )}
        </div>

        {/* 결과 값 */}
        <div className="mt-4 rounded-lg border border-slate-800 bg-slate-900 p-4">
          <p className="mb-2 text-xs text-slate-400">아래 값을 저에게 그대로 보내주세요</p>
          <code className="block break-all rounded bg-slate-950 p-3 text-sm text-sky-300">
            {snippet || '이미지에서 드래그하면 좌표가 여기 나와요'}
          </code>
          {snippet && (
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(snippet)}
              className="mt-3 rounded-lg bg-sky-500 px-4 py-2 text-sm font-bold text-white hover:bg-sky-600"
            >
              복사
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
