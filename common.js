const $ = selector => document.querySelector(selector)
const all = selector => document.querySelectorAll(selector)
let cn = navigator.language.startsWith('zh')
try {
  const language = localStorage.getItem('ocm-language')
  if (language) cn = language === 'zh'
} catch {}

function translate() {
  document.documentElement.lang = cn ? 'zh' : 'en'
  all('[data-cn]').forEach(node => {
    node.dataset.en ??= node.textContent
    const text = cn ? node.dataset.cn : node.dataset.en
    if (node.matches('.hero h1')) {
      const [first, second] = text.split('|')
      const span = document.createElement('span')
      span.textContent = second
      node.replaceChildren(first, document.createElement('br'), span)
    } else {
      node.textContent = text
    }
  })
  $('#lang').textContent = cn ? 'EN' : '中文'
  document.dispatchEvent(new Event('ocm-language'))
}

translate()
$('#lang').onclick = () => {
  cn = !cn
  try { localStorage.setItem('ocm-language', cn ? 'zh' : 'en') } catch {}
  translate()
}

function copyExample(button, code) {
  button.onclick = async () => {
    const snippet = code()
    try {
      await navigator.clipboard.writeText(snippet.textContent)
      button.textContent = cn ? '已复制' : 'Copied'
    } catch {
      getSelection().selectAllChildren(snippet)
      button.textContent = cn ? '手动复制' : 'Select'
    }
    setTimeout(() => { button.textContent = cn ? '复制' : 'Copy' }, 1600)
  }
}

all('.docs pre > code').forEach(code => {
  const button = document.createElement('button')
  button.dataset.cn = '复制'
  button.dataset.en = 'Copy'
  button.textContent = cn ? '复制' : 'Copy'
  code.parentNode.prepend(button)
  copyExample(button, () => code)
})

const sections = [...all('.docs section')]
if (sections.length) {
  function highlightSection() {
    const active = sections.filter(section => section.getBoundingClientRect().top <= 100).pop() || sections[0]
    all('.toc a').forEach(link => {
      if (link.getAttribute('href') === '#' + active.id) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
  }
  window.addEventListener('scroll', highlightSection, {passive:true})
  highlightSection()
}
