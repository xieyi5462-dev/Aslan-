import React,{useState,useEffect,useLayoutEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import './style.css'
import Gallery from './Gallery.jsx'
import Partners from './Partners.jsx'
import { showreels } from './projects.js'
import SectionHeading from './SectionHeading.jsx'
import {usePortfolioMotion} from './motion.js'
import './motion.css'

const Grainient = React.lazy(() => import('./Grainient.jsx'))

const email = '1075490828@qq.com'
const phone = '+86 131 6067 5696'
const wechat = 'XYCN0106'
const mailLink = 'mailto:' + email + '?subject=' + encodeURIComponent('影像项目合作')
const heroSlides = [8, 1, 2]
const strengths = [
 ['策划与现场拍摄','从传播目标出发，拆解脚本、设计分镜，在活动现场把握关键人物与瞬间。','PRE-PRODUCTION'],
 ['剪辑与动态设计','用剪辑组织叙事节奏，结合动态图形与字体动画，让品牌信息更清晰。','MOTION DESIGN'],
 ['三维与影视特效','将三维场景、材质与光影融入实拍镜头，完成跟踪、合成与特效制作。','3D & VFX'],
 ['审片与成片交付','熟悉珠海、澳门政企项目流程，配合多轮审片，按播出编码标准交付。','POST-PRODUCTION']
]
const nav = [['home','首页'],['work','影像作品'],['about','关于我'],['skills','个人优势']]
const num = n => String(n).padStart(2,'0')
function Arrow({angle=0}){
  return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" style={{transform:'rotate('+angle+'deg)'}}><path d="M3 12h17m-7-7 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg>
}
function Logo(){
  return <a className="logo" href="#home" aria-label="Aslan 首页">
    <svg width="43" height="35" viewBox="0 0 46 36" fill="currentColor" aria-hidden="true">
      <path d="M0 34 19 1h9L9 34z"/>
      <path d="M14 34l7-12h8l-3-5 5-8 15 25h-10l-3-5H26l-3 5z"/>
    </svg>
    <span>ASLAN</span>
  </a>
}
function Hero({open, active, paused, pause}){
  const [slide,setSlide]=useState(0)
  const video=useRef(null)
  const id=heroSlides[slide]
  useEffect(()=>{
    const el=video.current
    let inView=false
    const update=()=>{
      if (!active || paused || !inView || document.hidden) {
        el.pause()
        return
      }
      // Assign the URL only when playback is wanted, even on browsers that ignore preload.
      if (!el.hasAttribute('src')) {
        const small = matchMedia('(max-width: 760px)').matches || navigator.connection?.saveData
        el.src = '/media/background/' + id + (small ? '-960.mp4' : '-1440.mp4')
      }
      el.play().catch(e=>{if(e.name==='NotAllowedError')pause(true)})
    }
    const observer=new IntersectionObserver(([entry])=>{
      inView=entry.intersectionRatio >= .01
      update()
    },{threshold:.01})
    observer.observe(el)
    document.addEventListener('visibilitychange',update)
    return ()=>{
      observer.disconnect()
      document.removeEventListener('visibilitychange',update)
      el.pause()
    }
  },[active,paused,id])
  return <section id="home">
    <video key={id} className="back" ref={video} preload="none" poster={'/media/'+id+'.webp'} muted loop playsInline/>
    <div className="shade"/>
    <div className="shutters" aria-hidden="true"><div/><div/></div>
    <div className="wrap hero">
      <header><Logo/><nav>{nav.map(([key,name])=><a key={key} href={'#'+key}>{name}</a>)}</nav><a className="contactLink" href="#contact">联系我 <Arrow angle={-45}/></a></header>
      <div className="intro">
        <div className="overline">Motion Designer & VFX Artist</div>
        <h1 aria-label="Aslan 谢宜">
          <span className="latin-name">{[...'Aslan'].map(letter=><span key={letter}>{letter}</span>)}</span>{' '}
          <span className="cn-name">谢宜</span>
        </h1>
        <p>动态影像设计师<i/>影视特效 · 三维动态 · 活动影像</p>
        <button className="reel" onClick={()=>open({items:showreels, index:0})}><span className="round"><b/></span><span>观看作品集<small>SHOWREEL 2024 — 2026</small></span></button>
      </div>
      <div className="base">
        <a href="#work"><Arrow angle={90}/>SCROLL DOWN</a>
        <div className="controls">
          <button className="pause" aria-label={paused?'播放背景':'暂停背景'} onClick={()=>pause(!paused)}>{paused?<b/>:<span/>}</button>
          {num(slide+1)}<div className="track"><div style={{width:(slide+1)*100/3+'%'}}/></div><span>03</span>
          {[-1,1].map(n=><button key={n} className="round" aria-label={n===1?'下一幕':'上一幕'} onClick={()=>setSlide((slide+n+3)%3)}><Arrow angle={n===1?0:180}/></button>)}
        </div>
      </div>
    </div>
  </section>
}
const streamIds = new Set((import.meta.env.VITE_STREAM_IDS || '').split(','))

function ProjectVideo({id}) {
  const video = useRef(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const player = video.current
    let hls
    let disposed = false
    const fail = () => { if (!disposed) setFailed(true) }
    const url = '/media/streams/' + id + '/index.m3u8'
    if (!streamIds.has(String(id))) {
      player.src = '/media/' + id + '.mp4'
    } else if (player.canPlayType('application/vnd.apple.mpegurl')) {
      player.src = url
    } else {
      import('hls.js/light').then(({default: Hls}) => {
        if (disposed) return
        if (!Hls.isSupported()) return fail()
        hls = new Hls({backBufferLength: 20})
        hls.on(Hls.Events.ERROR, (_, data) => { if (data.fatal) fail() })
        hls.loadSource(url)
        hls.attachMedia(player)
      }).catch(fail)
    }
    return () => {
      disposed = true
      hls?.destroy()
      player.removeAttribute('src')
      player.load()
    }
  }, [id, attempt])
  return <>
    <video ref={video} controls autoPlay playsInline onError={() => setFailed(true)}/>
    {failed && <button type="button" onClick={() => {
      setFailed(false)
      setAttempt(n => n + 1)
    }}>视频加载失败，点击重试</button>}
  </>
}

