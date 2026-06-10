import { LoginForm } from '@/features/auth/login-form'
import { PageHeader } from '@/shared/ui/page-header'

export function LoginPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(21,163,144,0.11),transparent_26%),radial-gradient(circle_at_85%_0%,rgba(15,84,140,0.08),transparent_24%),linear-gradient(180deg,var(--canvas)_0%,var(--canvas-elevated)_100%)] px-3 py-4 text-[color:var(--text-primary)] sm:px-4 sm:py-6 lg:px-8">
      <div className="mx-auto max-w-[1320px] space-y-5 py-3 sm:space-y-8 sm:py-6">
        <PageHeader
          eyebrow="Вход"
          title="Авторизация в корпоративной geoeco-платформе"
          description=""
        />
        <LoginForm />
      </div>
    </div>
  )
}
