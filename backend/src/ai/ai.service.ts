import {
  BadGatewayException,
  Injectable,
  InternalServerErrorException,
  ServiceUnavailableException,
} from '@nestjs/common'
import { randomUUID } from 'node:crypto'
import { request as httpsRequest } from 'node:https'
import { ConfigService } from '@nestjs/config'

import { RequestsService } from '../requests/requests.service'

type GigaChatTokenResponse = {
  access_token?: string
  expires_at?: number
}

type GigaChatCompletionResponse = {
  model?: string
  choices?: Array<{
    message?: {
      content?: string
    }
  }>
}

type HttpResponsePayload = {
  ok: boolean
  status: number
  body: string
}

@Injectable()
export class AiService {
  private tokenCache: { value: string; expiresAt: number } | null = null

  constructor(
    private readonly configService: ConfigService,
    private readonly requestsService: RequestsService,
  ) {}

  async generateRequestSummary(requestId: string) {
    const authorizationKey = this.configService.get<string>('GIGACHAT_AUTH_KEY')
    if (!authorizationKey) {
      throw new ServiceUnavailableException('Интеграция ИИ не настроена: отсутствует ключ авторизации GigaChat')
    }

    const request = await this.requestsService.findOne(requestId)
    const accessToken = await this.getAccessToken(authorizationKey)
    const model = this.configService.get<string>('GIGACHAT_MODEL', 'GigaChat-2-Max')
    const apiBaseUrl = this.configService.get<string>(
      'GIGACHAT_BASE_URL',
      'https://gigachat.devices.sberbank.ru/api/v1',
    )

    let response: HttpResponsePayload
    try {
      response = await this.postRequest(`${apiBaseUrl}/chat/completions`, {
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      }, JSON.stringify({
          model,
          temperature: 0.3,
          max_tokens: 700,
          messages: [
            {
              role: 'system',
              content:
                'Ты помощник геоэкологической корпоративной системы. Сформируй краткую профессиональную сводку по исследованию на русском языке. Используй только предоставленные данные. Структура ответа: 1) Краткая ситуация. 2) Ключевые наблюдения и метрики. 3) Риски. 4) Рекомендации. Не добавляй вымышленные факты.',
            },
            {
              role: 'user',
              content: this.buildPrompt(request),
            },
          ],
        }))
    } catch (error) {
      throw this.mapConnectionError(error, 'Не удалось подключиться к GigaChat.')
    }

    const payload = this.parseJson(response.body) as GigaChatCompletionResponse

    if (!response.ok) {
      throw new BadGatewayException('Не удалось получить ответ от GigaChat')
    }

    const summary = payload.choices?.[0]?.message?.content?.trim()
    if (!summary) {
      throw new InternalServerErrorException('GigaChat вернул пустую сводку')
    }

    return {
      summary,
      model: payload.model ?? model,
      generatedAt: new Date().toISOString(),
    }
  }

  private buildPrompt(request: Awaited<ReturnType<RequestsService['findOne']>>) {
    const observations = request.fieldVisit?.observations
      ? Array.isArray(request.fieldVisit.observations)
        ? request.fieldVisit.observations.join('; ')
        : String(request.fieldVisit.observations)
      : 'Наблюдения отсутствуют'

    const equipment = request.fieldVisit?.equipment
      ? Array.isArray(request.fieldVisit.equipment)
        ? request.fieldVisit.equipment.join(', ')
        : String(request.fieldVisit.equipment)
      : 'Не указано'

    const metrics =
      request.fieldVisit?.metrics
        ?.map(
          (metric) =>
            `${metric.label}: ${metric.value} ${metric.unit}, порог ${metric.threshold}, изменение ${metric.delta}`,
        )
        .join('; ') || 'Метрики отсутствуют'

    const history =
      request.history
        ?.slice(-4)
        .map((event) => `${event.title}: ${event.description}`)
        .join('; ') || 'История изменений отсутствует'

    const attachmentsCount =
      (request.attachments?.length ?? 0) + (request.fieldVisit?.attachments?.length ?? 0)

    return [
      `Номер заявки: ${request.number}`,
      `Название: ${request.title}`,
      `Территория: ${request.territoryName}`,
      `Координаты: ${request.lat}, ${request.lng}`,
      `Площадь: ${request.areaKm2} км2`,
      `Тип местности: ${request.terrainType}`,
      `Цель: ${request.goal}`,
      `Задача: ${request.objective}`,
      `Приоритет: ${request.priority}`,
      `Статус заявки: ${request.status}`,
      `Срок: ${request.targetDate.toISOString()}`,
      `Индекс риска: ${request.riskIndex}%`,
      `Экологическая нагрузка: ${request.ecologicalPressure}%`,
      `Комментарий руководителя: ${request.comment}`,
      `Дополнительные указания: ${Array.isArray(request.additionalInstructions) ? request.additionalInstructions.join('; ') : 'нет'}`,
      `Полевая погода: ${request.fieldVisit?.weather ?? 'не указана'}`,
      `Прогресс выезда: ${request.fieldVisit?.progress ?? 0}%`,
      `Оборудование: ${equipment}`,
      `Полевые наблюдения: ${observations}`,
      `Полевые метрики: ${metrics}`,
      `Количество вложений: ${attachmentsCount}`,
      `Последние события: ${history}`,
    ].join('\n')
  }

