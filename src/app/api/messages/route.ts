import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import Groq from 'groq-sdk'
import { sql } from '@/lib/db'

export async function GET(req: Request) {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const characterId = searchParams.get('characterId')
    if (!characterId) return NextResponse.json({ error: 'characterId required' }, { status: 400 })

    const rows = await sql`
      SELECT * FROM messages
      WHERE character_id = ${characterId} AND user_id = ${userId}
      ORDER BY created_at ASC
      LIMIT 100
    `
    return NextResponse.json(rows)
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({ error: 'GROQ_API_KEY not set' }, { status: 500 })
    }

    const { characterId, content } = await req.json()
    if (!characterId || !content) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

    // Get character
    const chars = await sql`
      SELECT * FROM characters WHERE id = ${characterId} AND user_id = ${userId}
    `
    if (!chars.length) return NextResponse.json({ error: 'Character not found' }, { status: 404 })
    const character = chars[0]

    // Save user message
    const userMsgRows = await sql`
      INSERT INTO messages (character_id, user_id, role, content)
      VALUES (${characterId}, ${userId}, 'user', ${content})
      RETURNING *
    `
    const userMsg = userMsgRows[0]

    // Get recent history
    const history = await sql`
      SELECT role, content FROM messages
      WHERE character_id = ${characterId} AND user_id = ${userId}
      ORDER BY created_at DESC
      LIMIT 31
    `
    const chatHistory = history.reverse().slice(0, -1)

    // Strict length rule based on user message word count
    const wordCount = content.trim().split(/\s+/).length
    const lengthRule = wordCount <= 3
      ? `STRICT RULE: User sent only ${wordCount} word(s). Reply in MAX 1 very short sentence. Ultra casual like texting. No more than 10 words in your reply.`
      : wordCount <= 8
      ? `STRICT RULE: User sent ${wordCount} words. Reply in MAX 1-2 short sentences. Keep it casual and brief.`
      : wordCount <= 20
      ? `STRICT RULE: User sent ${wordCount} words. Reply in 2-3 sentences max. Conversational tone.`
      : `STRICT RULE: User sent a longer message (${wordCount} words). You can match their length but don't exceed it.`

    // Build messages array
    const groqMessages = [
      { role: 'system' as const, content: character.system_prompt + '\n\n' + lengthRule },
      ...chatHistory.map((m: { role: string; content: string }) => ({
        role: (m.role === 'assistant' ? 'assistant' : 'user') as 'assistant' | 'user',
        content: m.content,
      })),
      { role: 'user' as const, content },
    ]

    // Call Groq
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: groqMessages,
      max_tokens: 150,
      temperature: 0.92,
    })

    const aiContent = completion.choices[0]?.message?.content || 'hey, sorry say that again?'

    // Save AI response
    const aiMsgRows = await sql`
      INSERT INTO messages (character_id, user_id, role, content)
      VALUES (${characterId}, ${userId}, 'assistant', ${aiContent})
      RETURNING *
    `
    const aiMsg = aiMsgRows[0]

    // Update character stats
    await sql`
      UPDATE characters
      SET last_chatted_at = NOW(), message_count = message_count + 2
      WHERE id = ${characterId}
    `

    return NextResponse.json({ userMessage: userMsg, aiMessage: aiMsg })
  } catch (err: any) {
    console.error('POST /api/messages error:', err)
    return NextResponse.json({ error: err.message || 'Failed to send message' }, { status: 500 })
  }
}