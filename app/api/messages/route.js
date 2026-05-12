import { NextResponse } from 'next/server'
import { openDb } from '../../../lib/db'

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const chatId = searchParams.get('chatId')
  const search = searchParams.get('search')
  const date = searchParams.get('date')

  if (!chatId) {
    return NextResponse.json({ error: 'chatId is required' }, { status: 400 })
  }

  try {
    const db = await openDb()
    let query = 'SELECT * FROM messages WHERE chat_id = ?'
    const params = [chatId]

    if (search) {
      query += ' AND text LIKE ?'
      params.push(`%${search}%`)
    }

    if (date) {
      // date format expected: YYYY-MM-DD
      query += ' AND date(timestamp) = ?'
      params.push(date)
    }

    query += ' ORDER BY id ASC'

    const messages = await db.all(query, params)
    return NextResponse.json({ messages })
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
