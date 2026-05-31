interface AnalyzeInput {
  problemText?: string;
  subjectName?: string;
  chapter?: string;
  apiKey: string;
  model: 'claude' | 'openai' | 'deepseek';
}

interface AnalyzeResult {
  approach: string;
  mistake: string;
  knowledge: string;
}

const TIMEOUT_MS = 60000;

async function fetchWithTimeout(url: string, options: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function analyzeProblem(input: AnalyzeInput): Promise<AnalyzeResult> {
  const { problemText, subjectName, chapter, apiKey, model } = input;

  const prompt = `你是一位专业的学科辅导老师。请分析以下错题：

学科：${subjectName ?? '未知'}
章节：${chapter ?? '未知'}
题目内容：
${problemText ?? '(题目为图片，请根据图片内容分析)'}

请从以下三个方面给出分析（用中文回答）：
1. 解题思路：这道题的正确解题方法是什么？
2. 错因分析：常见错误原因是什么？为什么会做错？
3. 知识点：这道题涉及哪些核心知识点？

请使用以下格式回复，便于程序解析：
[解题思路]
(内容)
[错因分析]
(内容)
[知识点]
(内容)`;

  if (model === 'claude') {
    return callClaude(prompt, apiKey);
  } else if (model === 'deepseek') {
    return callDeepSeek(prompt, apiKey);
  } else {
    return callOpenAI(prompt, apiKey);
  }
}

async function callClaude(prompt: string, apiKey: string): Promise<AnalyzeResult> {
  const res = await fetchWithTimeout('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5',
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Claude API 错误 (${res.status}): ${err.slice(0, 200)}`);
  }

  const data = await res.json();
  const text: string = data.content?.[0]?.text ?? '';
  return parseResult(text);
}

async function callOpenAI(prompt: string, apiKey: string): Promise<AnalyzeResult> {
  const res = await fetchWithTimeout('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI API 错误 (${res.status}): ${err.slice(0, 200)}`);
  }

  const data = await res.json();
  const text: string = data.choices?.[0]?.message?.content ?? '';
  return parseResult(text);
}

async function callDeepSeek(prompt: string, apiKey: string): Promise<AnalyzeResult> {
  const res = await fetchWithTimeout('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`DeepSeek API 错误 (${res.status}): ${err.slice(0, 200)}`);
  }

  const data = await res.json();
  const text: string = data.choices?.[0]?.message?.content ?? '';
  return parseResult(text);
}

// ── 追问（多轮对话）──────────────────────────────────────────

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatInput {
  messages: ChatMessage[];
  apiKey: string;
  model: 'claude' | 'openai' | 'deepseek';
}

export async function chatFollowUp(input: ChatInput): Promise<string> {
  const { messages, apiKey, model } = input;
  const msgArr = messages.map((m) => ({ role: m.role, content: m.content }));

  if (model === 'claude') {
    const res = await fetchWithTimeout('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5',
        max_tokens: 2048,
        messages: msgArr,
      }),
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Claude API 错误 (${res.status}): ${err.slice(0, 200)}`);
    }
    const data = await res.json();
    return data.content?.[0]?.text ?? '';
  }

  if (model === 'deepseek') {
    const res = await fetchWithTimeout('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        max_tokens: 2048,
        messages: msgArr,
      }),
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(`DeepSeek API 错误 (${res.status}): ${err.slice(0, 200)}`);
    }
    const data = await res.json();
    return data.choices?.[0]?.message?.content ?? '';
  }

  // OpenAI
  const res = await fetchWithTimeout('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      max_tokens: 2048,
      messages: msgArr,
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI API 错误 (${res.status}): ${err.slice(0, 200)}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? '';
}

function parseResult(text: string): AnalyzeResult {
  const approach = extractSection(text, '解题思路');
  const mistake = extractSection(text, '错因分析');
  const knowledge = extractSection(text, '知识点');

  return {
    approach: approach || '未能解析',
    mistake: mistake || '未能解析',
    knowledge: knowledge || '未能解析',
  };
}

function extractSection(text: string, label: string): string {
  const regex = new RegExp(`\\[${label}\\]\\s*\\n?([\\s\\S]*?)(?=\\[|$)`, 'i');
  const match = text.match(regex);
  return match?.[1]?.trim() ?? '';
}
