const copy = document.querySelector('.copy')
if (copy) {
  copy.hidden = false
  copy.onclick = async () => {
    const number = document.querySelector('a[href^="tel:"]')
    try {
      await navigator.clipboard.writeText(number.textContent)
      copy.textContent = 'Phone number copied'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(number)
      const selection = getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      copy.textContent = document.execCommand('copy')
        ? 'Phone number copied'
        : 'Number selected — copy manually'
    }
  }
}
