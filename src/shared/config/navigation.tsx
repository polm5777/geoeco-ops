import type { LucideIcon } from 'lucide-react'
import {
  Activity,
  Archive,
  ChartColumn,
  ClipboardList,
  LayoutDashboard,
  MapPinned,
  ShieldCheck,
  SquarePen,
  Users,
} from 'lucide-react'

import type { UserRole } from '@/shared/types/domain'

export interface NavigationItem {
  label: string
  href: string
  icon: LucideIcon
  roles: UserRole[]
}

export const navigationItems: NavigationItem[] = [
  {
    label: 'Оперативная сводка',
    href: '/',
    icon: LayoutDashboard,
    roles: ['director', 'field', 'analyst'],
  },
  {
    label: 'Заявки',
    href: '/requests',
    icon: ClipboardList,
    roles: ['director', 'field', 'analyst'],
  },
  {
    label: 'Новая заявка',
    href: '/requests/new',
    icon: SquarePen,
    roles: ['director'],
  },
  {
    label: 'Карта объектов',
    href: '/map',
    icon: MapPinned,
    roles: ['director', 'field', 'analyst'],
  },
  {
    label: 'Выезды и данные',
    href: '/field',
    icon: Activity,
    roles: ['field', 'director'],
  },
  {
    label: 'Риски и анализ',
    href: '/analytics',
    icon: ChartColumn,
    roles: ['analyst', 'director'],
  },
  {
    label: 'Отчеты',
    href: '/reports',
    icon: ShieldCheck,
    roles: ['analyst', 'director'],
  },
  {
    label: 'Архив',
    href: '/archive',
    icon: Archive,
    roles: ['director', 'analyst'],
  },
  {
    label: 'Пользователи',
    href: '/users',
    icon: Users,
    roles: ['director'],
  },
]
