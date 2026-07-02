// 양면인쇄용 플래시카드 시트
// - 그림 페이지(앞면)와 알파벳 페이지(뒷면)를 번갈아 생성
// - 뒷면은 열 순서를 좌우로 뒤집어, 양면인쇄(긴 쪽 넘김) 후 앞뒤가 맞도록 정렬
// - A4 한 장에 몇 장을 넣을지(2/4/8장)를 layout prop으로 선택

// 한 페이지당 장수별 배치(열×행)
const LAYOUTS = {
  2: { cols: 1, rows: 2 },
  4: { cols: 2, rows: 2 },
  8: { cols: 2, rows: 4 },
}

// 배열을 페이지 단위로 자른다
function chunk(arr, size) {
  const out = []
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size))
  return out
}

// 한 행씩 좌우(열) 순서를 뒤집는다 → 양면인쇄 뒷면 정렬용
function mirrorColumns(pageCards, cols, rows) {
  const result = []
  for (let r = 0; r < rows; r++) {
    const row = pageCards.slice(r * cols, r * cols + cols)
    // 실제 카드가 없는 칸(빈칸)도 채워 위치를 유지
    while (row.length < cols) row.push(null)
    result.push(...row.reverse())
  }
  return result
}

// 카드 뒷면 한 칸: 바탕(인쇄체) + Comic Sans(손글씨), 대문자줄/소문자줄
function BackCell({ card, label }) {
  if (!card) return <div className="print-cell" />
  const word = card.letters.join('')
  return (
    <div className="print-cell">
      <div className="print-back">
        <div className="print-letters">
          <span className="print-serif">{word.toUpperCase()}</span>
          <span className="print-comic">{word.toUpperCase()}</span>
          <span className="print-serif print-lower">{word.toLowerCase()}</span>
          <span className="print-comic print-lower">{word.toLowerCase()}</span>
        </div>
      </div>
      <span className="print-index">{label}</span>
    </div>
  )
}

// 카드 앞면 한 칸: 이미지
function FrontCell({ card, label }) {
  if (!card) return <div className="print-cell" />
  return (
    <div className="print-cell">
      <div className="print-front">
        <img src={card.img} alt={card.name} />
      </div>
      <span className="print-index">{label}</span>
    </div>
  )
}

export default function PrintSheets({ cards, layout = 8 }) {
  const { cols, rows } = LAYOUTS[layout] || LAYOUTS[8]
  const perPage = cols * rows
  const pages = chunk(cards, perPage)

  return (
    <div className={`print-root print-layout-${layout}`}>
      {pages.map((pageCards, p) => {
        const backCards = mirrorColumns(pageCards, cols, rows)
        const gridStyle = {
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
        }
        return (
          <div key={p}>
            {/* 앞면(그림) 페이지 */}
            <div className="print-page">
              <div className="print-grid" style={gridStyle}>
                {pageCards.map((card, i) => (
                  <FrontCell
                    key={`f-${p}-${i}`}
                    card={card}
                    label={card ? `${p * perPage + i + 1}` : ''}
                  />
                ))}
              </div>
            </div>

            {/* 뒷면(알파벳) 페이지 — 열 순서 반전 */}
            <div className="print-page">
              <div className="print-grid" style={gridStyle}>
                {backCards.map((card, i) => (
                  <BackCell
                    key={`b-${p}-${i}`}
                    card={card}
                    label={card ? `${cards.indexOf(card) + 1}` : ''}
                  />
                ))}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
