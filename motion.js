import {useLayoutEffect} from 'react'

const out = 'cubic-bezier(.16, .86, .19, 1)'
const sweep = 'cubic-bezier(.68, 0, .12, 1)'
const settle = 'cubic-bezier(.21, .76, .18, 1)'
const reduced = '(prefers-reduced-motion: reduce)'

// Delay holds the initial frame. After playback, the stylesheet owns the element again.
function animate(el, frames, duration, delay = 0, easing = out) {
  return el.animate(frames, {id: 'portfolio-entry', duration, delay, easing, fill: 'backwards'})
}

function move(el, transform, duration, delay, easing) {
  return animate(el, [{transform}, {transform:'none'}], duration, delay, easing)
}

function wipe(el, start, duration, delay, transform = 'none', end = '0') {
  return animate(el, [
    {clipPath: 'inset(' + start + ')', transform},
    {clipPath: 'inset(' + end + ')', transform:'none'}
  ], duration, delay, settle)
}

function openScene(home) {
  const find = selector => home.querySelector(selector)
  const mark = find('.logo svg')
  const rect = mark.getBoundingClientRect()
  const x = innerWidth / 2 - rect.left - rect.width / 2
  const y = home.clientHeight / 2 - rect.top - rect.height / 2
  const size = Math.min(innerWidth * .22, 164) / rect.width
  home.classList.add('is-opening')

  // Assemble the two pieces of the actual navigation mark, then fly it home.
  move(mark.firstElementChild, 'translate(-21px, 38px)', 720, 0)
  move(mark.lastElementChild, 'translate(24px, -41px)', 780, 80)
  animate(mark, [
    {transform: `translate(${x}px,${y}px) scale(${size})`, color:'#ffbb70'},
    {transform:'none', color:'#f8f8f6'}
  ], 1230, 600, sweep)
  home.querySelectorAll('.shutters > div').forEach((panel, i) => {
    animate(panel, [{transform:'translateY(0)'}, {transform:'translateY(' + (i ? 101 : -101) + '%)'}],
      1550, 405, sweep)
  })
  move(find('.back'), 'scale(1.26) translateY(5%)', 2650, 440, settle)

  wipe(find('.intro .overline'), '0 100% 0 0', 1100, 985, 'translateX(-36px)')
  home.querySelectorAll('.latin-name > span').forEach((letter, i) => {
    move(letter, 'translate(8%, 120%) skewX(-14deg) scale(.53, 1.23)', 1370, 1060 + i * 90)
  })
  move(find('.cn-name'), 'translate(40%, 175%) scaleX(.55)', 1240, 1510)
  wipe(find('.intro p'), '0 0 100% 0', 1130, 1620, 'translateY(95%)')
  wipe(find('.logo span'), '0 100% 0 0', 850, 1570, 'translateX(-18px)')
  home.querySelectorAll('nav a, header .contactLink').forEach((link, i) => {
    wipe(link, '100% 0 0 0', 900, 1390 + i * 82, 'translateY(-28px)')
  })
  move(find('.reel .round'), 'rotate(-105deg) scale(0)', 1080, 1780)
  wipe(find('.reel > span:last-child'), '0 100% 0 0', 1090, 1910, 'translateX(-30px)')
  wipe(find('.base > a'), '0 0 100% 0', 1020, 1910, 'translateY(46px)')
  const end = wipe(find('.controls'), '0 0 0 100%', 1120, 2030, 'translateX(60px)')

  function finish() {
    home.classList.remove('is-opening')
    home.removeEventListener('focusin', finish)
    home.removeEventListener('pointerdown', finish)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('keydown', onKey)
    cancelEntries(home)
  }
  function onScroll() { if (window.scrollY > innerHeight * .3) finish() }
  function onKey(e) { if (e.key === 'Escape') finish() }
  end.onfinish = finish
  home.addEventListener('focusin', finish)
  home.addEventListener('pointerdown', finish)
  window.addEventListener('scroll', onScroll, {passive:true})
  window.addEventListener('keydown', onKey)
  return finish
}

function cancelEntries(root) {
  for (const animation of root.getAnimations({subtree:true})) {
    if (animation.id === 'portfolio-entry') animation.cancel()
  }
}

function heading(el) {
  el.querySelectorAll('.title-word').forEach((word, index) => {
    move(word, 'translate(12%, 120%) skewX(-13deg) scale(.62, 1.16)', 1420, 145 * index)
  })
  wipe(el.querySelector('.label'), '0 100% 0 0', 940, 215, 'translateX(-32px)')
  const action = el.querySelector('.jump, .archive-total')
  if (action) wipe(action, '0 0 0 100%', 920, 390, 'translateX(45px)')
}

