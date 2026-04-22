import { NextResponse } from 'next/server';

// The pre-configured Voice ID for Brian (Supports Multilingual / Hindi Accents on Free Tier)
const VOICE_ID = "nPczCjzI2devNBz1zQrb";

export async function POST(req: Request) {
  try {
    const { text } = await req.json();
    
    if (!text) {
      return new NextResponse("Missing text", { status: 400 });
    }

    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      console.error("Missing ELEVENLABS_API_KEY environment variable");
      return new NextResponse("Server Configuration Error", { status: 500 });
    }

    // Call the ElevenLabs API natively
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
      method: "POST",
      headers: {
        "Accept": "audio/mpeg",
        "Content-Type": "application/json",
        "xi-api-key": apiKey,
      },
      body: JSON.stringify({
        text: text,
        model_id: "eleven_multilingual_v2", // Switched to Multilingual v2 to enable Brian's Indian/Hindi accent capabilities!
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.5,
        }
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("ElevenLabs Error:", errText);
      return new NextResponse(errText, { status: response.status });
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Return the raw MP3 byte stream directly to the browser
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": buffer.length.toString(),
      },
    });

  } catch (error: any) {
    console.error("ElevenLabs proxy error:", error);
    return new NextResponse(error.message || error.toString(), { status: 500 });
  }
}
