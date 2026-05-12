import { NextResponse } from 'next/server'
import { openDb } from '../../../lib/db'

export async function GET() {
  try {
    const db = await openDb()
    const chats = await db.all('SELECT * FROM chats ORDER BY created_at DESC')
    return NextResponse.json({ chats })
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
