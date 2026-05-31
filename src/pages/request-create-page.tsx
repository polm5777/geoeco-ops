import { RequestCreateForm } from '@/features/requests/request-create-form'
import { PageHeader } from '@/shared/ui/page-header'

export function RequestCreatePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Новая заявка"
        title="Создание новой заявки на полевое исследование"
      />
      <RequestCreateForm />
    </div>
  )
}
