import { useEffect, useRef, type ReactNode } from 'react'
import { DistortionWave, type DistortionWaveHandle } from 'distortion-waves'

type RewardWaveProps = {
  children: ReactNode
}

export function RewardWave({ children }: RewardWaveProps) {
  const waveRef = useRef<DistortionWaveHandle>(null)

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      waveRef.current?.play()
    })

    return () => window.cancelAnimationFrame(frame)
  }, [])

  return (
    <DistortionWave
      ref={waveRef}
      className="reward-wave"
      type="center"
      palette="green"
      live={false}
      reducedMotion="system"
    >
      {children}
    </DistortionWave>
  )
}
