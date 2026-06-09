import type {
  AuthAccount,
  CrewTeam,
  DashboardSnapshot,
  Report,
  ResearchRequest,
  User,
} from '@/shared/types/domain'

export const users: User[] = [
  {
    id: 'user-director',
    username: 'рук01',
    name: 'Екатерина Власова',
    role: 'director',
    title: 'Начальник геоэкологического отдела',
    team: 'Управление программами',
    avatar: 'ЕВ',
    email: 'e.vlasova@geoeco.local',
    location: 'Екатеринбург',
    status: 'online',
  },
  {
    id: 'user-field-lead',
    username: 'поле01',
    name: 'Игорь Плотников',
    role: 'field',
    title: 'Начальник полевой бригады',
    team: 'Бригада Север-2',
    avatar: 'ИП',
    email: 'i.plotnikov@geoeco.local',
    location: 'Тюмень',
    status: 'field',
  },
  {
    id: 'user-analyst',
    username: 'аналитик01',
    name: 'Марина Белова',
    role: 'analyst',
    title: 'Ведущий аналитик',
    team: 'Центр аналитики',
    avatar: 'МБ',
    email: 'm.belova@geoeco.local',
    location: 'Екатеринбург',
    status: 'online',
  },
]

export const authAccounts: AuthAccount[] = [
  {
    userId: 'user-director',
    username: 'рук01',
    password: 'Рук2026!',
  },
  {
    userId: 'user-field-lead',
    username: 'поле01',
    password: 'Поле2026!',
  },
  {
    userId: 'user-analyst',
    username: 'аналитик01',
    password: 'Аналитика2026!',
  },
]

export const crewTeams: CrewTeam[] = [
  {
    id: 'crew-north-2',
    label: 'Бригада Север-2',
    region: 'Свердловская область',
    readiness: 92,
    members: ['Игорь Плотников', 'Сергей Романов', 'Анна Дорохина', 'Павел Мельник'],
    transport: ['Вездеход T-4', 'Мобильная лаборатория', 'Квадрокоптер LiDAR'],
  },
  {
    id: 'crew-river-1',
    label: 'Бригада Русло-1',
    region: 'Тюменская область',
    readiness: 84,
    members: ['Кирилл Фомин', 'Дарья Ломакина', 'Тимур Зорин'],
    transport: ['Пикап 4x4', 'Катер-лаборатория'],
  },
  {
    id: 'crew-urban-3',
    label: 'Бригада Урбан-3',
    region: 'Челябинская область',
    readiness: 76,
    members: ['Елена Швец', 'Максим Лесков', 'Олег Рыбаков'],
    transport: ['Мобильная лаборатория', 'Дрон-инспектор'],
  },
]

export const researchRequestsSeed: ResearchRequest[] = []

export const reportsSeed: Report[] = []

export const dashboardSeed: DashboardSnapshot = {
  totalRequests: 0,
  activeMissions: 0,
  averageCompletion: 0,
  criticalAlerts: 0,
  completionTrend: [],
  statusDistribution: [],
  priorityDistribution: [],
  recentRequests: [],
}
