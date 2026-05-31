/* eslint-disable react-refresh/only-export-components */
import { lazy, Suspense } from 'react'
import type { ReactNode } from 'react'
import { createBrowserRouter } from 'react-router-dom'

import { AppShell } from '@/app/layouts/app-shell'
import { AuthGuard } from '@/features/auth/auth-guard'
import { GuestGuard } from '@/features/auth/guest-guard'
import { RoleGuard } from '@/features/auth/role-guard'
import { PageLoader } from '@/shared/ui/page-loader'

const LoginPage = lazy(async () => {
  const module = await import('@/pages/login-page')
  return { default: module.LoginPage }
})

const DashboardPage = lazy(async () => {
  const module = await import('@/pages/dashboard-page')
  return { default: module.DashboardPage }
})

const RequestsPage = lazy(async () => {
  const module = await import('@/pages/requests-page')
  return { default: module.RequestsPage }
})

const RequestCreatePage = lazy(async () => {
  const module = await import('@/pages/request-create-page')
  return { default: module.RequestCreatePage }
})

const ResearchDetailPage = lazy(async () => {
  const module = await import('@/pages/research-detail-page')
  return { default: module.ResearchDetailPage }
})

const MapPage = lazy(async () => {
  const module = await import('@/pages/map-page')
  return { default: module.MapPage }
})

const FieldOpsPage = lazy(async () => {
  const module = await import('@/pages/field-ops-page')
  return { default: module.FieldOpsPage }
})

const AnalyticsPage = lazy(async () => {
  const module = await import('@/pages/analytics-page')
  return { default: module.AnalyticsPage }
})

const ReportsPage = lazy(async () => {
  const module = await import('@/pages/reports-page')
  return { default: module.ReportsPage }
})

const ArchivePage = lazy(async () => {
  const module = await import('@/pages/archive-page')
  return { default: module.ArchivePage }
})

const UsersPage = lazy(async () => {
  const module = await import('@/pages/users-page')
  return { default: module.UsersPage }
})

function renderLazyRoute(node: ReactNode) {
  return <Suspense fallback={<PageLoader />}>{node}</Suspense>
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: renderLazyRoute(
      <GuestGuard>
        <LoginPage />
      </GuestGuard>,
    ),
  },
  {
    path: '/',
    element: (
      <AuthGuard>
        <AppShell />
      </AuthGuard>
    ),
    children: [
      { index: true, element: renderLazyRoute(<DashboardPage />) },
      { path: 'requests', element: renderLazyRoute(<RequestsPage />) },
      {
        path: 'requests/new',
        element: renderLazyRoute(
          <RoleGuard allowedRoles={['director']}>
            <RequestCreatePage />
          </RoleGuard>,
        ),
      },
      { path: 'studies/:requestId', element: renderLazyRoute(<ResearchDetailPage />) },
      { path: 'map', element: renderLazyRoute(<MapPage />) },
      {
        path: 'field',
        element: renderLazyRoute(
          <RoleGuard allowedRoles={['field', 'director']}>
            <FieldOpsPage />
          </RoleGuard>,
        ),
      },
      {
        path: 'analytics',
        element: renderLazyRoute(
          <RoleGuard allowedRoles={['analyst', 'director']}>
            <AnalyticsPage />
          </RoleGuard>,
        ),
      },
      {
        path: 'reports',
        element: renderLazyRoute(
          <RoleGuard allowedRoles={['analyst', 'director']}>
            <ReportsPage />
          </RoleGuard>,
        ),
      },
      {
        path: 'archive',
        element: renderLazyRoute(
          <RoleGuard allowedRoles={['director', 'analyst']}>
            <ArchivePage />
          </RoleGuard>,
        ),
      },
      {
        path: 'users',
        element: renderLazyRoute(
          <RoleGuard allowedRoles={['director']}>
            <UsersPage />
          </RoleGuard>,
        ),
      },
    ],
  },
])
