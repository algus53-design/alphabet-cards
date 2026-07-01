import { supabase } from './supabase'

// Supabase 'cards' 테이블 + 'card-images' 스토리지 버킷을 다루는 함수들
const BUCKET = 'card-images'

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
export async function addRemoteCard({ name, letters, file }) {
  if (!supabase) throw new Error('Supabase가 연결되지 않았어요')

  // 1) 스토리지에 이미지 업로드 (고유 파일명)
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase()
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const { error: upErr } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { cacheControl: '3600', upsert: false })
  if (upErr) throw upErr

  // 2) 공개 URL 얻기
  const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path)

  // 3) 테이블에 행 추가
  const { data, error } = await supabase
    .from('cards')
    .insert({ name, letters, img_url: pub.publicUrl, img_path: path })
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
    await supabase.storage.from(BUCKET).remove([card.imgPath])
  }
}
