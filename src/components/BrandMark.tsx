type BrandMarkProps = {
  className?: string
}

export function BrandMark({ className = '' }: BrandMarkProps) {
  return (
    <span className={`heysolvely-brand-mark ${className}`.trim()} aria-hidden="true">
      <img src="/heysolvely-mark.png" alt="" />
    </span>
  )
}
