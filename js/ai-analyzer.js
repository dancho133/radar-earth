/**
 * radar. — Antigravity Intelligence Module
 * Connects directly to local OmniRoute gateway running Gemini 3.8 Flash Tiered.
 */

const OMNIROUTE_URL = 'http://127.0.0.1:20128/v1/chat/completions';
const OMNIROUTE_KEY = 'sk-081e8fb623deeff5-c5d1aa-9a58217f';
const MODEL = 'antigravity/gemini-3.8-flash-tiered';

export async function runAntigravityAnalysis(item) {
  const prompt = `Ты аналитический офицер разведки Radar OS.
Проведи экспресс-анализ досье для казахстанского исследователя и разработчика:
Заголовок: ${item.title}
Категория: ${item.category}
Локация: ${item.location}
Краткая выжимка: ${item.summary}
Источник: ${item.source}

Сформируй 3 четких структурированных буллита:
1. 🎯 В ЧЕМ СУТЬ И ВЫГОДА: конкретная польза, деньги/грант/акселерация.
2. ⏳ СРОКИ И ДЕЙСТВИЕ: дедлайн, что подготовить в первую очередь.
3. 💡 ОЦЕНКА РЕЛЕВАНТНОСТИ: высокая/средняя и почему.
Пиши лаконично, фактологично, без приветствий и лишней воды.`;

  try {
    const response = await fetch(OMNIROUTE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OMNIROUTE_KEY}`
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: 'Ты оперативный AI-аналитик Radar. Отвечай кратко, емко, структурированно.' },
          { role: 'user', content: prompt }
        ],
        max_tokens: 350,
        temperature: 0.2
      })
    });

    if (!response.ok) {
      return `⚠️ Шлюз OmniRoute вернул ошибку HTTP ${response.status}. Проверь локальный сервис Antigravity.`;
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || 'Нет данных ответа.';
  } catch (err) {
    return `⚠️ Ошибка подключения к Antigravity (127.0.0.1:20128): ${err.message}. Убедись, что OmniRoute запущен на компьютере.`;
  }
}
