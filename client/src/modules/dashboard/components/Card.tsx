import type { ReactNode } from 'react'

type CardProps = {
  title: string
  subtitle?: string
  action?: ReactNode
  children: ReactNode
}

function Card({ title, subtitle, action, children }: CardProps) {
  return (
    <section className="min-w-0 rounded-2xl border border-line bg-surface p-4 sm:p-6">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export default Card
