'use client'

import { PropsWithChildren, useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

type ScrollRevealProps = PropsWithChildren<{
  className?: string
  variant?: 'fade' | 'zoom'
  rootMargin?: string
  once?: boolean
}>

export function ScrollReveal({
  children,
  className,
  variant = 'fade',
  rootMargin = '0px 0px -10% 0px',
  once = true,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const klass = variant === 'zoom' ? 'reveal-zoom' : 'reveal'
    el.classList.add('will-fade', klass)

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            if (once) observer.unobserve(entry.target)
          }
        })
      },
      { root: null, rootMargin, threshold: 0.15 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [variant, rootMargin, once])

  return (
    <div ref={ref} className={cn(className)}>
      {children}
    </div>
  )
}

export default ScrollReveal


