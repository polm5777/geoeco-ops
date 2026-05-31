import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const [directorPassword, fieldPassword, analystPassword] = await Promise.all([
    hash('Рук2026!', 10),
    hash('Поле2026!', 10),
    hash('Аналитика2026!', 10),
  ])

  const director = await prisma.user.upsert({
    where: { email: 'e.vlasova@geoeco.local' },
    update: {
      username: 'рук01',
      passwordHash: directorPassword,
      name: 'Екатерина Власова',
      role: 'director',
      title: 'Начальник геоэкологического отдела',
      team: 'Управление программами',
      avatar: 'ЕВ',
      location: 'Екатеринбург',
      status: 'online',
    },
    create: {
      username: 'рук01',
      email: 'e.vlasova@geoeco.local',
      passwordHash: directorPassword,
      name: 'Екатерина Власова',
      role: 'director',
      title: 'Начальник геоэкологического отдела',
      team: 'Управление программами',
      avatar: 'ЕВ',
      location: 'Екатеринбург',
      status: 'online',
    },
  })

  const fieldLead = await prisma.user.upsert({
    where: { email: 'i.plotnikov@geoeco.local' },
    update: {
      username: 'поле01',
      passwordHash: fieldPassword,
      name: 'Игорь Плотников',
      role: 'field',
      title: 'Начальник полевой бригады',
      team: 'Бригада Север-2',
      avatar: 'ИП',
      location: 'Тюмень',
      status: 'field',
    },
    create: {
      username: 'поле01',
      email: 'i.plotnikov@geoeco.local',
      passwordHash: fieldPassword,
      name: 'Игорь Плотников',
      role: 'field',
      title: 'Начальник полевой бригады',
      team: 'Бригада Север-2',
      avatar: 'ИП',
      location: 'Тюмень',
      status: 'field',
    },
  })

  const analyst = await prisma.user.upsert({
    where: { email: 'm.belova@geoeco.local' },
    update: {
      username: 'аналитик01',
      passwordHash: analystPassword,
      name: 'Марина Белова',
      role: 'analyst',
      title: 'Ведущий аналитик',
      team: 'Центр аналитики',
      avatar: 'МБ',
      location: 'Екатеринбург',
      status: 'online',
    },
    create: {
      username: 'аналитик01',
      email: 'm.belova@geoeco.local',
      passwordHash: analystPassword,
      name: 'Марина Белова',
      role: 'analyst',
      title: 'Ведущий аналитик',
      team: 'Центр аналитики',
      avatar: 'МБ',
      location: 'Екатеринбург',
      status: 'online',
    },
  })

  const northCrew = await prisma.crewTeam.upsert({
    where: { code: 'crew-north-2' },
    update: {},
    create: {
      code: 'crew-north-2',
      label: 'Бригада Север-2',
      region: 'Свердловская область',
      readiness: 92,
      members: ['Игорь Плотников', 'Сергей Романов', 'Анна Дорохина', 'Павел Мельник'],
      transport: ['Вездеход T-4', 'Мобильная лаборатория', 'Квадрокоптер LiDAR'],
    },
  })

  const riverCrew = await prisma.crewTeam.upsert({
    where: { code: 'crew-river-1' },
    update: {},
    create: {
      code: 'crew-river-1',
      label: 'Бригада Русло-1',
      region: 'Тюменская область',
      readiness: 84,
      members: ['Кирилл Фомин', 'Дарья Ломакина', 'Тимур Зорин'],
      transport: ['Пикап 4x4', 'Катер-лаборатория'],
    },
  })

  const existingPrimaryRequest = await prisma.researchRequest.findUnique({
    where: { number: 'REQ-24016' },
  })

  if (!existingPrimaryRequest) {
    const request = await prisma.researchRequest.create({
      data: {
        number: 'REQ-24016',
        title: 'Оценка почвенного контура около хвостохранилища',
        territoryName: 'Полигон Южный-12',
        lat: 56.8389,
        lng: 60.6057,
        areaKm2: 12.4,
        terrainType: 'industrial',
        goal: 'contamination',
        objective: 'Проверить возможную миграцию тяжелых металлов в почвенный профиль и прилегающий водосбор.',
        priority: 'critical',
        status: 'in_progress',
        requesterId: director.id,
        crewTeamId: northCrew.id,
        targetDate: new Date('2026-04-26T09:00:00.000Z'),
        riskIndex: 87,
        ecologicalPressure: 73,
        comment: 'Нужен фотоотчет по контрольным точкам и фиксация зон подтопления.',
        additionalInstructions: ['Отобрать 14 проб почвы', 'Промаркировать северо-восточный шлейф'],
        tags: ['металлы', 'почва', 'контрольный выезд'],
        fieldVisit: {
          create: {
            crewTeamId: northCrew.id,
            status: 'active',
            plannedAt: new Date('2026-04-22T05:00:00.000Z'),
            startedAt: new Date('2026-04-22T06:15:00.000Z'),
            progress: 68,
            weather: 'Облачно, +9°C, северо-западный ветер',
            equipment: ['Мультигазовый анализатор', 'GPS Trimble', 'Дрон с RGB-камерой'],
            observations: [
              'В северной части отмечена повышенная влажность грунта.',
              'В пробе S-07 зафиксировано отклонение pH ниже среднего по контуру.',
            ],
            metrics: {
              create: [
                { label: 'pH почвы', unit: 'pH', value: 5.3, threshold: 'attention', delta: -8 },
                { label: 'Содержание Cu', unit: 'мг/кг', value: 64, threshold: 'critical', delta: 22 },
              ],
            },
          },
        },
        comments: {
          create: [
            {
              authorId: director.id,
              text: 'Приоритетный выезд. Нужен предварительный вывод до 17:00.',
            },
            {
              authorId: fieldLead.id,
              text: 'Подтверждаем доступ на площадку и готовы передать промежуточные метрики к обеду.',
            },
          ],
        },
        history: {
          create: [
            {
              actorId: director.id,
              title: 'Заявка создана',
              description: 'Заведена заявка и назначен срочный приоритет.',
            },
            {
              actorId: fieldLead.id,
              title: 'Полевой выезд начат',
              description: 'Старт полевой сессии и фиксация первой серии метрик.',
            },
          ],
        },
        report: {
          create: {
            title: 'Промежуточный риск-отчет по хвостохранилищу',
            status: 'draft',
            authorId: analyst.id,
            contaminationRisk: 'critical',
            executiveSummary: 'Зафиксирована повышенная концентрация меди и локальный кислотный сдвиг.',
            recommendations: ['Усилить мониторинг зоны шлейфа', 'Назначить повторный отбор после осадков'],
            keyFindings: [
              { label: 'Средний риск', value: 87, unit: '%' },
              { label: 'Аномальных точек', value: 4, unit: 'шт.' },
            ],
          },
        },
      },
      include: {
        fieldVisit: true,
      },
    })

    await prisma.attachment.create({
      data: {
        requestId: request.id,
        fieldVisitId: request.fieldVisit?.id,
        uploadedById: fieldLead.id,
        kind: 'photo',
        fileName: 'transect-north-east.jpg',
        storagePath: '/uploads/demo/transect-north-east.jpg',
        mimeType: 'image/jpeg',
        size: 0,
        publicUrl: '/uploads/demo/transect-north-east.jpg',
      },
    })
  }

  await prisma.researchRequest.upsert({
    where: { number: 'REQ-24017' },
    update: {},
    create: {
      number: 'REQ-24017',
      title: 'Базовый мониторинг водоохранной зоны',
      territoryName: 'Русло Тобола / участок 4',
      lat: 57.1522,
      lng: 65.5272,
      areaKm2: 21.8,
      terrainType: 'coastal',
      goal: 'water_control',
      objective: 'Обновить карту загрязнения, проверить мутность и уровень биогенной нагрузки.',
      priority: 'high',
      status: 'scheduled',
      requesterId: director.id,
      crewTeamId: riverCrew.id,
      targetDate: new Date('2026-04-24T08:00:00.000Z'),
      riskIndex: 61,
      ecologicalPressure: 58,
      comment: 'Требуется проверить координаты прошлогодних створов.',
      additionalInstructions: ['Снять показания по мутности', 'Сделать 3 фототочки по береговой эрозии'],
      tags: ['вода', 'берег', 'мониторинг'],
    },
  })
}

main()
  .catch(async (error) => {
    console.error(error)
    await prisma.$disconnect()
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
