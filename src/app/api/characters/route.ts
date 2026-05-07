import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export async function GET() {
  const { userId } = auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const rows = await sql`
    SELECT * FROM characters
    WHERE user_id = ${userId}
    ORDER BY last_chatted_at DESC NULLS LAST, created_at DESC
  `
  return NextResponse.json(rows)
}

export async function POST(req: Request) {
  const { userId } = auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const {
    name, age, avatar_url, avatar_style, cover_gradient,
    profession, is_student, personality, description,
    hobbies, special_ability, language_style, traits,
    catchphrases, system_prompt
  } = body

  const rows = await sql`
    INSERT INTO characters (
      user_id, name, age, avatar_url, avatar_style, cover_gradient,
      profession, is_student, personality, description,
      hobbies, special_ability, language_style, traits,
      catchphrases, system_prompt
    ) VALUES (
      ${userId}, ${name}, ${age}, ${avatar_url}, ${avatar_style}, ${cover_gradient},
      ${profession}, ${is_student}, ${personality}, ${description},
      ${hobbies}, ${special_ability}, ${language_style}, ${traits},
      ${catchphrases}, ${system_prompt}
    )
    RETURNING *
  `
  return NextResponse.json(rows[0])
}
