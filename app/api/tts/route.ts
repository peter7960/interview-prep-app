import { NextResponse } from 'next/server';
import * as googleTTS from 'google-tts-api';

export async function POST(req: Request) {
  try {
    const { text } = await req.json();
    
    if (!text) {
      return new NextResponse("Missing text", { status: 400 });
    }

    // getAllAudioBase64 safely chunks long text (>200 chars) automatically
    const results = await googleTTS.getAllAudioBase64(text, {
      lang: 'en',
      slow: false,
      host: 'https://translate.google.com',
      splitPunct: ',.?:;',
    });

    // Return the array of raw base64 strings
    return NextResponse.json({ chunks: results.map(r => r.base64) });

  } catch (error: any) {
    console.error("TTS generation error:", error);
    return new NextResponse(error.message || error.toString(), { status: 500 });
  }
}
