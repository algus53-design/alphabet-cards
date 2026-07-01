import { useState } from 'react'
import { hasSupabase } from '../lib/supabase'
import { addRemoteCard, deleteRemoteCard } from '../lib/cardsApi'

// 관리자: 사진 올려 카드 추가 + 추가한 카드 목록/삭제
// - remoteCards: 현재 교사가 추가한 카드들 (useCards의 remote)
// - onChanged: 추가/삭제 후 목록 새로고침 콜백
export default function AdminUpload({ remoteCards, onChanged }) {
  const [word, setWord] = useState('')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // 입력한 단어에서 알파벳만 뽑아 대문자 배열로 (예: "BTS" → ['B','T','S'])
  const letters = word
    .toUpperCase()
    .split('')
    .filter((ch) => ch >= 'A' && ch <= 'Z')

  const pickFile = (e) => {
    const f = e.target.files?.[0]
    setFile(f || null)
    setPreview(f ? URL.createObjectURL(f) : null)
    setError('')
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!file) return setError('사진을 선택해주세요')
    if (letters.length === 0) return setError('알파벳이 들어간 단어를 입력해주세요')

    setBusy(true)
    try {
      await addRemoteCard({ name: word.trim(), letters, file })
      // 폼 초기화
      setWord('')
      setFile(null)
      setPreview(null)
      await onChanged?.()
    } catch (err) {
      console.error(err)
      setError('업로드 실패: ' + (err.message || '알 수 없는 오류'))
    } finally {
      setBusy(false)
    }
  }

  const remove = async (card) => {
    if (!confirm(`"${card.name}" 카드를 삭제할까요?`)) return
    await deleteRemoteCard(card)
    await onChanged?.()
  }

  // Supabase 미연결 안내
  if (!hasSupabase) {
    return (
      <section className="rounded-2xl border border-dashed border-amber-700/50 bg-amber-950/20 p-5 text-sm text-amber-300/80">
        📷 사진 추가 기능은 Supabase 연결이 필요해요. (배포 설정에서 키를 넣으면 활성화됩니다)
      </section>
    )
  }

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
      <h2 className="text-base font-bold text-slate-100">📷 사진 올려 카드 추가</h2>
      <p className="mt-1 text-sm text-slate-400">
        폰으로 찍은 사진을 올리면 새 카드가 만들어져요. 학생들 화면에도 바로 나옵니다.
      </p>

      <form onSubmit={submit} className="mt-4 space-y-3">
        {/* 단어(알파벳) 입력 */}
        <div>
          <label className="mb-1 block text-xs text-slate-400">
            단어 (알파벳)
          </label>
          <input
            type="text"
            value={word}
            onChange={(e) => setWord(e.target.value)}
            placeholder="예: BTS"
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 uppercase text-slate-100 outline-none focus:border-sky-500"
          />
          {letters.length > 0 && (
            <p className="mt-1 text-xs text-sky-400">
              뒷면 알파벳: {letters.join(' · ')}
            </p>
          )}
        </div>

        {/* 사진 선택 (폰에서는 카메라 바로 열림) */}
        <div>
          <label className="mb-1 block text-xs text-slate-400">사진</label>
          <input
            type="file"
            accept="image/*"
            onChange={pickFile}
            className="block w-full text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-700 file:px-4 file:py-2 file:text-slate-100"
          />
        </div>

        {/* 미리보기 */}
        {preview && (
          <div className="flex justify-center rounded-lg bg-white p-2">
            <img src={preview} alt="미리보기" className="max-h-40 object-contain" />
          </div>
        )}

        {error && <p className="text-sm text-rose-400">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-xl bg-sky-500 py-2.5 font-bold text-white transition hover:bg-sky-600 active:scale-95 disabled:opacity-50"
        >
          {busy ? '올리는 중…' : '카드 추가하기'}
        </button>
      </form>

      {/* 추가한 카드 목록 */}
      {remoteCards.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-2 text-xs font-semibold text-slate-400">
            추가한 카드 ({remoteCards.length})
          </h3>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {remoteCards.map((card) => (
              <li
                key={card.id}
                className="relative overflow-hidden rounded-lg border border-slate-700 bg-white"
              >
                <img
                  src={card.img}
                  alt={card.name}
                  className="h-24 w-full object-contain p-1"
                />
                <div className="flex items-center justify-between bg-slate-800 px-2 py-1">
                  <span className="truncate text-xs text-slate-200">
                    {card.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(card)}
                    className="text-xs text-rose-400 hover:text-rose-300"
                  >
                    삭제
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
