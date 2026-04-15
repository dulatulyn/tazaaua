import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      react(),
      {
        name: 'api-chat',
        configureServer(server) {
          server.middlewares.use('/api/chat', async (req, res) => {
            if (req.method !== 'POST') {
              res.statusCode = 405
              res.end(JSON.stringify({ error: 'Method not allowed' }))
              return
            }

            const endpoint = (env.DEEPSEEK_ENDPOINT || '').replace(/\\n/g, '').trim()
            const apiKey = (env.DEEPSEEK_API_KEY || '').replace(/\\n/g, '').trim()

            if (!endpoint || !apiKey) {
              res.statusCode = 500
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: 'Set DEEPSEEK_ENDPOINT and DEEPSEEK_API_KEY in .env.local' }))
              return
            }

            let body = ''
            req.on('data', (chunk) => { body += chunk })
            req.on('end', async () => {
              try {
                const { message, context, stream } = JSON.parse(body)

                const systemPrompt = `Сен — TazaAua платформасының AI-кеңесшісісің. Алматы қаласындағы ауа сапасы, денсаулық ұсыныстары және экология бойынша сұрақтарға жауап бересің.

Ережелер:
- Қазақ тілінде жауап бер (егер қазақша сұрақ қойылса)
- Орысша сұрақтарға орысша жауап бер
- Қысқа, нақты жауап бер (3-5 сөйлем)
- Кәсіби терминологияны қолдан: AQI, PM2.5, PM10, NO₂, SO₂
- Денсаулыққа қатысты ұсыныстар бер
- Егер контекст берілсе (AQI деректері), соны ескер

Алматы туралы білімің:
- Алматы тау бөктерінде орналасқан, температуралық инверсия салдарынан ластаушы заттар жерге жақын қабатта жиналады
- Негізгі ластану көздері: автокөлік (70%), ТЭЦ, өнеркәсіп, жеке сектор көмір жағу
- Қыста ластану деңгейі ДДС нормасынан 2-8 есе асады
- Оңтүстік (тау жақ) таза, солтүстік (өнеркәсіп аймақ) ластанған

${context ? 'Қазіргі деректер: ' + context : ''}`

                const apiRes = await fetch(endpoint, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'api-key': apiKey,
                  },
                  body: JSON.stringify({
                    messages: [
                      { role: 'system', content: systemPrompt },
                      { role: 'user', content: message },
                    ],
                    max_tokens: 400,
                    temperature: 0.7,
                    stream: !!stream,
                  }),
                })

                if (!apiRes.ok) {
                  const err = await apiRes.json().catch(() => ({}))
                  res.statusCode = apiRes.status
                  res.setHeader('Content-Type', 'application/json')
                  res.end(JSON.stringify({ error: err.error?.message || 'API error' }))
                  return
                }

                if (stream) {
                  res.setHeader('Content-Type', 'text/event-stream')
                  res.setHeader('Cache-Control', 'no-cache')
                  res.setHeader('Connection', 'keep-alive')

                  const reader = apiRes.body.getReader()
                  const decoder = new TextDecoder()
                  try {
                    while (true) {
                      const { done, value } = await reader.read()
                      if (done) break
                      res.write(decoder.decode(value, { stream: true }))
                    }
                  } finally {
                    res.end()
                  }
                } else {
                  const data = await apiRes.json()
                  res.setHeader('Content-Type', 'application/json')
                  res.end(JSON.stringify({ reply: data.choices[0].message.content }))
                }
              } catch (err) {
                res.statusCode = 500
                res.setHeader('Content-Type', 'application/json')
                res.end(JSON.stringify({ error: 'Failed: ' + err.message }))
              }
            })
          })
        },
      },
    ],
  }
})
