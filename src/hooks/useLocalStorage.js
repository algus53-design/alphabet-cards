import { useState, useEffect } from 'react'

// localStorage와 동기화되는 state 훅
// - key: 저장 키
// - initialValue: 저장된 값이 없을 때 기본값
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = window.localStorage.getItem(key)
      return saved !== null ? JSON.parse(saved) : initialValue
    } catch {
      return initialValue
    }
  })

  // value가 바뀌면 localStorage에 저장
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // 저장 실패(용량 초과 등)는 조용히 무시
    }
  }, [key, value])

  return [value, setValue]
}
