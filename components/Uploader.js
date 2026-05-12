'use client'
import { useState, useRef } from 'react'
import { UploadCloud, CheckCircle2, Loader2 } from 'lucide-react'
import styles from './Uploader.module.css'

export default function Uploader({ onUploadComplete }) {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = async (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) await uploadFile(file)
  }

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (file) await uploadFile(file)
  }

  const uploadFile = async (file) => {
    if (!file.name.endsWith('.zip')) {
      setError('Por favor, selecione um arquivo .ZIP exportado do WhatsApp.')
      return
    }

    setIsUploading(true)
    setError('')

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Erro no upload')
      }

      onUploadComplete(data.chatId)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Importar Conversa</h2>
      <p className={styles.subtitle}>Faça upload do arquivo .ZIP gerado pelo WhatsApp</p>

      <div
        className={`${styles.dropzone} ${isDragging ? styles.dragging : ''} ${isUploading ? styles.uploading : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isUploading && fileInputRef.current.click()}
      >
        <input
          type="file"
          accept=".zip"
          ref={fileInputRef}
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
        
        {isUploading ? (
          <div className={styles.status}>
            <Loader2 className={styles.spinner} size={48} />
            <p>Processando mensagens e extraindo mídias...</p>
          </div>
        ) : (
          <div className={styles.status}>
            <UploadCloud size={48} className={styles.icon} />
            <p><strong>Clique</strong> ou arraste o .ZIP aqui</p>
          </div>
        )}
      </div>

      {error && <div className={styles.error}>{error}</div>}
    </div>
  )
}