function Viewer({items, index, open}) {
  const dialog = useRef(null)
  const {id, title, category} = items[index]
  const move = direction => open({items, index:(index + direction + items.length) % items.length})

  useEffect(() => {
    const el = dialog.current
    const previous = document.body.style.overflow
    el.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = previous
    }
  }, [])

  function onKey(event) {
    // The native player needs these keys for seeking when it has focus.
    if (event.target.tagName === 'VIDEO') return
    if (event.key === 'ArrowRight') move(1)
    if (event.key === 'ArrowLeft') move(-1)
  }

  return <dialog ref={dialog} aria-label={title} onKeyDown={onKey} onCancel={() => open(null)}
    onClick={event => {if (event.target === dialog.current) open(null)}}>
    <article>
      <div className="caption">
        <h3 aria-live="polite">{title}</h3>
        <button aria-label="关闭" className="round" onClick={() => open(null)}>×</button>
      </div>
      <ProjectVideo key={id} id={id}/>
      <div className="caption">
        {category}
        <div className="sequence">
          <span>{num(index+1)} / {num(items.length)}</span>
          {[-1,1].map(n => <button key={n} aria-label={n===1?'下一部':'上一部'}
            className="round" onClick={() => move(n)}><Arrow angle={n===1?0:180}/></button>)}
        </div>
      </div>
    </article>
  </dialog>
}

