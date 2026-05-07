import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'

// Create diary table if not exists (run this in Neon SQL editor too)
export async function GET() {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const rows = await sql`
      SELECT * FROM diary_entries
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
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

    const { title, content, mood } = await req.json()
    if (!title || !content) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

    const rows = await sql`
      INSERT INTO diary_entries (user_id, title, content, mood)
      VALUES (${userId}, ${title}, ${content}, ${mood || '😊'})
      RETURNING *
    `
    return NextResponse.json(rows[0])
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}