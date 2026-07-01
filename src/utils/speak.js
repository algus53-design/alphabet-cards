// Web Speech API로 알파벳 발음을 들려주는 유틸
// - letters: ['K','F','C'] 같은 글자 배열
// - 영어(en-US)로 글자 이름을 또박또박 읽어준다
export function speakLetters(letters) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return

  // 이전에 말하던 게 있으면 멈추고 새로 시작
  window.speechSynthesis.cancel()

  const text = letters.join(', ')
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  utterance.rate = 0.7 // 아이들이 따라 할 수 있게 천천히
  utterance.pitch = 1.1

  window.speechSynthesis.speak(utterance)
}
