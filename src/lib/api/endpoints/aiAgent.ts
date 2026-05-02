export interface SqlAgentAskRequest {
  query: string;
}

export interface SqlAgentAskResponse {
  output: string;
}

function getSqlAgentBaseUrl(): string {
  const explicit = import.meta.env.VITE_SQL_AGENT_URL as string | undefined;
  if (explicit && explicit.trim()) {
    return explicit.replace(/\/+$/, '');
  }
  return 'http://127.0.0.1:8000';
}

function buildAskUrl(): string {
  const base = getSqlAgentBaseUrl();
  if (base.endsWith('/ask')) return base;
  return `${base}/ask`;
}

function buildAskStreamUrl(): string {
  const explicit = import.meta.env.VITE_SQL_AGENT_STREAM_URL as string | undefined;
  if (explicit && explicit.trim()) {
    return explicit.replace(/\/+$/, '');
  }
  return buildAskUrl();
}

export const sqlAgentApi = {
  async ask(query: string): Promise<SqlAgentAskResponse> {
    const token = localStorage.getItem('auth_token');
    const askUrl = buildAskUrl();
    let response: Response;

    try {
      response = await fetch(askUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ query } satisfies SqlAgentAskRequest),
      });
    } catch {
      throw new Error(`Network/CORS error while calling SQL Agent at ${askUrl}`);
    }

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(text || `SQL Agent request failed (${response.status}) at ${askUrl}`);
    }

    const data = (await response.json()) as Partial<SqlAgentAskResponse>;
    if (!data.output || typeof data.output !== 'string') {
      throw new Error('Invalid SQL Agent response: missing output');
    }

    return { output: data.output };
  },

  async askStream(
    query: string,
    onDelta: (delta: string) => void
  ): Promise<SqlAgentAskResponse> {
    const token = localStorage.getItem('auth_token');
    const streamUrl = buildAskStreamUrl();
    let response: Response;

    try {
      response = await fetch(streamUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ query } satisfies SqlAgentAskRequest),
      });
    } catch {
      throw new Error(`Network/CORS error while calling SQL Agent at ${streamUrl}`);
    }

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(text || `SQL Agent stream failed (${response.status}) at ${streamUrl}`);
    }

    if (!response.body) {
      // Some servers/proxies may strip streaming; fallback to normal call.
      return this.ask(query);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let raw = '';
    let output = '';
    let sawSseData = false;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      raw += chunk;
      buffer += chunk;

      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        sawSseData = true;
        const payload = trimmed.slice(5).trim();
        if (!payload || payload === '[DONE]') continue;

        let delta = '';
        try {
          const parsed = JSON.parse(payload) as {
            delta?: string;
            token?: string;
            output?: string;
            text?: string;
          };
          delta =
            parsed.delta ??
            parsed.token ??
            parsed.text ??
            parsed.output ??
            '';
        } catch {
          delta = payload;
        }

        if (delta) {
          output += delta;
          onDelta(delta);
        }
      }
    }

    if (!sawSseData) {
      try {
        const parsed = JSON.parse(raw) as Partial<SqlAgentAskResponse>;
        const nonStreamOutput = typeof parsed.output === 'string' ? parsed.output : raw.trim();
        if (nonStreamOutput) {
          onDelta(nonStreamOutput);
          return { output: nonStreamOutput };
        }
      } catch {
        const fallback = raw.trim();
        if (fallback) {
          onDelta(fallback);
          return { output: fallback };
        }
      }
    }

    return { output: output.trim() };
  },
};
