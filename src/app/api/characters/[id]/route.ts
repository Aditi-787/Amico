import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const { userId } = auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await sql`
    DELETE FROM characters
    WHERE id = ${params.id} AND user_id = ${userId}
  `
  return NextResponse.json({ success: true })
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const { userId } = auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()

  // Build dynamic update — only update fields that are passed
  const allowed = [
    'name','age','avatar_url','avatar_style','cover_gradient',
    'profession','is_student','personality','description',
    'hobbies','special_ability','language_style','traits',
    'catchphrases','system_prompt','last_chatted_at','message_count'
  ]

  const updates = Object.entries(body).filter(([k]) => allowed.includes(k))
  if (updates.length === 0) return NextResponse.json({ error: 'No valid fields' }, { status: 400 })

  // Build SET clause safely using neon tagged template
  const setClauses = updates.map(([k], i) => `${k} = $${i + 1}`).join(', ')
  const values = updates.map(([, v]) => v)

  const { rows } = await (sql as any).query(
    `UPDATE characters SET ${setClauses} WHERE id = $${values.length + 1} AND user_id = $${values.length + 2} RETURNING *`,
    [...values, params.id, userId]
  )

  return NextResponse.json(rows[0])
}
