export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const apiKey = (process.env.DEEPSEEK_API_KEY || '').replace(/\\n/g, '').trim()
  const endpoint = (process.env.DEEPSEEK_ENDPOINT || '').replace(/\\n/g, '').trim()
  if (!apiKey || !endpoint) {
    return res.status(500).json({ error: 'API not configured' })
  }

  const { message, context, stream } = req.body
  if (!message) {
    return res.status(400).json({ error: 'Message required' })
  }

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

  try {
    const response = await fetch(endpoint, {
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

    if (!response.ok) {
      const data = await response.json().catch(() => ({}))
      return res.status(response.status).json({
        error: data.error?.message || 'API error',
      })
    }

    if (stream) {
      res.setHeader('Content-Type', 'text/event-stream')
      res.setHeader('Cache-Control', 'no-cache')
      res.setHeader('Connection', 'keep-alive')

      const reader = response.body.getReader()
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
      const data = await response.json()
      return res.status(200).json({
        reply: data.choices[0].message.content,
      })
    }
  } catch (err) {
    return res.status(500).json({ error: 'Failed to get AI response' })
  }
}
