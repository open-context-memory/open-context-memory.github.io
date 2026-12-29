const modes = all('.switches button')
modes.forEach((button, index) => {
  button.onclick = () => {
    const read = index === 1
    modes.forEach(item => item.setAttribute('aria-pressed', item === button))
    all('[data-read]').forEach(item => {
      item.dataset.original ??= item.textContent
      item.textContent = read ? item.dataset.read : item.dataset.original
    })
    all('[data-write]').forEach(item => item.hidden = read)
    all('[data-recall]').forEach(item => item.hidden = !read)
  }
})
