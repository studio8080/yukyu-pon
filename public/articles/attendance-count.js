// 入力値は計算だけに使う。単月の値で年休付与を判定しない。
(() => {
  const panel = document.getElementById('attendance-count')
  const input = document.getElementById('scheduled-days')
  const result = document.getElementById('required-days')
  if (!panel || !input || !result) return

  function calculate() {
    const text = input.value.trim().replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    const days = Number(text)
    if (!/^[0-9]{1,3}$/.test(text) || days < 1 || days > 366) {
      input.setAttribute('aria-invalid', 'true')
      result.textContent = '全労働日を1〜366の整数で入力してください。'
      return
    }
    input.removeAttribute('aria-invalid')
    const threshold = (days * 4) / 5
    const minimum = document.createElement('strong')
    minimum.textContent = Math.ceil(threshold) + '日以上'
    const formula = document.createElement('span')
    formula.textContent = days + '日 × 0.8 ＝ ' + threshold + '日'
    result.replaceChildren('必要な出勤日数', minimum, formula)
  }

  input.addEventListener('input', calculate)
  window.addEventListener('pageshow', calculate)
  calculate()
  panel.hidden = false
})()
