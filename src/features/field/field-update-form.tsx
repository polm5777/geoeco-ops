import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { useCurrentUser } from '@/hooks/use-current-user'
import { useSubmitFieldUpdate, useUploadRequestPhoto } from '@/hooks/use-geoeco-data'
import { statusLabels } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { FormField } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { Select } from '@/shared/ui/select'
import { Textarea } from '@/shared/ui/textarea'
import type { ResearchRequest } from '@/shared/types/domain'

const fieldUpdateSchema = z.object({
  status: z.enum(['scheduled', 'in_progress', 'review', 'completed']),
  progress: z.number().min(0).max(100),
  observation: z.string().min(12, 'Добавьте содержательное полевое наблюдение'),
  metricLabel: z.string().min(2, 'Укажите название метрики'),
  metricValue: z.number(),
  metricUnit: z.string().min(1, 'Укажите единицу измерения'),
  metricThreshold: z.enum(['normal', 'attention', 'critical']),
})

type FieldUpdateFormValues = z.infer<typeof fieldUpdateSchema>

export function FieldUpdateForm({
  request,
  onSubmitted,
}: {
  request: ResearchRequest
  onSubmitted: () => void
}) {
  const { currentUser } = useCurrentUser()
  const submitFieldUpdate = useSubmitFieldUpdate()
  const uploadRequestPhoto = useUploadRequestPhoto()
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])

  const form = useForm<FieldUpdateFormValues>({
    resolver: zodResolver(fieldUpdateSchema),
    defaultValues: {
      status: request.status === 'archived' || request.status === 'draft' ? 'scheduled' : request.status,
      progress: request.fieldVisit.progress,
      observation: '',
      metricLabel: request.fieldVisit.metrics[0]?.label ?? 'Новая полевая метрика',
      metricValue: request.fieldVisit.metrics[0]?.value ?? 0,
      metricUnit: request.fieldVisit.metrics[0]?.unit ?? 'ед.',
      metricThreshold: request.fieldVisit.metrics[0]?.threshold ?? 'normal',
    },
  })

  useEffect(() => {
    form.reset({
      status: request.status === 'archived' || request.status === 'draft' ? 'scheduled' : request.status,
      progress: request.fieldVisit.progress,
      observation: '',
      metricLabel: request.fieldVisit.metrics[0]?.label ?? 'Новая полевая метрика',
      metricValue: request.fieldVisit.metrics[0]?.value ?? 0,
      metricUnit: request.fieldVisit.metrics[0]?.unit ?? 'ед.',
      metricThreshold: request.fieldVisit.metrics[0]?.threshold ?? 'normal',
    })
  }, [form, request])

  if (!currentUser) {
    return null
  }

  return (
    <Card className="space-y-4 p-5" variant="elevated">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[color:var(--accent-600)]">
            Полевой ввод
          </p>
          <h3 className="mt-1 text-lg font-semibold text-[color:var(--text-primary)]">Статус, наблюдение, метрика и фото</h3>
        </div>
        <Button
          disabled={form.formState.isSubmitting || uploadRequestPhoto.isPending}
          size="sm"
          type="submit"
          form={`field-update-${request.id}`}
        >
          {form.formState.isSubmitting || uploadRequestPhoto.isPending ? 'Сохраняем...' : 'Отправить'}
        </Button>
      </div>

      <form
        className="grid gap-4 md:grid-cols-2"
        id={`field-update-${request.id}`}
        onSubmit={form.handleSubmit(async (values) => {
          await submitFieldUpdate.mutateAsync({
            requestId: request.id,
            status: values.status,
            progress: values.progress,
            observation: values.observation,
            metric: {
              label: values.metricLabel,
              value: values.metricValue,
              unit: values.metricUnit,
              threshold: values.metricThreshold,
            },
            actorId: currentUser.id,
          })

          for (const file of selectedFiles) {
            await uploadRequestPhoto.mutateAsync({
              requestId: request.id,
              file,
            })
          }

          setSelectedFiles([])
          onSubmitted()
        })}
      >
        <FormField error={form.formState.errors.status?.message} label="Статус заявки">
          <Select {...form.register('status')}>
            <option value="scheduled">{statusLabels.scheduled}</option>
            <option value="in_progress">{statusLabels.in_progress}</option>
            <option value="review">{statusLabels.review}</option>
            <option value="completed">{statusLabels.completed}</option>
          </Select>
        </FormField>

        <FormField error={form.formState.errors.progress?.message} label="Прогресс, %">
          <Input type="number" min="0" max="100" {...form.register('progress', { valueAsNumber: true })} />
        </FormField>

        <FormField className="md:col-span-2" error={form.formState.errors.observation?.message} label="Полевое наблюдение">
          <Textarea
            className="min-h-24 resize-none"
            placeholder="Зафиксирован размыв, смещение точки отбора, изменение влажности и другие факты"
            {...form.register('observation')}
          />
        </FormField>

        <FormField error={form.formState.errors.metricLabel?.message} label="Метрика">
          <Input placeholder="pH почвы" {...form.register('metricLabel')} />
        </FormField>

        <FormField error={form.formState.errors.metricValue?.message} label="Значение">
          <Input type="number" step="0.1" {...form.register('metricValue', { valueAsNumber: true })} />
        </FormField>

        <FormField error={form.formState.errors.metricUnit?.message} label="Единица">
          <Input placeholder="мг/кг" {...form.register('metricUnit')} />
        </FormField>

        <FormField error={form.formState.errors.metricThreshold?.message} label="Оценка">
          <Select {...form.register('metricThreshold')}>
            <option value="normal">Норма</option>
            <option value="attention">Контроль</option>
            <option value="critical">Риск</option>
          </Select>
        </FormField>

        <FormField className="md:col-span-2" label="Фотографии">
          <Input
            accept="image/*"
            multiple
            type="file"
            onChange={(event) => {
              setSelectedFiles(Array.from(event.target.files ?? []))
            }}
          />
        </FormField>

        {selectedFiles.length ? (
          <div className="md:col-span-2 rounded-[18px] border border-[color:var(--border-soft)] bg-[color:var(--surface-muted)] px-4 py-3 text-sm text-[color:var(--text-secondary)]">
            Выбрано файлов: {selectedFiles.length}
          </div>
        ) : null}
      </form>
    </Card>
  )
}
