'use client'
import { useState } from 'react'
import styles from './page.module.css'
import Uploader from '../components/Uploader'
import ChatViewer from '../components/ChatViewer'

export default function Home() {
  const [activeChatId, setActiveChatId] = useState(null)

  return (
    <main className={styles.main}>
      {!activeChatId ? (
        <div className={styles.center}>
          <Uploader onUploadComplete={(id) => setActiveChatId(id)} />
        </div>
      ) : (
        <ChatViewer chatId={activeChatId} onBack={() => setActiveChatId(null)} />
      )}
    </main>
  )
}
