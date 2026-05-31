# GeoEco Field Intelligence

Внутренняя enterprise-платформа для управления геоэкологическими полевыми исследованиями: заявки, назначение бригад, карта объектов, полевой контур, аналитика, отчеты и архив.

## Выбранный стек

- `React 19` + `TypeScript` + `Vite`
- `React Router 7` для маршрутизации и role-gated navigation
- `@tanstack/react-query` для server-state и будущей интеграции с API
- `Zustand` для session/UI state
- `React Hook Form` + `Zod` для форм и валидации
- `TanStack Table` для реестров и табличных экранов
- `Apache ECharts` для аналитических блоков и dashboard-графиков
- `MapLibre` + `react-map-gl` для картографического слоя
- `Tailwind CSS 4` + internal design system components для premium B2B UI
- `date-fns` для дат
- `lucide-react` для иконок

## Архитектура

Проект построен так, чтобы уже сейчас работать на mock data, но без переписывания перейти на реальный backend:

1. `src/mock` хранит in-memory seed data.
2. `src/services` инкапсулирует доступ к данным и выступает как mock repository / API adapter.
3. `src/hooks` заворачивает сервисы в query hooks.
4. `src/shared` содержит общие типы, UI primitives, config, theme и store.
5. `src/features` хранит сценарные модули, например формы и RBAC.
6. `src/pages` отвечает за экранный слой.
7. `src/app` собирает providers, router и shell layout.

## Структура папок

```text
src/
  app/
    layouts/
    providers/
    router.tsx
  features/
    auth/
    requests/
  hooks/
  mock/
  pages/
  services/
  shared/
    config/
    lib/
    store/
    theme/
    types/
    ui/
```

## Дизайн-система

- theme tokens: `src/shared/theme/tokens.ts`
- chart theme: `src/shared/theme/chart-theme.ts`
- глобальные CSS variables: `src/index.css`
- базовые компоненты:
  - `Button`
  - `Card`
  - `Badge`
  - `Input`
  - `Select`
  - `Textarea`
  - `DataTable`
  - `StatusBadge`
  - `EmptyState`

### Visual direction

- светлая аналитическая canvas-среда с мягким геоэкологическим оттенком
- акцентные глубокие `teal`/`emerald` цвета
- аккуратные glass-like surface layers
- широкие внутренние отступы и крупные радиусы
- строгая, дорогая типографика для B2B dashboard

## Доменные сущности

- `User`
- `CrewTeam`
- `ResearchRequest`
- `FieldVisit`
- `Metric`
- `Attachment`
- `Comment`
- `AuditEvent`
- `Report`
- `DashboardSnapshot`

## Что уже реализовано

- premium app shell с боковой навигацией и role switcher
- `Dashboard`
- `Заявки`
- `Создание заявки`
- `Карта объектов`
- `Карточка исследования`
- `Полевой контур`
- `Аналитика`
- `Отчеты`
- `Архив`
- `Пользователи`
- `Настройки`
- mock service layer
- базовый `RBAC`
- единая design-system основа

## Дальше по roadmap

- подключение реального API и auth-provider
- offline-first сценарий для бригад
- загрузка вложений и photo evidence
- расширенные фильтры и server-side pagination
- audit log и versioned change history
- export PDF/Excel/PowerPoint