function reveal(el, delay) {
  if (el.matches('.section-head')) {
    heading(el)
  } else if (el.matches('.partners')) {
    wipe(el, '0 50% 0 50%', 1250, 0)
  } else if (el.matches('#work .project')) {
    // Translate the frame at a different speed from the photograph inside it.
    wipe(el, '0 0 100% 0 round 12px', 1350, delay, 'translateY(24%)', '-48px round 12px')
    move(el.querySelector('img'), 'scale(1.28) translateY(-8%)', 1840, delay, settle)
    wipe(el.querySelector('.project-name'), '0 0 100% 0', 880, delay + 360, 'translateY(105%)')
  } else if (el.matches('.collection')) {
    wipe(el, '0 100% 0 0', 1070, delay, 'translateY(32px)', '-5px')
    move(el.querySelector('.archive-title'), 'translateX(-55px)', 1140, delay)
    move(el.querySelector('.cover-stack'), 'translateX(20%) scale(.7) rotate(9deg)', 1240, delay + 160)
  } else if (el.matches('.portrait')) {
    wipe(el, '0 100% 0 0', 1480, delay)
    move(el.querySelector('img'), 'scale(1.25) translateX(8%)', 1950, delay, settle)
  } else if (el.matches('.skills > div')) {
    wipe(el, '0 0 100% 0', 1240, delay, 'translateY(30%)')
    move(el.querySelector('h3'), 'translateY(85px)', 1200, delay + 50)
    move(el.querySelector('p'), 'translateY(85px)', 1200, delay + 105)
  } else if (el.matches('.wechat-qr')) {
    wipe(el, '48% 0 52% 0', 1220, delay, 'translateY(28px) scale(.9)')
  } else {
    wipe(el, '0 0 100% 0', 1040, delay, 'translateY(44px)')
  }
}

// Only the expanded collection is animated. Closing it interrupts any unfinished entrances.
export function revealCollection(panel) {
  if (!panel?.animate || matchMedia(reduced).matches) return
  panel.querySelectorAll('.project').forEach((card, i) => {
    wipe(card, '0 0 100% 0', 800, 65 * i, 'translateY(40px)')
    move(card.querySelector('img'), 'scale(1.16)', 1150, 65 * i)
  })
  return () => cancelEntries(panel)
}

const targets = [
  '.partners', '.section-head', '#work .project', '.collection', '.portrait',
  '.bio > *', '.skills > div', '#contact .wrap > p', '.contact-details > *', '.wechat-qr'
].join(', ')

export function usePortfolioMotion() {
  useLayoutEffect(() => {
    const preference = matchMedia(reduced)
    if (preference.matches || !window.IntersectionObserver || !Element.prototype.animate) return

    const home = document.getElementById('home')
    const opening = (!location.hash || location.hash === '#home') && window.scrollY < 4
      ? openScene(home) : null
    const queue = new Set(document.querySelectorAll(targets))
    const next = new Map()
    const show = el => {
      queue.delete(el)
      observer.unobserve(el)
      el.removeAttribute('data-motion-wait')
    }
    // Schedule only visible rows. Later rows get a fresh stagger as they reach the viewport.
    const observer = new IntersectionObserver(entries => {
      const now = performance.now()
      for (const {target: el, isIntersecting} of entries) {
        if (!isIntersecting || !queue.has(el)) continue
        show(el)
        const section = el.closest('section, footer, aside')
        let delay = 0
        if (el.matches('.section-head')) {
          next.set(section, now + 490)
        } else {
          delay = Math.min(1100, Math.max(0, (next.get(section) || 0) - now))
          const step = el.matches('.collection') ? 112 : el.matches('.project,.skills > div') ? 170 : 120
          next.set(section, now + delay + step)
        }
        reveal(el, delay)
      }
    }, {rootMargin:'0px 0px -18px'})
    queue.forEach(el => {
      el.setAttribute('data-motion-wait', '')
      observer.observe(el)
    })

    function onFocus(event) {
      const group = event.target.closest(targets)
      if (!group) return
      if (queue.has(group)) show(group)
      cancelEntries(group)
    }
    function stop() {
      observer.disconnect()
      queue.forEach(el => el.removeAttribute('data-motion-wait'))
      queue.clear()
      opening?.()
      cancelEntries(document.getElementById('root'))
      document.removeEventListener('focusin', onFocus)
      preference.removeEventListener('change', stop)
    }
    document.addEventListener('focusin', onFocus)
    preference.addEventListener('change', stop)
    return stop
  }, [])
}
