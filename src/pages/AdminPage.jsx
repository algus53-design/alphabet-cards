import { useState } from 'react'
import { Link } from 'react-router-dom'
import PrintSheets from '../components/PrintSheets'
import AdminUpload from '../components/AdminUpload'
import { useCards } from '../hooks/useCards'

// 관리자 비밀번호 (배포 시 .env의 VITE_ADMIN_PASSWORD로 지정, 없으면 기본값)
const ADMIN_PW = import.meta.env.VITE_ADMIN_PASSWORD || 'teacher'

// 비밀번호 잠금 화면
function PasswordGate({ onUnlock }) {
  const [pw, setPw] = useState('')
  const [error, setError] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    if (pw === ADMIN_PW) {
      sessionStorage.setItem('admin-ok', '1')
      onUnlock()
    } else {
      setError(true)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <form
        onSubmit={submit}
        className="w-full max-w-xs rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center"
      >
        <h1 className="mb-1 text-lg font-bold text-slate-100">관리자 로그인</h1>
        <p className="mb-4 text-xs text-slate-400">선생님용 페이지입니다</p>
        <input
          type="password"
          value={pw}
          onChange={(e) => {
            setPw(e.target.value)
            setError(false)
          }}
          placeholder="비밀번호"
          autoFocus
          className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-center text-slate-100 outline-none focus:border-sky-500"
        />
        {error && (
          <p className="mt-2 text-xs text-rose-400">비밀번호가 틀렸어요</p>
        )}
        <button
          type="submit"
          className="mt-4 w-full rounded-xl bg-sky-500 py-2.5 font-bold text-white transition hover:bg-sky-600 active:scale-95"
        >
          들어가기
        </button>
        <Link
          to="/"
          className="mt-3 block text-xs text-slate-500 hover:text-slate-300"
        >
          ← 학생 페이지로
        </Link>
      </form>
    </div>
  )
}

export default function AdminPage() {
  const [unlocked, setUnlocked] = useState(
    () => sessionStorage.getItem('admin-ok') === '1',
  )

  // 내장 카드 + 교사가 추가한 카드 (인쇄/목록에 함께 사용)
  const { all, remote, reload } = useCards()

  // 한 장(A4)에 넣을 카드 수 (2/4/8)
  const [layout, setLayout] = useState(8)

  if (!unlocked) return <PasswordGate onUnlock={() => setUnlocked(true)} />

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* 관리자 UI (인쇄 시 숨겨짐) */}
      <div className="no-print">
        <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-900/90 px-4 py-3 backdrop-blur">
          <div className="mx-auto flex max-w-3xl items-center justify-between">
            <h1 className="font-bold text-slate-100">관리자 페이지</h1>
            <Link
              to="/"
              className="text-sm text-slate-400 hover:text-slate-200"
            >
              학생 페이지 →
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-3xl px-4 py-6">
          {/* 기능 1: 인쇄 */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
            <h2 className="text-base font-bold text-slate-100">
              🖨️ 카드 인쇄 (양면인쇄용 PDF)
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              전체 {all.length}장을 앞면(그림)·뒷면(알파벳)으로 뽑습니다.
              <br />
              프린터에서 <b className="text-slate-200">양면인쇄(긴 쪽 넘김)</b>로
              출력한 뒤, 점선을 따라 잘라 카드로 만드세요.
            </p>

            {/* 한 장에 넣을 카드 수 선택 */}
            <div className="mt-4 flex items-center gap-2">
              <span className="text-sm text-slate-400">한 장(A4)에</span>
              {[2, 4, 8].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setLayout(n)}
                  className={
                    'rounded-lg px-3 py-1.5 text-sm font-bold transition ' +
                    (layout === n
                      ? 'bg-sky-500 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700')
                  }
                >
                  {n}장
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="mt-4 rounded-xl bg-sky-500 px-5 py-2.5 font-bold text-white shadow transition hover:bg-sky-600 active:scale-95"
            >
              PDF로 저장 / 인쇄하기
            </button>
          </section>

          {/* 기능 2: 사진 올려 카드 추가 */}
          <div className="mt-5">
            <AdminUpload remoteCards={remote} onChanged={reload} />
          </div>

          <h3 className="mb-2 mt-6 text-sm font-semibold text-slate-400">
            인쇄 미리보기 (실제 크기의 50%)
          </h3>
        </main>
      </div>

      {/* 인쇄 대상: 화면에선 축소 미리보기, 인쇄 시엔 이 부분만 실제 출력 */}
      <div className="print-root bg-slate-800 pb-6">
        <PrintSheets cards={all} layout={layout} />
      </div>
    </div>
  )
}
