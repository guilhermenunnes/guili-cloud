import { GoogleGenAI } from '@google/genai'
import { writeFileSync } from 'node:fs'

const ai = new GoogleGenAI({
  apiKey: process.env.NETLIFY_AI_GATEWAY_KEY,
  httpOptions: { baseUrl: process.env.NETLIFY_AI_GATEWAY_URL?.replace(/\/$/, '') },
})
const res = await ai.models.generateContent({
  model: 'gemini-3.1-flash-image',
  contents:
    'Cinematic wide 16:9 photograph, dark moody product shot: a modern smartphone lying face-up on a matte graphite desk at night, its screen glowing softly, thin luminous lime-green light trails rising from the phone and curving away into the dark like radio signals, faint distant blurred screens in the background. Deep charcoal tones, single acid-lime accent color, film grain, shallow depth of field, lots of empty negative space on the left side. No text, no logos, no brand marks, no people.',
})
for (const part of res.candidates?.[0]?.content?.parts ?? []) {
  if (part.inlineData?.data) {
    writeFileSync('public/img/hero-signal.png', Buffer.from(part.inlineData.data, 'base64'))
    console.log('saved')
  }
}
