import React, {useEffect, useRef, useState} from 'react'
import './partners.css'

const partners = [
  ['icm.svg', '澳门文化局'],
  ['mam.png', '澳门艺术博物馆'],
  ['kfc.svg', 'KFC'],
  ['huawei.png', '华为'],
  ['sub.svg', '赛百味'],
  ['boc.png', '交通银行'],
  ['abc.png', '中国农业银行'],
  ['nba.svg', 'NBA'],
  ['air.svg', '澳门航空'],
  ['utm.svg', '澳门旅游大学'],
  ['cityu.png', '澳门城市大学']
]

export default function Partners({active}) {
  const [paused, setPaused] = useState(false)
  const [visible, setVisible] = useState(false)
  const strip = useRef(null)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= .01), {threshold:.01})
    observer.observe(strip.current)
    return () => observer.disconnect()
  }, [])

  return <aside ref={strip} className="partners" aria-label="合作机构与品牌">
    <div className="partner-window">
      <div className={'partner-track' + (paused || !active || !visible ? ' stopped' : '')}>
        {[0, 1].map(copy =>
          <ul key={copy} aria-hidden={copy === 1} className="partner-row">
            {partners.map(([file, name]) =>
              <li key={file} title={name}>
                <img className={'mark mark-'+file.split('.')[0]} decoding="async" fetchPriority="low" src={'/logos/'+file} alt={name}/>
              </li>
            )}
          </ul>
        )}
      </div>
    </div>
    <button type="button" className="brand-toggle" aria-label={paused ? '继续滚动标志' : '暂停滚动标志'}
      onClick={() => setPaused(!paused)}>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d={paused ? 'M4 2v12l10-6Z' : 'M4 2h2.5v12H4zm5.5 0H12v12H9.5z'}/>
      </svg>
    </button>
  </aside>
}
