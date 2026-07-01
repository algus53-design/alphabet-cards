// 카드를 무작위로 섞되, 바로 옆 카드와 첫 글자가 겹치지 않게 분산시킨다
// (예: KFC 다음에 바로 KBO가 오지 않도록)
export function shuffleSpread(items, keyFn) {
  // 1) 기본 Fisher-Yates 셔플
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }

  // 2) 인접한 두 카드의 키(첫 글자)가 같으면 뒤쪽에서 다른 카드를 찾아 교환
  for (let i = 1; i < arr.length; i++) {
    if (keyFn(arr[i]) === keyFn(arr[i - 1])) {
      // i 뒤에서 앞뒤 어느 쪽과도 안 겹치는 후보를 찾아 swap
      let swapped = false
      for (let k = i + 1; k < arr.length; k++) {
        const okWithPrev = keyFn(arr[k]) !== keyFn(arr[i - 1])
        const okWithNext = i + 1 >= arr.length || keyFn(arr[k]) !== keyFn(arr[i + 1])
        if (okWithPrev && okWithNext) {
          ;[arr[i], arr[k]] = [arr[k], arr[i]]
          swapped = true
          break
        }
      }
      // 못 찾으면 그대로 둔다 (같은 첫 글자 카드가 너무 많은 경우)
      if (!swapped) continue
    }
  }

  return arr
}
