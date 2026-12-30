const notes=[
 ['Linux AMD64 and ARM64 · Open http://127.0.0.1:18120/ after startup. To restart a stopped container, run docker start open-context-memory.',
  '支持 Linux AMD64 和 ARM64。启动后访问 http://127.0.0.1:18120/ 。容器停止后用 docker start open-context-memory 再次启动。'],
 ['Run in the folder with your demo credentials. Look for “Kingfisher” in the results.',
  '在保存演示凭据的目录运行，结果应包含 Kingfisher。'],
 ['Load demo credentials with . ./.quickstart.env and start a client that supports environment variables from that shell. Ask it to recall “Kingfisher”.',
  '执行 . ./.quickstart.env 加载演示凭据。在同一终端启动支持环境变量替换的客户端，用 recall 搜索 Kingfisher。'],
 ['Sign in with your web account and approve access. If Codex does not sign you in during setup, run codex mcp login memory.',
  '在浏览器里登录网页账号并确认授权。如果添加时 Codex 未自动登录，请运行 codex mcp login memory。'],
 ['For OAuth device login, set OCM_URL to an HTTPS address both devices can reach. Install uv and Codex. Get the helper with docker cp open-context-memory:/app/device_login.py . Open the displayed link and approve the code to launch Codex.',
  '使用 OAuth 设备码时，将 OCM_URL 换成两台设备都能访问的 HTTPS 地址。安装 uv 和 Codex。先用 docker cp open-context-memory:/app/device_login.py . 取得助手。打开终端显示的网址，输入设备码并授权即可启动 Codex。']
]
function show(i){
 $('#copy').textContent=cn?'复制':'Copy'
 all('code').forEach((c,j)=>c.hidden=i!==j)
 all('.tabs button:not(#copy)').forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-pressed',i===j)})
 $('aside').textContent=notes[i][+cn]
}
document.addEventListener('ocm-language', () => show([...all('code')].findIndex(c=>!c.hidden)))
show(0)
all('.tabs button:not(#copy)').forEach((b,i)=>b.onclick=()=>show(i))
copyExample($('#copy'), () => $('code:not([hidden])'))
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

// Stop the decorative animation while the illustration is off screen.
new IntersectionObserver(([entry]) => {
  all('.pulses ellipse').forEach(orbit => {
    orbit.style.animationPlayState = entry.isIntersecting ? 'running' : 'paused'
  })
}).observe($('.orbits'))
