module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: { message: 'Method Not Allowed' } });
  }

  const apiKey = (process.env.GROQ_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(500).json({
      error: { message: 'GROQ_API_KEY belum diatur di Environment Variables Vercel.' }
    });
  }

  const { model = 'openai/gpt-oss-120b', messages } = req.body || {};
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({
      error: { message: 'Payload messages tidak valid.' }
    });
  }

  const groqPayload = {
    model,
    messages,
    temperature: 1,
    max_completion_tokens: 2048,
    top_p: 1,
    stream: false
  };

  
  if (String(model).startsWith('openai/gpt-oss')) {
    groqPayload.reasoning_effort = 'medium';
  }

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify(groqPayload)
    });

    const rawText = await response.text();
    let data;
    try {
      data = JSON.parse(rawText);
    } catch {
      data = { error: { message: rawText || `HTTP ${response.status}` } };
    }

    return res.status(response.status).json(data);
  } catch (err) {
    return res.status(500).json({
      error: { message: err.message || 'Gagal menghubungi server Groq.' }
    });
  }
};