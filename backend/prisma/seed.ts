import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const [directorPassword, fieldPassword, analystPassword] = await Promise.all([
    hash('Рук2026!', 10),
    hash('Поле2026!', 10),
    hash('Аналитика2026!', 10),
  ])

  await prisma.user.upsert({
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

  await prisma.user.upsert({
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

  await prisma.user.upsert({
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

  await prisma.crewTeam.upsert({
    where: { code: 'crew-north-2' },
    update: {
      label: 'Бригада Север-2',
      region: 'Свердловская область',
      readiness: 92,
      members: ['Игорь Плотников', 'Сергей Романов', 'Анна Дорохина', 'Павел Мельник'],
      transport: ['Вездеход T-4', 'Мобильная лаборатория', 'Квадрокоптер LiDAR'],
    },
    create: {
      code: 'crew-north-2',
      label: 'Бригада Север-2',
      region: 'Свердловская область',
      readiness: 92,
      members: ['Игорь Плотников', 'Сергей Романов', 'Анна Дорохина', 'Павел Мельник'],
      transport: ['Вездеход T-4', 'Мобильная лаборатория', 'Квадрокоптер LiDAR'],
    },
  })

  await prisma.crewTeam.upsert({
    where: { code: 'crew-river-1' },
    update: {
      label: 'Бригада Русло-1',
      region: 'Тюменская область',
      readiness: 84,
      members: ['Кирилл Фомин', 'Дарья Ломакина', 'Тимур Зорин'],
      transport: ['Пикап 4x4', 'Катер-лаборатория'],
    },
    create: {
      code: 'crew-river-1',
      label: 'Бригада Русло-1',
      region: 'Тюменская область',
      readiness: 84,
      members: ['Кирилл Фомин', 'Дарья Ломакина', 'Тимур Зорин'],
      transport: ['Пикап 4x4', 'Катер-лаборатория'],
    },
  })

  await prisma.crewTeam.upsert({
    where: { code: 'crew-urban-3' },
    update: {
      label: 'Бригада Урбан-3',
      region: 'Челябинская область',
      readiness: 76,
      members: ['Елена Швец', 'Максим Лесков', 'Олег Рыбаков'],
      transport: ['Мобильная лаборатория', 'Дрон-инспектор'],
    },
    create: {
      code: 'crew-urban-3',
      label: 'Бригада Урбан-3',
      region: 'Челябинская область',
      readiness: 76,
      members: ['Елена Швец', 'Максим Лесков', 'Олег Рыбаков'],
      transport: ['Мобильная лаборатория', 'Дрон-инспектор'],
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
