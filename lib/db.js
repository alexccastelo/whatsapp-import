import sqlite3 from 'sqlite3'
import { open } from 'sqlite'
import path from 'path'

let db = null

export async function openDb() {
  if (db) return db

  const dbPath = path.join(process.cwd(), 'database.sqlite')
  
  db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  })

  await db.exec(`
    CREATE TABLE IF NOT EXISTS chats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      chat_id INTEGER,
      timestamp DATETIME,
      sender TEXT,
      text TEXT,
      media_url TEXT,
      media_type TEXT,
      FOREIGN KEY (chat_id) REFERENCES chats(id)
    );
  `)

  return db
}
