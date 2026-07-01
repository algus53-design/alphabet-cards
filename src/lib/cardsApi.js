import { supabase } from './supabase'

// Supabase 'cards' 테이블 + 'card-images' 스토리지 버킷을 다루는 함수들
const BUCKET = 'card-images'
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

// 교사가 추가한 카드 목록 불러오기 (내장 카드 형식으로 변환)
export async function fetchRemoteCards() {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('cards')
    .select('*')
    .order('created_at', { ascending: true })
  if (error) {
    console.error('카드 불러오기 실패:', error)
    return []
  }
  return data.map((row) => ({
    id: 'remote-' + row.id,
    name: row.name,
    img: row.img_url,
    letters: row.letters,
    remote: true, // 교사 추가 카드 표시
    dbId: row.id,
    imgPath: row.img_path,
  }))
}

// 사진 업로드 + 카드 추가
// - 스토리지 업로드는 supabase-js 대신 REST API를 직접 호출한다.
//   (일부 환경/기기에서 supabase-js의 멀티파트 업로드 방식이
//    "Headers: non ISO-8859-1 code point" 오류를 일으키는 경우가 있어 우회)
export async function addRemoteCard({ name, letters, file }) {
  if (!supabase) throw new Error('Supabase가 연결되지 않았어요')

  // 1) 스토리지에 이미지 업로드 (고유 ASCII 파일명)
  const extRaw = (file.name.split('.').pop() || 'jpg').toLowerCase()
  const ext = extRaw.replace(/[^a-z0-9]/g, '') || 'jpg'
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

  const uploadRes = await fetch(
    `${SUPABASE_URL}/storage/v1/object/${BUCKET}/${path}`,
    {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        'content-type': file.type || 'application/octet-stream',
        'x-upsert': 'false',
      },
      body: file,
    },
  )
  if (!uploadRes.ok) {
    const text = await uploadRes.text().catch(() => '')
    throw new Error(`이미지 업로드 실패 (${uploadRes.status}) ${text}`)
  }

  const imgUrl = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`

  // 2) 테이블에 행 추가
  const { data, error } = await supabase
    .from('cards')
    .insert({ name, letters, img_url: imgUrl, img_path: path })
    .select()
    .single()
  if (error) throw error
  return data
}

// 카드 삭제 (테이블 행 + 스토리지 이미지)
export async function deleteRemoteCard(card) {
  if (!supabase) return
  await supabase.from('cards').delete().eq('id', card.dbId)
  if (card.imgPath) {
    await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${card.imgPath}`, {
      method: 'DELETE',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
      },
    })
  }
}
