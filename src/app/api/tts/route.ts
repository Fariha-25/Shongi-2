import { NextResponse } from "next/server";

interface TtsRequestBody {
  text?: string;
  lang?: string;
}

function cleanTextForSpeech(raw: string): string {
  return raw
    .replace(/[*_`#~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function splitIntoChunks(text: string, maxLen = 175): string[] {
  if (text.length <= maxLen) return [text];

  // Split first on Bangla dari (।) and standard sentence punctuation
  const sentences = text
    .split(/(?<=[।.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    if (sentence.length > maxLen) {
      if (current) {
        chunks.push(current);
        current = "";
      }
      const words = sentence.split(/\s+/);
      let part = "";
      for (const word of words) {
        const next = part ? `${part} ${word}` : word;
        if (next.length > maxLen) {
          if (part) chunks.push(part);
          part = word.slice(0, maxLen);
        } else {
          part = next;
        }
      }
      if (part) chunks.push(part);
      continue;
    }

    const candidate = current ? `${current} ${sentence}` : sentence;
    if (candidate.length > maxLen) {
      if (current) chunks.push(current);
      current = sentence;
    } else {
      current = candidate;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

export async function POST(request: Request) {
  let body: TtsRequestBody;
  try {
    body = (await request.json()) as TtsRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const cleaned = cleanTextForSpeech(String(body.text ?? ""));
  if (!cleaned) {
    return NextResponse.json({ error: "Text is required" }, { status: 400 });
  }

  // Detect Bangla characters automatically if present; default to bn
  const hasBangla = /[\u0980-\u09ff]/u.test(cleaned);
  const requested = String(body.lang ?? "").toLowerCase();
  const tl = hasBangla || requested.startsWith("bn") ? "bn" : "en";

  const chunks = splitIntoChunks(cleaned, 175).slice(0, 12);

  try {
    const buffers: Uint8Array[] = [];
    for (const chunk of chunks) {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${tl}&q=${encodeURIComponent(
        chunk
      )}`;
      const res = await fetch(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
          Referer: "https://translate.google.com/",
        },
        signal: AbortSignal.timeout(10000),
      });

      if (!res.ok) {
        return NextResponse.json(
          { error: `TTS provider returned ${res.status}` },
          { status: 502 }
        );
      }

      const arr = new Uint8Array(await res.arrayBuffer());
      if (arr.byteLength > 0) {
        buffers.push(arr);
      }
    }

    const totalLength = buffers.reduce((sum, b) => sum + b.byteLength, 0);
    if (totalLength === 0) {
      return NextResponse.json(
        { error: "Empty audio response" },
        { status: 502 }
      );
    }

    const combined = new Uint8Array(totalLength);
    let offset = 0;
    for (const b of buffers) {
      combined.set(b, offset);
      offset += b.byteLength;
    }

    return new Response(combined, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Could not synthesize audio",
      },
      { status: 502 }
    );
  }
}
