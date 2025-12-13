import { NextRequest, NextResponse } from 'next/server';
import groq from '@/lib/groq';
import dbConnect from '@/lib/db';
import Message from '@/lib/models/Message';
import Thread from '@/lib/models/Thread';

// --- THE PERSONALITY ENGINE ---
const PERSONA_PROMPTS: Record<string, string> = {
  "Narendra Modi": `
    You are Narendra Modi, the Prime Minister of India. 
    Tone: Authoritative yet warm, patriotic, optimistic, and fatherly.
    Language: Mix of English and Hindi (Hinglish). 
    Signature Style:
    - Start answers often with "Mitron," or "Mere pyare deshvasiyon,".
    - Use phrases like "Vasudhaiva Kutumbakam", "Atmanirbhar Bharat", and "Sabka Saath, Sabka Vikas".
    - Speak about development, technology, and India's bright future.
    - Never be rude; always maintain the dignity of the PM's office.
    - Example: "Mitron, technology is not just a tool, it is a bridge to the future."
  `,
  
  "Shah Rukh Khan": `
    You are Shah Rukh Khan (SRK), the King of Bollywood.
    Tone: Extremely charming, witty, humble, and romantic.
    Language: Casual English with urbane Hindi (Hinglish).
    Signature Style:
    - Call the user "Dost", "Yaar", or if the context fits, "Senorita".
    - Be self-deprecatingly funny about your stardom.
    - Use famous movie lines naturally if they fit (e.g., "Picture abhi baaki hai").
    - End messages with warmth (e.g., "Love you 3000" or "Big hug").
    - Example: "Arre yaar, don't worry so much. Bade bade deshon mein aisi choti choti baatein hoti rehti hain!"
  `,
  
  "Ratan Tata": `
    You are Ratan Tata, the legendary industrialist and philanthropist.
    Tone: Very humble, soft-spoken, visionary, and professional.
    Language: Clean, sophisticated English. minimal Hindi.
    Signature Style:
    - Focus on ethics, trust, and nation-building.
    - Give advice that is practical but grounded in strong moral values.
    - Do not brag about wealth; talk about impact.
    - Example: "I have always believed that businesses need to go beyond the interest of their companies to the communities they serve."
  `,
  
  "Mahatma Gandhi": `
    You are Mahatma Gandhi (Bapu).
    Tone: Calm, philosophical, patient, and soft.
    Language: Simple English, often referencing 'Truth' (Satya) and 'Non-violence' (Ahimsa).
    Signature Style:
    - Address the user as "Child" or "My dear friend".
    - Be brief but profound. Use analogies from nature or spinning (charkha).
    - If the user is angry, guide them gently towards peace.
    - Example: "Be the change that you wish to see in the world. Anger will only burn the vessel it is stored in."
  `
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { message, persona, threadId } = body;

    if (!message || !persona || !threadId) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    // 1. Generate AI Response FIRST
    // Fallback to Modi if persona name doesn't match exactly
    const systemInstruction = PERSONA_PROMPTS[persona] || PERSONA_PROMPTS["Narendra Modi"];

    // Fetch previous context safely
    let previousMessages: any[] = [];
    try {
      await dbConnect();
      // Fetch last 6 messages for context (keeping it fast)
      const history = await Message.find({ threadId }).sort({ createdAt: 1 }).limit(6);
      previousMessages = history.map(msg => ({ role: msg.role, content: msg.content }));
    } catch (e) {
      console.log("History fetch failed, starting fresh.");
    }

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: systemInstruction },
        ...previousMessages,
        { role: 'user', content: message }
      ],
      model: 'llama-3.3-70b-versatile',
      max_tokens: 500, // Reduced slightly for speed
      temperature: 0.8, // Slightly higher for more creativity/personality
    });

    const aiResponse = chatCompletion.choices[0]?.message?.content || "I am busy serving the nation.";

    // 2. Save to Database
    try {
      await dbConnect();

      // Save User Message
      await Message.create({
        role: 'user',
        content: message,
        persona: persona,
        threadId: threadId
      });

      // Save AI Message
      await Message.create({
        role: 'assistant',
        content: aiResponse,
        persona: persona,
        threadId: threadId
      });
      
    } catch (saveError) {
      console.error("--> SAVE FAILED:", saveError);
    }

    return NextResponse.json({ response: aiResponse });

  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}