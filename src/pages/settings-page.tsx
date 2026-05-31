import { Card } from '@/shared/ui/card'
import { PageHeader } from '@/shared/ui/page-header'

export function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Настройки"
        title="Настройки платформы и интеграций"
        description="Административный модуль для политик синхронизации, оповещений, картографических сервисов и серверной конфигурации."
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {[
          {
            title: 'Политики уведомлений',
            description: 'Маршрутизация срочных заявок, уведомления по критическим метрикам и эскалация при задержках.',
          },
          {
            title: 'Картографические сервисы',
            description: 'Подготовленный слот под внешние карты и корпоративные геоданные.',
          },
          {
            title: 'Безопасность и аудит',
            description: 'Журнал действий пользователей, ролевые политики и контроль доступа к отчетам.',
          },
        ].map((item) => (
          <Card key={item.title} className="space-y-3 p-5">
            <h3 className="text-lg font-semibold text-slate-950">{item.title}</h3>
            <p className="text-sm leading-7 text-slate-600">{item.description}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}
