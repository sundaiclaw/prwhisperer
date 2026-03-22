const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

// AI Analysis - Predict reviewer comments
async function predictReviewerComments(diff, prDescription) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const baseUrl = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1';
  const model = process.env.OPENROUTER_MODEL || 'openrouter/free';

  const prompt = `You are a senior code reviewer with 15 years of experience. A developer is about to submit a PR. Based on their diff and PR description, predict EXACTLY what comments you would leave as a reviewer.

Return a JSON object with this structure:
{
  "overall_verdict": "LGTM" | "Needs Changes" | "Request Changes",
  "summary": "2-3 sentence overall assessment",
  "comments": [
    {
      "file": "filename.ext or 'general'",
      "line": "line number or null",
      "severity": "blocking" | "nitpick" | "suggestion" | "question",
      "comment": "exact comment you would leave",
      "reasoning": "why you're leaving this comment"
    }
  ],
  "likely_questions": ["question 1", "question 2"],
  "praise": ["something done well"],
  "improvements": ["specific actionable improvements"]
}

DIFF:
${diff.substring(0, 4000)}

PR DESCRIPTION:
${prDescription || '(none provided)'}

Return ONLY valid JSON, no markdown formatting or explanation.`;

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://prwhisperer.dev',
        'X-Title': 'PR Whisperer'
      },
      body: JSON.stringify({
        model: model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 800,
        temperature: 0.4
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('OpenRouter error:', response.status, errText);
      return { error: 'AI analysis failed', details: errText };
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || '{}';
    
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return { error: 'Could not parse AI response' };
  } catch (err) {
    console.error('AI analysis failed:', err.message);
    return { error: err.message };
  }
}

// Routes
app.post('/api/analyze', async (req, res) => {
  try {
    const { diff, prDescription } = req.body;
    if (!diff || diff.trim().length === 0) {
      return res.status(400).json({ error: 'Diff content required' });
    }

    const result = await predictReviewerComments(diff.trim(), prDescription || '');
    res.json(result);
  } catch (err) {
    console.error('Error:', err);
    res.status(500).json({ error: 'Analysis failed' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`PR Whisperer running on http://0.0.0.0:${PORT}`);
});
