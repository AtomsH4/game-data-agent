'use client'
import { useState } from 'react'
import { queryApi } from '@/lib/api'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

export default function QueryPanel() {
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!question.trim() || loading) return
    const userMessage: Message = { role: 'user', content: question }
    setMessages(prev => [...prev, userMessage])
    setQuestion('')
    setLoading(true)

    try {
      const response = await queryApi.ask({ question })
      const aiMessage: Message = { role: 'assistant', content: response.data.answer }
      setMessages(prev => [...prev, aiMessage])
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: '抱歉，发生了错误，请稍后重试。' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="query-panel">
      <div className="messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`message ${msg.role}`}>
            <div className="avatar">{msg.role === 'user' ? '👤' : '🤖'}</div>
            <div className="content">{msg.content}</div>
          </div>
        ))}
        {loading && <div className="loading">AI 正在思考...</div>}
      </div>
      <div className="input-area">
        <input type="text" value={question} onChange={e => setQuestion(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSubmit()} placeholder="请输入您的问题，如：为什么收入下降了？" disabled={loading} />
        <button onClick={handleSubmit} disabled={loading || !question.trim()}>发送</button>
      </div>
    </div>
  )
}
