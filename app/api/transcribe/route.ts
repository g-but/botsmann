/**
 * Dictation for every microphone in botsmann (chatkit's Composer and
 * DictationField, `voice.transcribeUrl`).
 *
 * POST multipart/form-data { audio, locale? } → { text }
 *
 * The recording goes to ai-kit's speech chain (the same vendor the chats
 * already use for text) and is not stored or logged; neither is the
 * transcript. Without a speech key the route answers 503 and chatkit says so
 * in words, falling back to the browser's own recogniser where there is one.
 */

import { NextResponse, type NextRequest } from 'next/server';
import {
  looksLikeSilence,
  speechChain,
  speechConfigured,
  transcribe,
  whisperLanguage,
} from '@bitbaum/ai-kit';
import { enforceRateLimit } from '@/lib/rate-limit';
import { logger } from '@/lib/logger';

export const maxDuration = 60;

/** Whisper's own limit is 25 MB; a dictated take is far smaller. */
const MAX_AUDIO_BYTES = 20 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const limited = enforceRateLimit(request, 'transcribe');
  if (limited) return limited;

  if (!speechConfigured(process.env)) {
    return NextResponse.json({ error: 'Dictation is not available right now.' }, { status: 503 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Expected a recording.' }, { status: 400 });
  }

  const audio = form.get('audio');
  if (!(audio instanceof Blob) || audio.size === 0) {
    return NextResponse.json({ error: 'Expected a recording.' }, { status: 400 });
  }
  if (audio.size > MAX_AUDIO_BYTES) {
    return NextResponse.json({ error: 'The recording is too long.' }, { status: 413 });
  }

  const locale = form.get('locale');
  try {
    const result = await transcribe({
      audio,
      filename: audio instanceof File && audio.name ? audio.name : undefined,
      language: whisperLanguage(typeof locale === 'string' ? locale : undefined),
      chain: speechChain(),
      env: process.env,
      signal: request.signal,
      app: 'botsmann',
      feature: 'dictation',
    });
    const text = result.text.trim();
    return NextResponse.json({ text: looksLikeSilence(text) ? '' : text });
  } catch (error) {
    // Log the failure, never the recording or its words.
    logger.error(
      '[Transcribe API] transcription failed',
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json({ error: 'The recording could not be transcribed.' }, { status: 502 });
  }
}
