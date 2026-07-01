import { speakLetters } from '../utils/speak'

// 한 가지 폰트(인쇄체 또는 손글씨)로 대문자 줄 + 소문자 줄을 보여주는 칸
function FontColumn({ fontFamily, word }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className="flex flex-col items-center leading-tight text-slate-800"
        style={{ fontFamily }}
      >
        {/* 대문자 줄 */}
        <span className="text-4xl font-bold sm:text-5xl">
          {word.toUpperCase()}
        </span>
        {/* 소문자 줄 */}
        <span className="text-3xl sm:text-4xl">{word.toLowerCase()}</span>
      </div>
    </div>
  )
}

// 카드 뒷면: 인쇄체 / 손글씨 두 칸을 나란히, 각 칸에 대문자·소문자
// 그 아래 발음 듣기 버튼 (음성으로 최종 확인)
export default function CardBack({ letters }) {
  const word = letters.join('')

  // 발음 버튼: 카드 뒤집기로 전파되지 않도록 막고 소리만 재생
  const handleSpeak = (e) => {
    e.stopPropagation()
    speakLetters(letters)
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-between rounded-2xl border border-slate-700 bg-slate-100 p-4">
      {/* 인쇄체 / 손글씨 나란히 (가운데로) */}
      <div className="flex flex-1 items-center justify-center gap-6">
        <FontColumn fontFamily="'Andika', serif" word={word} />
        <div className="w-px self-stretch bg-slate-300" />
        <FontColumn
          fontFamily="'Comic Neue', 'Comic Sans MS', cursive"
          word={word}
        />
      </div>

      {/* 발음 듣기: 검은 헤드폰 아이콘만 (글자 감상에 방해되지 않게 맨 아래) */}
      <button
        type="button"
        onClick={handleSpeak}
        aria-label="발음 듣기"
        className="text-slate-900 transition hover:text-sky-600 active:scale-90"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-7 w-7"
          aria-hidden="true"
        >
          <path d="M12 3a9 9 0 0 0-9 9v5a3 3 0 0 0 3 3h1a1 1 0 0 0 1-1v-6a1 1 0 0 0-1-1H5v-1a7 7 0 0 1 14 0v1h-2a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h1a3 3 0 0 0 3-3v-5a9 9 0 0 0-9-9Z" />
        </svg>
      </button>
    </div>
  )
}
