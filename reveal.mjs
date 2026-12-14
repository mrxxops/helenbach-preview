const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const scrollDriven = CSS.supports('animation-timeline: view()') && CSS.supports('animation-range: entry 0% entry 45%')
let observer

export function revealOnScroll(elements) {
  if (reducedMotion.matches) return
  for (const [index, element] of [...elements].entries()) {
    if (element.getClientRects().length && element.getBoundingClientRect().top < window.innerHeight) continue
    if (scrollDriven) {
      const step = Math.min(Number(element.dataset.reveal || index % 5), 4)
      element.style.setProperty('--reveal-start', `${step * 4}%`)
      element.classList.add('scroll-reveal')
    } else if ('IntersectionObserver' in window) {
      observer ??= new IntersectionObserver(entries => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue
          target.classList.remove('waiting-to-reveal')
          observer.unobserve(target)
        }
      })
      element.classList.add('reveal-fallback', 'waiting-to-reveal')
      observer.observe(element)
    }
  }
}
