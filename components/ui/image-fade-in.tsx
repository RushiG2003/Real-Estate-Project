'use client'

import Image, { ImageProps } from 'next/image'
import { useState } from 'react'
import { cn } from '@/lib/utils'

type Props = ImageProps & { containerClassName?: string }

export function ImageFadeIn({ className, containerClassName, onLoad, ...props }: Props) {
  const [loaded, setLoaded] = useState(false)

  return (
    <div className={cn('img-zoom', containerClassName)}>
      <Image
        className={cn('img-fade-in', loaded && 'is-loaded', className)}
        onLoad={event => {
          setLoaded(true)
          onLoad?.(event)
        }}
        loading="lazy"
        {...props}
      />
    </div>
  )
}

export default ImageFadeIn