function Contact() {
  const qrDialog = useRef(null)
  const [feedback, setFeedback] = useState('')
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copyWechat() {
    try {
      await navigator.clipboard.writeText(wechat)
      setFeedback('已复制')
    } catch {
      setFeedback('请手动复制')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setFeedback(''), 2500)
  }

  return <footer id="contact">
    <div className="wrap">
      <SectionHeading number="05" label="联系我" title="Let's talk"/>
      <p>项目合作与交流　 /　 珠海 · 澳门</p>
      <div className="contact-grid">
        <address className="contact-details">
          <a href={'tel:' + phone.replaceAll(' ', '')}>
            <span>手机</span>{phone}<Arrow angle={-45}/>
          </a>
          <a href={mailLink}>
            <span>邮箱</span>{email}<Arrow angle={-45}/>
          </a>
          <div>
            <span>微信</span><strong>{wechat}</strong>
            <button type="button" onClick={copyWechat} aria-live="polite">
              {feedback || '复制微信号'}
            </button>
          </div>
        </address>
        <button className="wechat-qr" type="button" aria-haspopup="dialog"
          aria-label="放大微信二维码" onClick={() => qrDialog.current.showModal()}>
          <span className="qr-crop"><img loading="lazy" decoding="async" src="/media/wechat.png" alt="谢宜的微信二维码" width="820" height="1219"/></span>
          <span className="qr-caption">微信扫码添加 <Arrow angle={-45}/></span>
        </button>
      </div>
      <div className="base">© 2026 ASLAN 谢宜<a href="#home">回到顶部 <Arrow angle={-90}/></a></div>
    </div>
    <dialog className="qr-dialog" ref={qrDialog} aria-label="微信二维码"
      onClick={event => { if (event.target === qrDialog.current) qrDialog.current.close() }}>
      <div className="qr-actions">
        <a href="/media/wechat.png" download="Aslan-微信二维码.png">保存二维码 <Arrow angle={90}/></a>
        <button type="button" aria-label="关闭二维码" className="round" onClick={() => qrDialog.current.close()}>×</button>
      </div>
      <img loading="lazy" decoding="async" src="/media/wechat.png" alt={'微信二维码，微信号 ' + wechat}/>
    </dialog>
  </footer>
}

function App(){
  const [viewer,open]=useState(null)
  const [paused,pause]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches || !!navigator.connection?.saveData)
  useEffect(()=>{
    const preference=matchMedia('(prefers-reduced-motion: reduce)')
    const stop=()=>{if (preference.matches) pause(true)}
    preference.addEventListener('change',stop)
    return ()=>preference.removeEventListener('change',stop)
  },[])
  useLayoutEffect(() => {
    const section = document.getElementById(window.location.hash.slice(1))
    section?.scrollIntoView({behavior:'instant'})
  }, [])
  usePortfolioMotion()
  return <>
    <React.Suspense fallback={<div className="site-grainient" aria-hidden="true"/>}>
      <Grainient className="site-grainient" aria-hidden="true"
        colors={['#120f17','#2a0f0a','#9a3412','#f9b516']}
        angle={55} flow={0.8} silk={0.35} grainAmount={0.08}
        dpr={1.25} paused={paused || !!viewer}/>
    </React.Suspense>
    <Hero open={open} active={!viewer} paused={paused} pause={pause}/>
    <Partners active={!viewer}/>
    <main className="wrap">
      <Gallery open={open} enabled={!viewer}/>
      <section id="about">
      <SectionHeading number="03" label="关于我" title="About Me"/>
      <div className="portrait"><img loading="lazy" decoding="async" src="/media/profile.webp" alt="作品剧照 · 虚拟现实体验"/><small>SHOWREEL / 00:12</small></div>
      <div className="bio"><h3>Aslan 谢宜</h3>
      <p>我是谢宜（Aslan），一名动态影像设计师，常驻珠海。拥有 9 年商业影像制作经验，累计产出影片超 5000 部，服务国内外政企与品牌客户。业务覆盖活动现场摄制、宣传片剪辑、MG 信息动画、三维动态设计以及实景特效合成。注重专业规范与成片品质，擅长沟通对接，能精准理解需求、配合多轮审片，按播出标准稳定交付。</p>
      <p>熟练使用 Premiere Pro、After Effects、Cinema 4D、Maya、Photoshop、Illustrator。</p>
      <div className="stats">{[['09','年商业影像经验'],['05','类项目方向'],['02','支作品集']].map(([n,s])=><div key={s}>{n}<small>{s}</small></div>)}</div>
      <div className="about-contact"><a className="contactLink" href="#contact">联系我 <Arrow angle={45}/></a>
        <a href={mailLink}>{email}</a>
      </div></div></section>
      <section id="skills"><SectionHeading number="04" label="个人优势" title="Expertise"/>
      <div className="skills">{strengths.map(([title,desc,en],i)=><div key={en}><small>{num(i+1)} / {en}</small><h3>{title}</h3><p>{desc}</p></div>)}</div></section>
    </main>
    <Contact/>
    {viewer&&<Viewer {...viewer} open={open}/>}</>
}
createRoot(document.getElementById('root')).render(<App/>)
