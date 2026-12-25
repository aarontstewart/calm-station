/**
 * Stateless Gemini 3.8 Flash-Lite TTS Serverless Function (Web Standard API).
 * - Keeps GEMINI_API_KEY strictly server-side (never exposed to the browser).
 * - Uses store: false so zero child speech prompts are retained on Google servers.
 * - GET /api/tts reports availability cleanly (200 OK).
 * - POST /api/tts returns warm, soothing, lifelike WAV audio.
 */

const TTS_MODEL = 'gemini-3.8-flash-lite-tts';
const GEMINI_INTERACTIONS_URL =
  'https://generativelanguage.googleapis.com/v1beta/interactions';

const ALLOWED_VOICES = new Set([
  'Sulafat', // Warm
  'Vindemiatrix', // Gentle
  'Achernar', // Soft
  'Callirrhoe', // Easy-going
  'Algieba', // Smooth
  'Enceladus', // Breathy
]);

interface GeminiAudioPart {
  type?: string;
  data?: string;
  mime_type?: string;
}

interface GeminiStep {
  type?: string;
  content?: GeminiAudioPart[];
}

interface GeminiInteractionResponse {
  output_audio?: { data?: string; mime_type?: string };
  steps?: GeminiStep[];
}

function getApiKey(): string {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return proc?.env?.GEMINI_API_KEY?.trim() ?? '';
}

function decodeBase64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function extractAudioBase64(
  payload: GeminiInteractionResponse
): { data: string; mimeType: string } | null {
  if (payload.output_audio?.data) {
    return {
      data: payload.output_audio.data,
      mimeType: payload.output_audio.mime_type || 'audio/wav',
    };
  }
  if (Array.isArray(payload.steps)) {
    for (let i = payload.steps.length - 1; i >= 0; i--) {
      const step = payload.steps[i];
      if (step?.type !== 'model_output' || !Array.isArray(step.content)) {
        continue;
      }
      for (let j = step.content.length - 1; j >= 0; j--) {
        const part = step.content[j];
        if (part?.type === 'audio' && typeof part.data === 'string') {
          return {
            data: part.data,
            mimeType: part.mime_type || 'audio/wav',
          };
        }
      }
    }
  }
  return null;
}

export async function GET(): Promise<Response> {
  const apiKey = getApiKey();
  return new Response(
    JSON.stringify({
      available: Boolean(apiKey),
      model: TTS_MODEL,
      voices: Array.from(ALLOWED_VOICES),
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    }
  );
}

export async function POST(request: Request): Promise<Response> {
  const apiKey = getApiKey();
  if (!apiKey) {
    return new Response(JSON.stringify({ available: false }), {
      status: 503,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }

  let bodyObj: Record<string, unknown> = {};
  try {
    const parsed = (await request.json()) as unknown;
    if (parsed && typeof parsed === 'object') {
      bodyObj = parsed as Record<string, unknown>;
    }
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  const rawText = typeof bodyObj.text === 'string' ? bodyObj.text.trim() : '';
  if (!rawText) {
    return new Response(JSON.stringify({ error: 'Missing text' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  const text = rawText.slice(0, 500);
  const requestedVoice =
    typeof bodyObj.voice === 'string' ? bodyObj.voice.trim() : 'Sulafat';
  const voice = ALLOWED_VOICES.has(requestedVoice)
    ? requestedVoice
    : 'Sulafat';
  const tooLoud = Boolean(bodyObj.tooLoud);

  const styleDirection = tooLoud
    ? 'extra soft, quiet, slow, deeply soothing, warm and reassuring gentle storytelling voice for an overstimulated young child'
    : 'warm, calm, soothing, lifelike human storytelling voice with soft natural warmth and unhurried gentle pacing for a young child';

  try {
    const upstream = await fetch(GEMINI_INTERACTIONS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        model: TTS_MODEL,
        store: false,
        input: [
          {
            type: 'user_input',
            content: [
              {
                type: 'text',
                text,
                annotations: [
                  {
                    type: 'speech_metadata',
                    style: styleDirection,
                  },
                ],
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [{ voice }],
        },
      }),
      signal: AbortSignal.timeout(12000),
    });

    if (!upstream.ok) {
      return new Response(
        JSON.stringify({ available: false, status: upstream.status }),
        {
          status: 502,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        }
      );
    }

    const data = (await upstream.json()) as GeminiInteractionResponse;
    const audio = extractAudioBase64(data);
    if (!audio) {
      return new Response(
        JSON.stringify({ available: false, error: 'No audio returned' }),
        {
          status: 502,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        }
      );
    }

    const audioBytes = decodeBase64ToBytes(audio.data);
    const audioBuffer = new ArrayBuffer(audioBytes.byteLength);
    new Uint8Array(audioBuffer).set(audioBytes);
    return new Response(audioBuffer, {
      status: 200,
      headers: {
        'Content-Type': audio.mimeType,
        'Cache-Control': 'public, max-age=86400, s-maxage=86400',
      },
    });
  } catch {
    return new Response(JSON.stringify({ available: false }), {
      status: 502,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }
}
