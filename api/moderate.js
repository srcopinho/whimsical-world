// api/moderate.js — Vercel Serverless Function
// A chave da Anthropic fica APENAS no servidor, nunca exposta ao browser.

export default async function handler(req, res) {
  // Só aceita POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { text, location } = req.body;

  if (!text || !location) {
    return res.status(400).json({ error: 'Missing text or location' });
  }

  const prompt = `You are a content moderator for a global positivity platform called "Good World".

A user submitted this contribution from "${location}":
"${text}"

Evaluate if this content:
1. Is positive, uplifting, or shares something beautiful about a place or culture
2. Contains NO offensive, hateful, discriminatory, or inappropriate content
3. Does NOT contain nationalist propaganda or content that demeans other peoples or places

Consider if this would be respectful and positive across these 10 major world languages and cultures:
English, Mandarin Chinese, Hindi, Spanish, French, Arabic, Bengali, Portuguese, Russian, Urdu.

Respond ONLY with valid JSON (no markdown, no backticks):
{"approved": true or false, "reason": "brief reason in the same language as the submitted text", "highlight": "one beautiful short phrase from the text if approved, else empty string"}`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,  // ← seguro, só existe no servidor
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 300,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('Anthropic error:', err);
      return res.status(502).json({ error: 'Moderation service error' });
    }

    const data = await response.json();
    const raw = data.content?.find(b => b.type === 'text')?.text || '{}';
    const parsed = JSON.parse(raw);

    return res.status(200).json(parsed);
  } catch (err) {
    console.error('Handler error:', err);
    return res.status(500).json({ approved: false, reason: 'Internal moderation error.', highlight: '' });
  }
}
