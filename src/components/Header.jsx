// 상단 헤더: 앱 제목("이미아는알파벳" → 이·알·파 강조)과 만든이를 보여준다
export default function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-900/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-4">
        {/* 로고 배지: 줄임말 "이알파" */}
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-indigo-500 text-sm font-black text-white shadow-lg">
          이알파
        </div>
        <div>
          {/* 제목: 이·알·파 글자만 색으로 강조해서 줄임말이 한눈에 보이게 */}
          <h1 className="text-lg font-bold text-slate-100 sm:text-xl">
            <span className="text-sky-400">이</span>미아는
            <span className="text-sky-400">알</span>
            <span className="text-sky-400">파</span>벳
          </h1>
          <p className="text-xs text-slate-400 sm:text-sm">
            우리의 생활 속 숨은 알파벳 찾기
          </p>
        </div>
      </div>

      {/* 만든이 표시 */}
      <div className="border-t border-slate-800/60 bg-slate-900/40">
        <p className="mx-auto max-w-5xl px-4 py-1.5 text-right text-[11px] text-slate-500">
          만든이 · 산곡남초 6학년 학생들 &amp; 미현샘
        </p>
      </div>
    </header>
  )
}
