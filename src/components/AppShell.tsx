import type { PropsWithChildren } from 'react'

export function AppShell({ children }: PropsWithChildren) {
  return (
    <div className="app-shell-bg">
      <main className="app-shell">{children}</main>
    </div>
  )
}
