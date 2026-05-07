import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import Groq from 'groq-sdk'
import { generateAvatarUrl, generateSystemPrompt, getRandomGradient, getRandomAvatarStyle } from '@/lib/character-utils'
import { CharacterAbility } from '@/types'

const ABILITIES: CharacterAbility[] = [
  'life_coach', 'good_listener', 'advice_giver', 'chill_friend',
  'motivator', 'storyteller', 'empath', 'philosopher',
  'hype_person', 'problem_solver', 'comedian', 'romantic',
]

export async function POST(req: Request) {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({ error: 'GROQ_API_KEY is not set in .env.local' }, { status: 500 })
    }

    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })
    const { prompt, language_style = 'casual' } = await req.json()

    const systemInstruction = `You are a character generator for an AI friend app. Generate a detailed, realistic, unique character. Return ONLY valid JSON — no markdown, no backticks, no explanation.

Return exactly this JSON:
{
  "name": "string (realistic Indian or international name)",
  "age": number between 19 and 32,
  "profession": "string (specific job title)",
  "is_student": boolean,
  "personality": "2-3 sentences, very specific and vivid",
  "description": "3-4 sentences about their real background and story",
  "hobbies": ["hobby1","hobby2","hobby3","hobby4"],
  "traits": ["trait1","trait2","trait3","trait4","trait5"],
  "catchphrases": ["natural phrase they say","another phrase","third phrase"],
  "special_ability": "exactly one of: life_coach, good_listener, advice_giver, chill_friend, motivator, storyteller, empath, philosopher, hype_person, problem_solver, comedian, romantic"
}`

    const userPrompt = prompt?.trim() || 'Create a fun, interesting, unique AI friend. Be very specific and creative!'

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: userPrompt },
      ],
      temperature: 1.1,
      max_tokens: 1000,
    })

    const text = completion.choices[0]?.message?.content || ''

    let charData
    try {
      const clean = text.replace(/```json|```/g, '').trim()
      charData = JSON.parse(clean)
    } catch {
      return NextResponse.json({ error: 'Failed to parse character. Try again.' }, { status: 500 })
    }

    if (!ABILITIES.includes(charData.special_ability)) charData.special_ability = ABILITIES[Math.floor(Math.random() * ABILITIES.length)]
    if (!Array.isArray(charData.hobbies)) charData.hobbies = ['Reading', 'Music', 'Travel', 'Food']
    if (!Array.isArray(charData.traits)) charData.traits = ['Friendly', 'Funny', 'Smart', 'Caring', 'Creative']
    if (!Array.isArray(charData.catchphrases)) charData.catchphrases = ['Hey!', "That's interesting!", 'Tell me more!']
    if (typeof charData.age !== 'number') charData.age = 22
    if (typeof charData.is_student !== 'boolean') charData.is_student = false
    if (!charData.name) charData.name = 'Alex'
    if (!charData.profession) charData.profession = 'Freelancer'

    const avatarStyle = getRandomAvatarStyle()
    const avatarUrl = generateAvatarUrl(avatarStyle, charData.name + Date.now())
    const coverGradient = getRandomGradient()
    const systemPromptText = generateSystemPrompt({ ...charData, language_style })

    return NextResponse.json({
      ...charData,
      avatar_url: avatarUrl,
      avatar_style: avatarStyle,
      cover_gradient: coverGradient,
      language_style,
      system_prompt: systemPromptText,
    })
  } catch (err: any) {
    console.error('generate-character error:', err)
    return NextResponse.json({ error: err.message || 'Failed to generate character' }, { status: 500 })
  }
}