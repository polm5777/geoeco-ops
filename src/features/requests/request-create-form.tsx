import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'

import { useCreateResearchRequest, useCrewTeams } from '@/hooks/use-geoeco-data'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { FormField } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { Select } from '@/shared/ui/select'
import { Textarea } from '@/shared/ui/textarea'

const createRequestSchema = z.object({
  title: z.string().min(6, 'Укажите понятное название исследования'),
  territoryName: z.string().min(3, 'Укажите территорию'),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  areaKm2: z.number().positive('Площадь должна быть больше нуля'),
  terrainType: z.enum(['wetland', 'industrial', 'forest', 'coastal', 'urban', 'agricultural']),
  goal: z.enum(['baseline', 'contamination', 'water_control', 'soil_recovery', 'impact_assessment']),
  objective: z.string().min(16, 'Опишите цель исследования подробнее'),
  priority: z.enum(['critical', 'high', 'medium', 'low']),
  crewTeamId: z.string().min(1, 'Назначьте бригаду'),
  comment: z.string().min(12, 'Добавьте комментарий для выезда'),
  additionalInstructions: z.string().optional(),
})

type CreateRequestFormValues = z.infer<typeof createRequestSchema>

export function RequestCreateForm() {
  const navigate = useNavigate()
  const createRequest = useCreateResearchRequest()
  const { data: crews = [] } = useCrewTeams()

  const form = useForm<CreateRequestFormValues>({
    resolver: zodResolver(createRequestSchema),
    defaultValues: {
      title: '',
      territoryName: '',
      lat: 56.85,
      lng: 60.61,
      areaKm2: 10,
      terrainType: 'industrial',
      goal: 'contamination',
      objective: '',
      priority: 'high',
      crewTeamId: '',
      comment: '',
      additionalInstructions: 'Фотоотчет по маршруту\nСверка координат прошлых створов',
    },
  })

  const {
    formState: { errors },
    handleSubmit,
    register,
  } = form

  return (
    <form
      className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_340px]"
      onSubmit={handleSubmit(async (values) => {
        const request = await createRequest.mutateAsync({
          title: values.title,
          territoryName: values.territoryName,
          coordinates: {
            lat: values.lat,
            lng: values.lng,
          },
          areaKm2: values.areaKm2,
          terrainType: values.terrainType,
          goal: values.goal,
          objective: values.objective,
          priority: values.priority,
          crewTeamId: values.crewTeamId,
          comment: values.comment,
          additionalInstructions:
            values.additionalInstructions
              ?.split('\n')
              .map((item) => item.trim())
              .filter(Boolean) ?? [],
        })

        navigate(`/studies/${request.id}`)
      })}
    >
      <Card className="space-y-5 p-4 sm:p-6" variant="elevated">
        <div className="grid gap-4 md:grid-cols-2">
          <FormField className="md:col-span-2" error={errors.title?.message} label="Название исследования">
            <Input placeholder="Контроль загрязнения хвостохранилища" {...register('title')} />
          </FormField>

          <FormField error={errors.territoryName?.message} label="Территория">
            <Input placeholder="Полигон Южный-12" {...register('territoryName')} />
          </FormField>

          <FormField error={errors.areaKm2?.message} label="Площадь, км²">
            <Input type="number" step="0.1" {...register('areaKm2', { valueAsNumber: true })} />
          </FormField>

          <FormField label="Широта">
            <Input type="number" step="0.0001" {...register('lat', { valueAsNumber: true })} />
          </FormField>

          <FormField label="Долгота">
            <Input type="number" step="0.0001" {...register('lng', { valueAsNumber: true })} />
          </FormField>

          <FormField label="Тип местности">
            <Select {...register('terrainType')}>
              <option value="industrial">Промышленная зона</option>
              <option value="coastal">Прибрежная территория</option>
              <option value="forest">Лесной массив</option>
              <option value="wetland">Болотистый участок</option>
              <option value="urban">Городская среда</option>
              <option value="agricultural">Сельхозтерритория</option>
            </Select>
          </FormField>

          <FormField label="Цель исследования">
            <Select {...register('goal')}>
              <option value="contamination">Поиск загрязнения</option>
              <option value="water_control">Контроль водных показателей</option>
              <option value="soil_recovery">Оценка восстановления почвы</option>
              <option value="impact_assessment">Оценка экологического воздействия</option>
              <option value="baseline">Базовый мониторинг</option>
            </Select>
          </FormField>

          <FormField label="Приоритет">
            <Select {...register('priority')}>
              <option value="critical">Критический</option>
              <option value="high">Высокий</option>
              <option value="medium">Средний</option>
              <option value="low">Низкий</option>
            </Select>
          </FormField>

          <FormField error={errors.crewTeamId?.message} label="Назначенная бригада">
            <Select {...register('crewTeamId')}>
              <option value="">Выберите бригаду</option>
              {crews.map((crew) => (
                <option key={crew.id} value={crew.id}>
                  {crew.label} · готовность {crew.readiness}%
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            className="md:col-span-2"
            error={errors.objective?.message}
            label="Цель и контекст"
            hint="Кратко зафиксируйте, что именно нужно проверить на местности."
          >
            <Textarea
              className="min-h-32 resize-none"
              placeholder="Описать предполагаемый риск, ожидаемый результат и ключевые точки контроля"
              {...register('objective')}
            />
          </FormField>

          <FormField className="md:col-span-2" error={errors.comment?.message} label="Комментарий руководителя">
            <Textarea
              className="min-h-24 resize-none"
              placeholder="Уточнения для выезда, ограничения, порядок отбора"
              {...register('comment')}
            />
          </FormField>

          <FormField className="md:col-span-2" label="Дополнительные инструкции">
            <Textarea
              className="min-h-24 resize-none"
              placeholder="Каждая инструкция с новой строки"
              {...register('additionalInstructions')}
            />
          </FormField>
        </div>
      </Card>

      <div className="space-y-4">
        <Card className="space-y-3 p-4 sm:p-5" variant="subtle">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[color:var(--accent-600)]">
            Перед отправкой
          </p>
          <div className="space-y-2 text-sm leading-6 text-[color:var(--text-secondary)]">
            <p>Проверьте координаты и площадь участка.</p>
            <p>Назначьте бригаду и уточните приоритет.</p>
            <p>Добавьте полевые инструкции и ожидания по результату.</p>
          </div>
        </Card>

        <Card className="space-y-3 p-4 sm:p-5" variant="elevated">
          <p className="text-sm font-semibold text-[color:var(--text-primary)]">Действия</p>
          <Button className="w-full" disabled={createRequest.isPending} size="lg" type="submit">
            {createRequest.isPending ? 'Создаем заявку...' : 'Создать и открыть карточку'}
          </Button>
          <Button className="w-full" onClick={() => navigate('/requests')} size="lg" type="button" variant="secondary">
            Вернуться к реестру
          </Button>
        </Card>
      </div>
    </form>
  )
}
