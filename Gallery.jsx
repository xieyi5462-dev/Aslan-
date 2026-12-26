import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { featured, groups } from './projects.js'
import StarBorder from './StarBorder.jsx'
import SectionHeading from './SectionHeading.jsx'
import {revealCollection} from './motion.js'
import './gallery.css'

// Each stack uses stills from its own category, independently of playback order.
const stacks = {
  '宣传片': [27, 29, 1],
  'MG 动画': [12, 5, 13],
  'TVC': [24, 3, 23],
  '影视特效': [32, 7, 8],
  '活动剪辑': [4, 40, 41]
}
const total = groups.reduce((sum, group) => sum + group.items.length, 0)

function ProjectCard({project, onOpen, enabled, border, loadCover}) {
  const {id, title, category, duration} = project
  const cover = '/media/covers/' + id
  const Card = border ? StarBorder : 'button'
  const [preview, setPreview] = useState(false)
  const timer = useRef(null)

  function stopPreview() {
    clearTimeout(timer.current)
    setPreview(false)
  }
  useEffect(() => () => clearTimeout(timer.current), [])

  function queuePreview(event) {
    if (!enabled || event.pointerType !== 'mouse' || navigator.connection?.saveData ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return
    timer.current = setTimeout(() => setPreview(true), 180)
  }

  return <Card {...border} className="project" type="button" onPointerEnter={queuePreview}
    onPointerLeave={stopPreview} onClick={() => { stopPreview(); onOpen() }}>
    <span className="frame">
      <img loading="lazy" decoding="async" width="960" height="540"
        srcSet={loadCover ? cover + '-480.webp 480w, ' + cover + '.webp 960w' : undefined}
        sizes={border ? '(max-width: 700px) 88vw, (min-width: 1932px) 835px, 43vw'
          : '(max-width: 760px) 43vw, (max-width: 1100px) 28vw, (min-width: 1932px) 405px, 21vw'}
        src={loadCover ? cover + '.webp' : undefined} alt=""/>
      {enabled && preview && <video autoPlay loop muted playsInline aria-hidden="true"
        src={'/media/loops/' + id + '.mp4'}
        onPlaying={event => event.currentTarget.classList.add('ready')}/>}
      <span className="play-mark" aria-hidden="true"><b/></span>
    </span>
    <span className="project-name">{title}</span>
    <span className="category">{category}</span>
    <span className="duration">{duration}</span>
  </Card>
}

function ProjectGrid({items, open, enabled, border}) {
  const grid = useRef(null)
  const [near, setNear] = useState(!border || !window.IntersectionObserver)
  useEffect(() => {
    if (near) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setNear(true)
    }, {rootMargin: '0px 0px 160px 0px'})
    observer.observe(grid.current)
    return () => observer.disconnect()
  }, [near])
  return <div ref={grid} className="projects grid">
    {items.map((item, index) =>
      <ProjectCard key={item.id} project={item} enabled={enabled} loadCover={near}
        border={border && {...border, phaseOffset: (index * 3 / 8) % 1, paused: !enabled}}
        onOpen={() => open({items, index})}/>
    )}
  </div>
}

function Archive({open, enabled}) {
  const [active, setActive] = useState(null)
  const [visited, setVisited] = useState([])
  const activeButton = useRef(null)

  function toggle(name) {
    if (active === name) {
      const archive = activeButton.current.closest('section')
      if (archive.getBoundingClientRect().top < 0) archive.scrollIntoView()
      setActive(null)
    } else {
      // Mount on first expansion, then retain the grid for the closing animation.
      if (!visited.includes(name)) setVisited([...visited, name])
      setActive(name)
    }
  }

  useLayoutEffect(() => {
    // Switching to a later row can remove a whole grid above the clicked button.
    const button = activeButton.current
    if (!button) return
    const {top} = button.getBoundingClientRect()
    if (top < 0 || top > window.innerHeight * .2) {
      button.scrollIntoView({block: 'start', behavior: top < 0 ? 'instant' : 'auto'})
    }
    return revealCollection(document.getElementById(button.getAttribute('aria-controls')))
  }, [active])

  return <section id="archive" aria-labelledby="archive-heading">
    <SectionHeading id="archive-heading" number="02" label="作品分类" title="Project Archive">
      <span className="archive-total">{groups.length} 类 <span>/</span> {total} 部作品</span>
    </SectionHeading>
    <div className="archive-index">
      {groups.map(({name, items}, index) => {
        const expanded = active === name
        const id = 'archive-' + index
        return <div key={name} className="collection">
          <h3>
            <button type="button" className="archive-toggle" id={id}
              ref={expanded ? activeButton : null} aria-expanded={expanded}
              aria-controls={id + '-panel'} aria-label={name + '，' + items.length + ' 部作品'}
              onClick={() => toggle(name)}>
              <span className="archive-title">{name}<sup>{String(items.length).padStart(2, '0')}</sup></span>
              <span className="cover-stack" aria-hidden="true">
                {stacks[name].map(cover =>
                  <img key={cover} loading="lazy" decoding="async" src={'/media/stacks/' + cover + '.webp'} alt=""/>
                )}
              </span>
              <span className="archive-icon" aria-hidden="true"/>
            </button>
          </h3>
          <div className="archive-panel" id={id + '-panel'} role="region" aria-labelledby={id}
            inert={!expanded}>
            <div>
              {visited.includes(name) && <ProjectGrid items={items} open={open} enabled={expanded && enabled}/>}
            </div>
          </div>
        </div>
      })}
    </div>
  </section>
}

export default function Gallery({open, enabled}) {
  return <>
    <section id="work" aria-labelledby="work-heading">
      <SectionHeading id="work-heading" number="01" label="精选作品" title="Selected Work">
        <a className="jump" href="#archive">按分类浏览
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M10 2v15m-6-6 6 6 6-6" stroke="currentColor" strokeWidth="1.5" fill="none"/>
          </svg>
        </a>
      </SectionHeading>
      <ProjectGrid items={featured} open={open} enabled={enabled}
        border={{color: '#ffbb70', trailColor: '#f97316', thickness: 1.6}}/>
    </section>
    <Archive open={open} enabled={enabled}/>
  </>
}
