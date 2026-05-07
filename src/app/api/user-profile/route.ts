import { auth, currentUser } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export async function GET() {
  const { userId } = auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let rows = await sql`
    SELECT * FROM user_profiles WHERE clerk_id = ${userId}
  `

  if (!rows.length) {
    // Auto-create profile from Clerk user data
    const clerkUser = await currentUser()
    const name = clerkUser?.fullName || clerkUser?.firstName || 'Amico User'
    const username = clerkUser?.username || `user_${userId.slice(-6)}`
    const avatar_url = clerkUser?.imageUrl || null

    rows = await sql`
      INSERT INTO user_profiles (clerk_id, name, username, avatar_url)
      VALUES (${userId}, ${name}, ${username}, ${avatar_url})
      ON CONFLICT (clerk_id) DO UPDATE SET name = EXCLUDED.name
      RETURNING *
    `
  }

  return NextResponse.json(rows[0])
}

export async function PATCH(req: Request) {
  const { userId } = auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { name, bio, avatar_url } = await req.json()

  const rows = await sql`
    UPDATE user_profiles
    SET
      name = COALESCE(${name ?? null}, name),
      bio = COALESCE(${bio ?? null}, bio),
      avatar_url = COALESCE(${avatar_url ?? null}, avatar_url)
    WHERE clerk_id = ${userId}
    RETURNING *
  `
  return NextResponse.json(rows[0])
}
