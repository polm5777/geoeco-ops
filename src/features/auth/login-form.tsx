import { zodResolver } from '@hookform/resolvers/zod'
import { UserCircle2 } from 'lucide-react'
import { startTransition, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router-dom'
import { z } from 'zod'

import { authService } from '@/services/auth.service'
import { useSessionStore } from '@/shared/store/session-store'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { FormField } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { Select } from '@/shared/ui/select'

const demoAccounts = [
  {
    roleLabel: 'Руководитель',
    name: 'Екатерина Власова',
    title: 'Начальник геоэкологического отдела',
    username: 'рук01',
    password: 'Рук2026!',
  },
  {
    roleLabel: 'Начальник бригады',
    name: 'Игорь Плотников',
    title: 'Начальник полевой бригады',
    username: 'поле01',
    password: 'Поле2026!',
  },
  {
    roleLabel: 'Аналитик',
    name: 'Марина Белова',
    title: 'Ведущий аналитик',
    username: 'аналитик01',
    password: 'Аналитика2026!',
  },
] as const

const loginSchema = z.object({
  username: z.string().min(1, 'Введите логин'),
  password: z.string().min(1, 'Введите пароль'),
})

const registerSchema = z.object({
  username: z.string().min(3, 'Минимум 3 символа'),
  email: z.string().email('Введите корректный email'),
  password: z.string().min(6, 'Минимум 6 символов'),
  name: z.string().min(2, 'Введите имя'),
  role: z.enum(['director', 'field', 'analyst']),
  title: z.string().min(3, 'Укажите должность'),
  team: z.string().optional(),
  location: z.string().optional(),
})

type LoginFormValues = z.infer<typeof loginSchema>
type RegisterFormValues = z.infer<typeof registerSchema>

export function LoginForm() {
  const navigate = useNavigate()
  const location = useLocation()
  const login = useSessionStore((state) => state.login)
  const [mode, setMode] = useState<'login' | 'register'>('login')

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  })

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      name: '',
      role: 'field',
      title: '',
      team: '',
      location: '',
    },
  })

  const redirectPath =
    typeof location.state === 'object' &&
    location.state &&
    'from' in location.state &&
    typeof location.state.from === 'string'
      ? location.state.from
      : '/'

  async function applyAuth(action: Promise<{ accessToken: string; user: Parameters<typeof login>[0]['user'] }>) {
    const session = await action

    startTransition(() => {
      login(session)
    })

    navigate(redirectPath, { replace: true })
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_0.95fr]">
      <Card className="space-y-6 p-8" variant="elevated">
        <div className="flex gap-2 rounded-[18px] border border-[color:var(--border-soft)] bg-[color:var(--surface-muted)] p-1">
          <button
            className={`flex-1 rounded-[14px] px-4 py-2 text-sm font-medium transition ${
              mode === 'login'
                ? 'bg-[color:var(--surface-inverse)] text-white'
                : 'text-[color:var(--text-secondary)] hover:bg-white'
            }`}
            onClick={() => setMode('login')}
            type="button"
          >
            Вход
          </button>
          <button
            className={`flex-1 rounded-[14px] px-4 py-2 text-sm font-medium transition ${
              mode === 'register'
                ? 'bg-[color:var(--surface-inverse)] text-white'
                : 'text-[color:var(--text-secondary)] hover:bg-white'
            }`}
            onClick={() => setMode('register')}
            type="button"
          >
            Регистрация
          </button>
        </div>

        {mode === 'login' ? (
          <form
            className="space-y-5"
            onSubmit={loginForm.handleSubmit(async (values) => {
              try {
                await applyAuth(authService.login(values.username, values.password))
              } catch (error) {
                loginForm.setError('root', {
                  message: error instanceof Error ? error.message : 'Не удалось выполнить вход',
                })
              }
            })}
          >
            <div className="space-y-3">
              <Badge tone="teal">Авторизация</Badge>
              <h2 className="text-3xl font-semibold text-[color:var(--text-primary)]">Вход во внутреннюю систему</h2>
            </div>

            <FormField error={loginForm.formState.errors.username?.message} label="Логин">
              <Input autoComplete="username" placeholder="рук01" {...loginForm.register('username')} />
            </FormField>

            <FormField error={loginForm.formState.errors.password?.message} label="Пароль">
              <Input
                autoComplete="current-password"
                placeholder="Введите пароль"
                type="password"
                {...loginForm.register('password')}
              />
            </FormField>

            {loginForm.formState.errors.root?.message ? (
              <div className="rounded-[var(--radius-lg)] border border-[color:rgba(184,71,71,0.18)] bg-[color:var(--danger-50)] px-4 py-3 text-sm text-[color:var(--danger-500)]">
                {loginForm.formState.errors.root.message}
              </div>
            ) : null}

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <Button className="sm:min-w-48" disabled={loginForm.formState.isSubmitting} size="lg" type="submit">
                {loginForm.formState.isSubmitting ? 'Проверяем доступ...' : 'Войти'}
              </Button>
            </div>
          </form>
        ) : (
          <form
            className="grid gap-4 md:grid-cols-2"
            onSubmit={registerForm.handleSubmit(async (values) => {
              try {
                await applyAuth(authService.register(values))
              } catch (error) {
                registerForm.setError('root', {
                  message: error instanceof Error ? error.message : 'Не удалось зарегистрировать пользователя',
                })
              }
            })}
          >
            <div className="space-y-3 md:col-span-2">
              <Badge tone="teal">Новый пользователь</Badge>
              <h2 className="text-3xl font-semibold text-[color:var(--text-primary)]">Регистрация в системе</h2>
            </div>

            <FormField error={registerForm.formState.errors.name?.message} label="ФИО">
              <Input placeholder="Иван Петров" {...registerForm.register('name')} />
            </FormField>

            <FormField error={registerForm.formState.errors.username?.message} label="Логин">
              <Input placeholder="ivan01" {...registerForm.register('username')} />
            </FormField>

            <FormField error={registerForm.formState.errors.email?.message} label="Email">
              <Input placeholder="user@geoeco.local" type="email" {...registerForm.register('email')} />
            </FormField>

            <FormField error={registerForm.formState.errors.password?.message} label="Пароль">
              <Input placeholder="Минимум 6 символов" type="password" {...registerForm.register('password')} />
            </FormField>

            <FormField error={registerForm.formState.errors.role?.message} label="Роль">
              <Select {...registerForm.register('role')}>
                <option value="director">Руководитель</option>
                <option value="field">Начальник бригады</option>
                <option value="analyst">Аналитик</option>
              </Select>
            </FormField>

            <FormField error={registerForm.formState.errors.title?.message} label="Должность">
              <Input placeholder="Ведущий специалист" {...registerForm.register('title')} />
            </FormField>

            <FormField error={registerForm.formState.errors.team?.message} label="Подразделение">
              <Input placeholder="Бригада Север-2" {...registerForm.register('team')} />
            </FormField>

            <FormField error={registerForm.formState.errors.location?.message} label="Локация">
              <Input placeholder="Екатеринбург" {...registerForm.register('location')} />
            </FormField>

            {registerForm.formState.errors.root?.message ? (
              <div className="md:col-span-2 rounded-[var(--radius-lg)] border border-[color:rgba(184,71,71,0.18)] bg-[color:var(--danger-50)] px-4 py-3 text-sm text-[color:var(--danger-500)]">
                {registerForm.formState.errors.root.message}
              </div>
            ) : null}

            <div className="md:col-span-2">
              <Button className="sm:min-w-48" disabled={registerForm.formState.isSubmitting} size="lg" type="submit">
                {registerForm.formState.isSubmitting ? 'Создаем учетную запись...' : 'Зарегистрироваться'}
              </Button>
            </div>
          </form>
        )}
      </Card>

      <Card className="space-y-4 p-6" variant="subtle">
        <div className="flex items-center gap-2 text-sm font-semibold text-[color:var(--text-primary)]">
          <UserCircle2 className="h-4 w-4" />
          Тестовые учетные записи
        </div>
        <div className="space-y-3">
          {demoAccounts.map((account) => (
            <button
              key={account.username}
              className="w-full rounded-[var(--radius-lg)] border border-[color:var(--border-soft)] bg-white px-4 py-4 text-left shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5"
              onClick={() => {
                setMode('login')
                loginForm.setValue('username', account.username)
                loginForm.setValue('password', account.password)
              }}
              type="button"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-[color:var(--text-primary)]">{account.name}</p>
                  <p className="mt-1 text-xs text-[color:var(--text-muted)]">{account.title}</p>
                </div>
                <Badge tone="neutral">{account.roleLabel}</Badge>
              </div>
              <div className="mt-3 grid gap-2 text-sm text-[color:var(--text-secondary)]">
                <span>Логин: {account.username}</span>
                <span>Пароль: {account.password}</span>
              </div>
            </button>
          ))}
        </div>
      </Card>
    </div>
  )
}
