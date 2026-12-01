import React, { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & {
  secondaryfill?: string
  strokewidth?: number
  title?: string
}

export function Microsoft({ title = 'badge 13', ...props }: IconProps) {
  return (
    <svg height="32" width="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" {...props}>
      <title>{title}</title>
      <g fill="currentColor">
        <path d="M3,3H15.381V15.381H3V3Z" />
        <path d="M16.619,3h12.381V15.381h-12.381V3Z" />
        <path d="M3,16.619H15.381v12.381H3v-12.381Z" />
        <path d="M16.619,16.619h12.381v12.381h-12.381v-12.381Z" />
      </g>
    </svg>
  )
}

export default Microsoft
