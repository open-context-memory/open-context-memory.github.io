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

// Index the same-origin documentation on first search. No query leaves the browser.
const finder = document.createElement('dialog')
finder.className = 'finder'
finder.innerHTML = '<form method="dialog"><input type="search" autofocus><button value="close" aria-label="Close / 关闭">×</button></form><div class="results"></div>'
document.body.append(finder)
const input = finder.querySelector('input')
const results = finder.querySelector('.results')
let indexPromise

async function readGuide(link) {
  const response = await fetch(link.href)
  if (!response.ok) throw new Error(response.status)
  const doc = new DOMParser().parseFromString(await response.text(), 'text/html')
  const rows = []
  for (const section of doc.querySelectorAll('.docs section[id]')) {
    // Split long sections at tool and error anchors so a match opens at the example.
    const parts = []
    for (const node of section.children) {
      if (node.matches('dl') && node.querySelector('dt[id]')) parts.push(...node.children)
      else parts.push(node)
    }
    let block
    const blocks = []
    for (const node of parts) {
      if (!block || node.matches('h3[id], dt[id]')) {
        block = document.createElement('div')
        block.id = node.id || section.id
        blocks.push(block)
      }
      block.append(node.cloneNode(true))
    }
    for (const part of blocks) {
      const heading = part.querySelector('h2, h3, dt') || doc.querySelector('h1')
      const title = heading.textContent.trim()
      const zh = heading.dataset.cn || title
      const copy = part.cloneNode(true)
      copy.querySelectorAll('[lang=en]').forEach(el => el.remove())
      copy.querySelectorAll('[data-cn]').forEach(el => el.textContent = el.dataset.cn)
      part.querySelectorAll('[lang=zh]').forEach(el => el.remove())
      const text = node => [...node.children].map(child => child.textContent).join(' ').replace(/\s+/g,' ').trim()
      rows.push({link, path:link.href+'#'+part.id, title:[title,zh], body:[text(part),text(copy)]})
    }
  }
  return rows
}

function notice(message) {
  const p = document.createElement('p')
  p.className = 'empty'
  p.textContent = message
  results.replaceChildren(p)
}

async function search() {
  const pages = [...all('header nav a')]
  const query = input.value.trim().toLowerCase()
  if (!query) {
    results.replaceChildren(...pages.map(link => link.cloneNode(true)))
    return
  }
  if (!indexPromise) {
    notice(cn?'正在载入文档…':'Loading guides…')
    indexPromise = Promise.allSettled(pages.map(readGuide))
  }
  const loaded = await indexPromise
  if (input.value.trim().toLowerCase() !== query) return
  const terms = query.split(/\s+/)
  const matches = []
  for (const row of loaded.flatMap(entry => entry.value || [])) {
    const body = row.body.join(' ').toLowerCase()
    if (!terms.every(term => body.includes(term))) continue
    const score = terms.filter(term => row.title.join(' ').toLowerCase().includes(term)).length
    const local = row.body[+cn]
    const text = local.toLowerCase().includes(terms[0]) ? local : row.body[+!cn]
    const start = Math.max(0,text.toLowerCase().indexOf(terms[0])-28)
    const anchor = document.createElement('a')
    const label = document.createElement('small')
    const summary = document.createElement('p')
    label.textContent = row.link.textContent
    summary.textContent = (start?'…':'')+text.slice(start,start+125)+(text.length>start+125?'…':'')
    anchor.href = row.path
    anchor.append(label, row.title[+cn], summary)
    matches.push({score,anchor})
  }
  results.replaceChildren(...matches.sort((a,b)=>b.score-a.score).map(item=>item.anchor))
  if (!matches.length) notice(cn?'没有匹配的章节。试试 OAuth 或 MCP。':'No matches. Try OAuth or MCP.')
  if (loaded.some(entry=>entry.status==='rejected')) {
    const error = document.createElement('p')
    error.className = 'empty'
    error.textContent = cn?'部分页面未载入，请重试。':'Some pages could not load. Please retry.'
    results.append(error)
    indexPromise = null
  }
}

function openSearch() {
  input.value = ''
  input.placeholder = cn?'搜索文档、工具或配置项':'Search docs, tools or settings'
  input.setAttribute('aria-label',input.placeholder)
  finder.setAttribute('aria-label',input.placeholder)
  finder.showModal()
  search()
}

$('.find').onclick = openSearch
input.oninput = search
input.onkeydown = event => {
  if (event.isComposing) return
  if (event.key === 'Enter') {event.preventDefault(); results.querySelector('a')?.click()}
  if (event.key === 'ArrowDown') {event.preventDefault(); results.querySelector('a')?.focus()}
}
results.onclick = e => {if (e.target.closest('a')) finder.close()}
finder.onclick = e => {if (e.target === finder) finder.close()}
document.addEventListener('keydown', e => {
  if (e.key === '/' && !finder.open && !e.metaKey && !e.ctrlKey && !e.altKey && !e.target.matches('input,textarea,[contenteditable]')) {
    e.preventDefault()
    openSearch()
  }
})
