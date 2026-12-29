// All coordinates are local to the diagram. Paths terminate at node borders.
const panel = $('.diagram')
const network = $('.network')
const ports = [...all('.port')]
const modes = [...all('.modes button')]
const wires = [...all('.wire')]
const signal = $('.signal')
const trail = $('.trail')
const head = $('.signal circle')
const actions = [
  ['POST /facts', 'remember', 'memory:write'],
  ['POST /query', 'recall', 'memory:read'],
  ['POST /documents', 'upload', 'memory:write']
]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const duration = 1900
let operation = 0, source = 0, step = 0, elapsed = 0
let playing = !reduced.matches, visible = false, frame, previous

function layout() {
  const bounds = network.getBoundingClientRect()
  const vertical = ports[0].offsetTop === ports[1].offsetTop
  function point(node, end) {
    const r = node.getBoundingClientRect()
    const x = r.left - bounds.left, y = r.top - bounds.top
    return vertical ? [x+r.width/2, y+(end ? 0 : r.height)] : [x+(end ? 0 : r.width), y+r.height/2]
  }
  const gate = $('.gate'), core = $('.core')
  const pairs = [[ports[0], gate], [ports[1], gate], [gate, core], [core, $('.store')]]
  pairs.forEach(([from, to], i) => {
    const [x,y] = point(from, false), [a,b] = point(to, true)
    const mid = vertical ? (y+b)/2 : (x+a)/2
    const curve = vertical ? [x,mid,a,mid] : [mid,y,mid,b]
    wires[i].setAttribute('d', 'M'+[x,y]+' C'+[...curve,a,b])
  })
  draw()
}

function explain() {
  const [rest, mcp, scope] = actions[operation]
  const info = [
    [
      ['Save the original text and extract facts if requested.', '保存原文，按请求设置决定是否抽取事实。'],
      ['Commit the new partition revision. A concurrent change can cause a 409 conflict.', '检查分区版本后提交变更。并发修改可能触发 409 冲突。'],
      ['Return the write result and references to the saved content.', '返回写入结果和已保存内容的引用。'],
    ],
    [
      ['Prepare the query and filters for this user and context.', '根据当前用户、Context 和检索范围准备查询。'],
      ['Load candidate records from this partition in SQLite or SurrealDB.', '从 SQLite 或 SurrealDB 读取当前分区的候选记录。'],
      ['Rank candidates and select the top matches for the response.', '对候选记录评分，选出最相关的结果。'],
    ],
    [
      ['Validate the file and queue it for background processing.', '校验文件，加入后台处理队列。'],
      ['Save the document and its job status in this partition.', '在当前分区保存文档及其任务状态。'],
      ['Return a document ID. Processing continues in the background.', '返回文档 ID，后台任务继续处理文件。'],
    ]
  ][operation]
  const first = source ? ['Call '+mcp+' via /mcp.', '通过 /mcp 调用 '+mcp+' 工具。'] :
    ['Send '+rest.replace('/', '/api/v1/{context_id}/')+'.', '发送 '+rest.replace('/', '/api/v1/{context_id}/')+' 请求。']
  const last = [
    ['The client receives confirmation that the memory was saved.', '客户端收到写入确认。'],
    ['The client receives the matching memories in hits.', '客户端在 hits 中收到匹配的记忆。'],
    source ? ['Call inspect with document:<id> to check progress.', '使用 inspect 查询 document:<id> 的处理进度。'] :
      ['Check progress with GET /documents/{id}.', '使用 GET /documents/{id} 查询处理进度。']
  ][operation]
  const steps = [first, ['Resolve the credential, match the context and check '+scope+'.', '解析凭据，核对 Context 并检查 '+scope+' 权限。'], ...info, last]
  $('.explanation').textContent = steps[step][+cn]
  $('#play span').textContent = playing ? (cn?'暂停':'Pause') : (cn?'播放':'Play')
  $('#play path').setAttribute('d',playing?'M4 2v12M12 2v12':'M4 2L13 8 4 14Z')
}

function update() {
  modes.forEach((button,i) => button.setAttribute('aria-pressed', i === operation))
  ports.forEach((button,i) => {
    button.setAttribute('aria-pressed', i === source)
    button.querySelector('code').textContent = actions[operation][i]
    wires[i].classList.toggle('lit', i === source)
  })
  wires[2].classList.add('lit')
  wires[3].classList.add('lit')
  const tone = step < 3 ? '#c397ff' : '#63e2ce'
  panel.style.setProperty('--tone',tone)
  signal.style.color = tone
  const active = [ports[source], $('.gate'), $('.core'), $('.store'), $('.core'), ports[source]][step]
  all('.node').forEach(node => node.classList.toggle('active', node === active))
  $('output').textContent = '0'+(step+1)+' / 06'
  $('progress').value = step+1
  explain()
  draw()
}

function draw() {
  const wire = wires[[source,2,3,3,2,source][step]]
  const length = wire.getTotalLength()
  if (!length) return
  const reverse = step >= 3
  const fraction = Math.min(1, elapsed/duration)
  const travel = length * (.5 - .5*Math.cos(Math.PI*fraction))
  const distance = reverse ? length-travel : travel
  const point = wire.getPointAtLength(distance)
  head.setAttribute('cx',point.x)
  head.setAttribute('cy',point.y)
  trail.setAttribute('d',wire.getAttribute('d'))
  const tail = Math.min(24,travel)
  trail.style.strokeDasharray = tail+' '+(length+1)
  trail.style.strokeDashoffset = -(reverse ? distance : distance-tail)
}

function tick(now) {
  elapsed += previous ? Math.min(now-previous,100) : 0
  previous = now
  if (elapsed >= duration) {
    step = (step+1)%6
    elapsed %= duration
    update()
  } else draw()
  frame = requestAnimationFrame(tick)
}

function syncPlayback() {
  cancelAnimationFrame(frame)
  previous = null
  if (visible && playing && !document.hidden) frame = requestAnimationFrame(tick)
  explain()
}

function select(mode, port) {
  operation = mode
  source = port
  step = 0
  elapsed = playing ? 0 : duration/2
  update()
}
modes.forEach((button,i) => button.onclick = () => select(i,source))
ports.forEach((button,i) => button.onclick = () => select(operation,i))
$('#next').onclick = () => {
  playing = false
  step = (step+1)%6
  elapsed = duration/2
  update()
  syncPlayback()
}
$('#play').onclick = () => { playing = !playing; syncPlayback() }
reduced.onchange = () => { playing = !reduced.matches; syncPlayback() }
document.addEventListener('visibilitychange',syncPlayback)
document.addEventListener('ocm-language',explain)
new ResizeObserver(layout).observe(network)
new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; syncPlayback()}).observe(network)
layout()
select(0,0)
