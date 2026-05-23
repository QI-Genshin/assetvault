/// <reference types="vite/client" />

declare module 'iconify-icon' {
  import * as React from 'react'
  export default React.FC<React.HTMLAttributes<HTMLElement> & { icon: string }>
}
