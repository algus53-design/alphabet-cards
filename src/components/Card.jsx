import { useState } from 'react'
import CardBack from './CardBack'

// 카드 1개: 누르면 3D로 뒤집힌다
// - 앞면: 친숙한 로고 이미지 + 이름
// - 뒷면: 그 안의 알파벳 (대문자+소문자)
export default function Card({ card, onSeen }) {
  const [flipped, setFlipped] = useState(false)

  // 엔터/스페이스로도 뒤집을 수 있게 (div를 버튼처럼)
  const toggle = () => {
    setFlipped((v) => {
      // 앞면 → 뒷면으로 뒤집는 순간 "봤음"으로 기록
      if (!v) onSeen?.(card.id)
      return !v
    })
  }
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      toggle()
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={toggle}
      onKeyDown={handleKeyDown}
      aria-label={`${card.name} 카드 뒤집기`}
      className="group block w-full cursor-pointer [perspective:1000px] focus:outline-none"
    >
      {/* 뒤집히는 안쪽 컨테이너 (정사각형 비율) */}
      <div
        className={
          'relative aspect-square w-full rounded-2xl transition-transform duration-500 [transform-style:preserve-3d] ' +
          (flipped ? '[transform:rotateY(180deg)]' : '')
        }
      >
        {/* 앞면: 이미지만 (부가 텍스트가 많은 이미지는 타겟 글자에 강조 박스 표시) */}
        <div className="absolute inset-0 flex items-center justify-center rounded-2xl border border-slate-700 bg-white p-3 shadow-lg [backface-visibility:hidden]">
          {card.highlight ? (
            // aspect로 이미지 실제 비율을 고정해, 강조 박스 %가 실제 이미지 위치와 정확히 맞도록 함
            <div
              className="relative max-h-[85%] max-w-[90%]"
              style={{ aspectRatio: card.aspect }}
            >
              <img
                src={card.img}
                alt={card.name}
                className="h-full w-full object-contain"
              />
              <div
                className="pointer-events-none absolute rounded-md"
                style={{
                  top: card.highlight.top,
                  left: card.highlight.left,
                  width: card.highlight.width,
                  height: card.highlight.height,
                  // 테두리를 글자 바깥으로 밀어내(outline-offset) 글씨를 침범하지 않게
                  outline: '3px solid #f59e0b',
                  outlineOffset: '5px',
                }}
              />
            </div>
          ) : (
            <img
              src={card.img}
              alt={card.name}
              className="max-h-[85%] w-auto max-w-[90%] object-contain"
            />
          )}
        </div>

        {/* 뒷면 (180도 회전된 상태로 뒤에 깔림) */}
        <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <CardBack letters={card.letters} />
        </div>
      </div>
    </div>
  )
}
