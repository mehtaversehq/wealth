// Native phone and email links keep working if clipboard access is denied.
const copy = document.querySelector('.copy')
if (copy) {
  copy.hidden = false
  copy.onclick = async () => {
    const number = document.querySelector('a[href^="tel:"]')
    try {
      await navigator.clipboard.writeText(number.textContent)
      copy.textContent = copy.dataset.success
    } catch {
      const range = document.createRange()
      range.selectNodeContents(number)
      const selection = getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      copy.textContent = copy.dataset.manual
      try {
        if (document.execCommand('copy')) copy.textContent = copy.dataset.success
      } catch {
        // Older restricted browsers can still copy the highlighted text.
      }
    }
  }
}
