'use client'
import { useState, useEffect, useRef } from 'react'
import { format, parseISO, isSameDay } from 'date-fns'
import { Search, Calendar as CalendarIcon, ArrowLeft } from 'lucide-react'
import styles from './ChatViewer.module.css'

export default function ChatViewer({ chatId, onBack }) {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  
  // Create a ref for the chat container to scroll
  const chatContainerRef = useRef(null)

  const fetchMessages = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ chatId })
      if (search) params.append('search', search)
      if (dateFilter) params.append('date', dateFilter)
        
      const res = await fetch(`/api/messages?${params}`)
      const data = await res.json()
      if (data.messages) {
        setMessages(data.messages)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Debounce search
    const timer = setTimeout(() => {
      fetchMessages()
    }, 500)
    return () => clearTimeout(timer)
  }, [chatId, search, dateFilter])

  // Group messages by date
  let lastDate = null
  let currentUser = messages.length > 0 ? messages[0].sender : null

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <button onClick={onBack} className={styles.backBtn}><ArrowLeft size={20} /></button>
          <h2>Visualizador de Chat</h2>
        </div>
        <div className={styles.filters}>
          <div className={styles.inputWrapper}>
            <Search size={18} className={styles.icon} />
            <input 
              type="text" 
              placeholder="Buscar mensagem..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={styles.input}
            />
          </div>
          <div className={styles.inputWrapper}>
            <CalendarIcon size={18} className={styles.icon} />
            <input 
              type="date" 
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className={styles.input}
            />
          </div>
        </div>
      </header>

      <div className={styles.chatArea} ref={chatContainerRef}>
        {loading ? (
          <div className={styles.loading}>Carregando mensagens...</div>
        ) : messages.length === 0 ? (
          <div className={styles.empty}>Nenhuma mensagem encontrada.</div>
        ) : (
          messages.map((msg, idx) => {
            const dateObj = parseISO(msg.timestamp.replace(' ', 'T'))
            const showDate = !lastDate || !isSameDay(dateObj, lastDate)
            lastDate = dateObj
            
            const isMe = false // without knowing the user, we just style differently based on sender changes or we can just pick the first sender as "me"
            // For a better look, let's treat alternating senders differently if we want, or just left align everything.
            // Actually, we can define the first sender we encounter as "User A" (right) and the rest "User B" (left).
            const isRight = currentUser === msg.sender

            return (
              <div key={msg.id} className={styles.messageRow}>
                {showDate && (
                  <div className={styles.dateSeparator}>
                    <span>{format(dateObj, 'dd/MM/yyyy')}</span>
                  </div>
                )}
                <div className={`${styles.bubbleWrapper} ${isRight ? styles.right : styles.left}`}>
                  <div className={styles.bubble}>
                    <span className={styles.sender}>{msg.sender}</span>
                    
                    {msg.media_url && (
                      <div className={styles.mediaContainer}>
                        {msg.media_type === 'image' && <img src={msg.media_url} alt="Media" className={styles.mediaImage} loading="lazy" />}
                        {msg.media_type === 'video' && <video src={msg.media_url} controls className={styles.mediaVideo} />}
                        {msg.media_type === 'audio' && <audio src={msg.media_url} controls className={styles.mediaAudio} />}
                        {msg.media_type === 'document' && (
                          <a href={msg.media_url} target="_blank" rel="noopener noreferrer" className={styles.documentLink}>
                            📄 Documento (clique para abrir)
                          </a>
                        )}
                      </div>
                    )}

                    {msg.text && <p className={styles.text}>{msg.text}</p>}
                    
                    <span className={styles.time}>{format(dateObj, 'HH:mm')}</span>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
