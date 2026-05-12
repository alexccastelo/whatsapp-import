import { NextResponse } from 'next/server'
import AdmZip from 'adm-zip'
import fs from 'fs'
import path from 'path'
import { openDb } from '../../../lib/db'

export const maxDuration = 60 // optional for vercel

export async function POST(request) {
  try {
    const formData = await request.formData()
    const file = formData.get('file')
    
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const zip = new AdmZip(buffer)
    const zipEntries = zip.getEntries()

    let textContent = ''
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
    
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true })
    }

    // First pass: find the text file and save media
    for (const entry of zipEntries) {
      if (entry.entryName.endsWith('.txt')) {
        textContent = entry.getData().toString('utf8')
      } else if (!entry.isDirectory) {
        // It's a media file, extract to public/uploads
        const targetPath = path.join(uploadsDir, entry.entryName)
        fs.writeFileSync(targetPath, entry.getData())
      }
    }

    if (!textContent) {
      return NextResponse.json({ error: 'No text file found in ZIP' }, { status: 400 })
    }

    // Parse text
    const lines = textContent.split('\n')
    const messages = []
    
    const iosRegex = /^\[(\d{1,2}\/\d{1,2}\/\d{2,4})[,\s]+(\d{1,2}:\d{1,2}(?::\d{1,2})?)\]\s+([^:]+):\s+(.*)$/
    const androidRegex = /^(\d{1,2}\/\d{1,2}\/\d{2,4})[,\s]+(\d{1,2}:\d{1,2}(?::\d{1,2})?)\s+-\s+([^:]+):\s+(.*)$/

    let lastMessage = null

    for (const line of lines) {
      const iosMatch = line.match(iosRegex)
      const androidMatch = line.match(androidRegex)
      
      const match = iosMatch || androidMatch

      if (match) {
        const [_, dateStr, timeStr, sender, text] = match
        
        const [d, m, y] = dateStr.split('/')
        const fullYear = y.length === 2 ? `20${y}` : y
        
        const timeParts = timeStr.split(':')
        let formattedTime = '00:00:00'
        if (timeParts.length === 2) {
          formattedTime = `${timeParts[0].padStart(2, '0')}:${timeParts[1].padStart(2, '0')}:00`
        } else if (timeParts.length >= 3) {
          formattedTime = `${timeParts[0].padStart(2, '0')}:${timeParts[1].padStart(2, '0')}:${timeParts[2].padStart(2, '0')}`
        }
        
        const isoDate = `${fullYear}-${m.padStart(2, '0')}-${d.padStart(2, '0')} ${formattedTime}`

        // Check for media
        let mediaUrl = null
        let mediaType = null
        let cleanText = text.trim()

        // iOS Media: <attached: filename.ext>
        const iosMediaMatch = cleanText.match(/<attached:\s+(.+?)>/)
        if (iosMediaMatch) {
          mediaUrl = `/uploads/${iosMediaMatch[1].trim()}`
          cleanText = '' // clear text if it's just an attachment indicator
        }
        
        // Android Media: filename.ext (file attached)
        const androidMediaMatch = cleanText.match(/(.+?)\s+\(file attached\)/)
        if (androidMediaMatch) {
          mediaUrl = `/uploads/${androidMediaMatch[1].trim()}`
          cleanText = ''
        }
        
        // Android Media: <Media omitted>
        if (cleanText.includes('<Media omitted>')) {
          cleanText = 'Media omitted'
        }

        if (mediaUrl) {
          const ext = mediaUrl.split('.').pop().toLowerCase()
          if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) mediaType = 'image'
          else if (['mp4', 'mov', 'avi'].includes(ext)) mediaType = 'video'
          else if (['opus', 'mp3', 'ogg', 'wav', 'm4a'].includes(ext)) mediaType = 'audio'
          else mediaType = 'document'
        }

        lastMessage = {
          timestamp: isoDate,
          sender: sender.trim(),
          text: cleanText,
          media_url: mediaUrl,
          media_type: mediaType
        }
        messages.push(lastMessage)
      } else if (lastMessage && line.trim() !== '') {
        // Multiline message
        lastMessage.text += '\n' + line
      }
    }

    // Save to DB
    const db = await openDb()
    
    // Create new chat session
    const chatName = file.name.replace('.zip', '')
    const result = await db.run('INSERT INTO chats (name) VALUES (?)', [chatName])
    const chatId = result.lastID

    // Insert messages
    // Use transactions for speed
    await db.exec('BEGIN TRANSACTION')
    for (const msg of messages) {
      await db.run(
        'INSERT INTO messages (chat_id, timestamp, sender, text, media_url, media_type) VALUES (?, ?, ?, ?, ?, ?)',
        [chatId, msg.timestamp, msg.sender, msg.text, msg.media_url, msg.media_type]
      )
    }
    await db.exec('COMMIT')

    return NextResponse.json({ success: true, chatId, messageCount: messages.length })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
