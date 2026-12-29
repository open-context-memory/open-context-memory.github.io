const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s)
let cn=navigator.language.startsWith('zh')
const notes=[
 ['Requires Git and Docker Compose v2. Look for “Recall OK” and open http://127.0.0.1:18120/ to register a web account.',
  '需要 Git 和 Docker Compose v2。看到「Recall OK」即验证成功。需要网页账号时，打开 http://127.0.0.1:18120/ 注册。'],
 ['Run in the same shell after Docker setup. Look for “Kingfisher” in the results.',
  '在执行 Docker 步骤的同一终端运行。结果中应包含 Kingfisher。'],
 ['For clients that expand environment variables. Start the client from the same shell and ask it to recall “Kingfisher”.',
  '适用于支持环境变量替换的客户端。从同一终端启动客户端，用 recall 查找 Kingfisher。'],
 ['Sign in with your web account and approve access. If Codex does not sign you in during setup, run codex mcp login memory.',
  '在浏览器里登录网页账号并确认授权。如果添加时 Codex 未自动登录，请运行 codex mcp login memory。'],
 ['For OAuth device login, set OCM_URL to an HTTPS address both devices can reach. Run in the project directory with uv and Codex installed. Open the displayed link and approve the code to launch Codex.',
  '使用 OAuth 设备码时，将 OCM_URL 换成两台设备都能访问的 HTTPS 地址。安装 uv 和 Codex 后，在项目目录执行命令。打开终端显示的网址，输入设备码并授权即可启动 Codex。']
]
function show(i){
 $('#copy').textContent=cn?'复制':'Copy'
 all('code').forEach((c,j)=>c.hidden=i!==j)
 all('.tabs button:not(#copy)').forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-pressed',i===j)})
 $('aside').textContent=notes[i][+cn]
}
function translate(){
 document.documentElement.lang=cn?'zh':'en'
 all('[data-cn]').forEach(n=>{
   n.dataset.en??=n.textContent
   const value=cn?n.dataset.cn:n.dataset.en
   n.innerHTML=value.replace('|','<br><span>')+(value.includes('|')?'</span>':'')
 })
 $('#lang').textContent=cn?'EN':'中文'
 show([...all('code')].findIndex(c=>!c.hidden))
}
translate()
$('#lang').onclick=()=>{cn=!cn;translate()}
all('.tabs button:not(#copy)').forEach((b,i)=>b.onclick=()=>show(i))
$('#copy').onclick=async()=>{
 const code=$('code:not([hidden])')
 try{await navigator.clipboard.writeText(code.textContent);$('#copy').textContent=cn?'已复制':'Copied'}
 catch{getSelection().selectAllChildren(code);$('#copy').textContent=cn?'手动复制':'Select'}
 setTimeout(()=>$('#copy').textContent=cn?'复制':'Copy',1600)
}
const c=$('canvas').getContext('2d')
c.translate(600,515)
const glow=c.createRadialGradient(0,0,30,0,0,506)
glow.addColorStop(0,'#6124eb99');glow.addColorStop(1,'#5724d000')
c.fillStyle=glow;c.fillRect(-520,-520,1040,1040)
function dot(x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()
}
for(let x=-500;x<=500;x+=25)for(let y=-400;y<=400;y+=25)dot(x,y,1.6,'#aa96fb38')
for(let i=0;i<3;i++){
 c.save();c.rotate([-.43,.45,-.92][i]);c.strokeStyle='#af8dff59';c.lineWidth=1.6
 c.beginPath();c.ellipse(0,0,540-i*35,200+i*31,0,0,7);c.stroke()
 for(let a of [0.12+i,3.4+i*.63,5.9-i*.13]){
  c.shadowColor='#9757ff';c.shadowBlur=24;dot((540-i*35)*Math.cos(a),(200+i*31)*Math.sin(a),7,'#e2ceff')
 }
 c.restore()
}
function slab(y,w,depth){
 c.save();c.translate(0,y);c.scale(w,w)
 const face=new Path2D('M-296 -16 L-30 -154 Q0 -169 30 -154 L296 -16 Q326 0 296 16 L30 154 Q0 169 -30 154 L-296 16 Q-326 0 -296 -16Z')
 const edge=c.createLinearGradient(-311,0,311,0)
 ;['#bd94ff','#5425ac','#250d6c','#9252ff','#351479','#7f42f0','#d7baff'].forEach((color,i)=>edge.addColorStop(i/6,color))
 c.fillStyle=edge
 for(let j=depth;j>=0;j-=1){c.save();c.translate(0,j);c.fill(face);c.restore()}
 const surface=c.createLinearGradient(0,-160,0,160)
 surface.addColorStop(0,'#130b33');surface.addColorStop(.5,'#472392');surface.addColorStop(1,'#9254ff')
 c.fillStyle=surface;c.fill(face)
 c.shadowColor='#be81ff';c.shadowBlur=20;c.lineWidth=4;c.strokeStyle='#e5cfff';c.stroke(face);c.shadowBlur=0
 c.clip()
 for(let i=-20;i<=20;i++)for(let j=-20;j<=20;j++)dot((i-j)*18,(i+j)*9,1.65,'#e5ceff73')
 c.restore()
}
slab(154,1,42);slab(0,1,42);slab(-154,1,42)
c.translate(0,-154)
for(let i=1;i<=6;i++){
 c.strokeStyle='#e6ceff66';c.lineWidth=1.4;c.beginPath()
 c.moveTo(34*i,0);c.lineTo(0,17*i);c.lineTo(-34*i,0);c.lineTo(0,-17*i);c.closePath();c.stroke()
}
c.shadowColor='#f6cbff';c.shadowBlur=48
for(let y of [20,0,-20]){
 c.fillStyle=y===-20?'white':'#cfaaff';c.beginPath();c.moveTo(-66,y);c.lineTo(0,y-33);c.lineTo(66,y);c.lineTo(0,y+33);c.closePath();c.fill()
}