  private async getAccessToken(authorizationKey: string) {
    const now = Date.now()
    if (this.tokenCache && this.tokenCache.expiresAt - 60_000 > now) {
      return this.tokenCache.value
    }

    const authUrl = this.configService.get<string>(
      'GIGACHAT_AUTH_URL',
      'https://ngw.devices.sberbank.ru:9443/api/v2/oauth',
    )
    const scope = this.configService.get<string>('GIGACHAT_SCOPE', 'GIGACHAT_API_PERS')

    let response: HttpResponsePayload
    try {
      response = await this.postRequest(authUrl, {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${authorizationKey}`,
        RqUID: randomUUID(),
      }, new URLSearchParams({
          scope,
        }).toString())
    } catch (error) {
      throw this.mapConnectionError(error, 'Не удалось подключиться к сервису авторизации GigaChat.')
    }

    const payload = this.parseJson(response.body) as GigaChatTokenResponse

    if (!response.ok || !payload.access_token || !payload.expires_at) {
      throw new BadGatewayException(
        'Не удалось получить токен GigaChat. Проверьте Authorization Key, scope и сертификаты Минцифры.',
      )
    }

    this.tokenCache = {
      value: payload.access_token,
      expiresAt: payload.expires_at * 1000,
    }

    return payload.access_token
  }

  private parseJson(rawText: string) {
    if (!rawText) {
      return {}
    }

    try {
      return JSON.parse(rawText) as unknown
    } catch {
      return {}
    }
  }

  private async postRequest(url: string, headers: Record<string, string>, body: string) {
    const allowInsecureTls = this.configService.get<string>('GIGACHAT_ALLOW_INSECURE_TLS', 'false') === 'true'

    return new Promise<HttpResponsePayload>((resolve, reject) => {
      const targetUrl = new URL(url)
      const req = httpsRequest(
        targetUrl,
        {
          method: 'POST',
          headers: {
            ...headers,
            'Content-Length': Buffer.byteLength(body).toString(),
          },
          rejectUnauthorized: !allowInsecureTls,
        },
        (res) => {
          const chunks: Buffer[] = []
          res.on('data', (chunk) => {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
          })
          res.on('end', () => {
            const responseBody = Buffer.concat(chunks).toString('utf8')
            resolve({
              ok: (res.statusCode ?? 500) >= 200 && (res.statusCode ?? 500) < 300,
              status: res.statusCode ?? 500,
              body: responseBody,
            })
          })
        },
      )

      req.on('error', reject)
      req.write(body)
      req.end()
    })
  }

  private mapConnectionError(error: unknown, fallbackMessage: string) {
    if (
      error &&
      typeof error === 'object' &&
      'code' in error &&
      (error as { code?: string }).code === 'SELF_SIGNED_CERT_IN_CHAIN'
    ) {
      throw new BadGatewayException(
        'TLS-проверка GigaChat не пройдена. Для локального запуска включите GIGACHAT_ALLOW_INSECURE_TLS=true или установите сертификаты Минцифры.',
      )
    }

    throw new BadGatewayException(`${fallbackMessage} Проверьте сеть и настройки TLS.`)
  }
}
