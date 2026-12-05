import { useState, useRef, useEffect } from 'react'
import { API_BASE } from '../../config'
import Icon from '../Icon/Icon'

const QUICK_CHIPS = [
  'Tìm cây để bàn ít nắng',
  'Cách chăm Monstera',
  'Kiểm tra đơn hàng',
  'Gợi ý chậu gốm hợp cây',
]

const createWelcomeMessage = () => ({
  id: 1,
  text: 'Xin chào! Mình là trợ lý Aether AI. Bạn đang tìm cây cho không gian nào hay cần xem hướng dẫn chăm sóc cây?',
  sender: 'bot',
  time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
})

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([createWelcomeMessage()])
  const [inputValue, setInputValue] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    if (isOpen) scrollToBottom()
  }, [messages, isOpen])

  useEffect(() => {
    const handleOpen = () => setIsOpen(true)
    window.addEventListener('open-chatbot', handleOpen)
    return () => window.removeEventListener('open-chatbot', handleOpen)
  }, [])

  const sendMessage = async (textToSend) => {
    const userText = (textToSend || '').trim()
    if (!userText || isTyping) return

    const newUserMessage = {
      id: Date.now(),
      text: userText,
      sender: 'user',
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    }

    const updatedMessages = [...messages, newUserMessage]
    setMessages(updatedMessages)
    setInputValue('')
    setIsTyping(true)

    try {
      const history = messages.slice(1).map((msg) => ({
        role: msg.sender === 'bot' ? 'model' : 'user',
        parts: [{ text: msg.text }],
      }))

      const res = await fetch(`${API_BASE}/chatbot/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText, history }),
      })

      const data = await res.json()

      const botResponse = {
        id: Date.now() + 1,
        text:
          data.text ||
          `Lỗi: ${data.error || 'Trục trặc hệ thống'} (${data.detail || 'Không có chi tiết'})`,
        sender: 'bot',
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      }
      setMessages((prev) => [...prev, botResponse])
    } catch (error) {
      console.error('Chat error:', error)
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: 'Xin lỗi, kết nối tạm thời gián đoạn. Bạn vui lòng thử lại sau ít phút nhé.',
          sender: 'bot',
          time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        },
      ])
    } finally {
      setIsTyping(false)
    }
  }

  const handleSend = (e) => {
    e.preventDefault()
    sendMessage(inputValue)
  }

  const handleRefresh = () => {
    setMessages([createWelcomeMessage()])
  }

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
      {isOpen && (
        <section
          aria-label="Trợ Lý Cây Xanh Aether AI"
          className="w-[380px] max-w-[calc(100vw-2rem)] h-[600px] max-h-[calc(100vh-7rem)] bg-surface border border-outline-variant rounded-xl shadow-2xl overflow-hidden flex flex-col"
        >
          {/* 1. Chatbot Header */}
          <header className="bg-primary text-on-primary px-4 py-3.5 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                <Icon name="eco" className="text-[22px]" />
                <span
                  aria-label="Đang trực tuyến"
                  className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-sage-leaf border-2 border-primary"
                />
              </div>
              <div className="flex flex-col min-w-0">
                <h2 className="font-title text-title-md text-on-primary truncate">
                  Trợ Lý Cây Xanh Aether AI
                </h2>
                <p className="font-label text-label-md text-primary-container truncate">
                  Tư vấn chọn cây, chăm sóc &amp; đơn hàng 24/7
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                aria-label="Thu gọn"
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-secondary inline-flex items-center justify-center transition-colors"
              >
                <Icon name="remove" className="text-[18px]" />
              </button>
              <button
                type="button"
                aria-label="Làm mới hội thoại"
                onClick={handleRefresh}
                className="w-8 h-8 rounded-full hover:bg-secondary inline-flex items-center justify-center transition-colors"
              >
                <Icon name="refresh" className="text-[18px]" />
              </button>
              <button
                type="button"
                aria-label="Đóng chat"
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-secondary inline-flex items-center justify-center transition-colors"
              >
                <Icon name="close" className="text-[18px]" />
              </button>
            </div>
          </header>

          {/* 2. Quick Suggestion Chips */}
          <div className="bg-surface-container-low border-b border-outline-variant px-3 py-2.5 flex items-center gap-2 overflow-x-auto shrink-0">
            {QUICK_CHIPS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="shrink-0 px-3 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface hover:border-primary hover:bg-secondary-container transition-colors font-label text-label-md"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* 3. Conversation Thread */}
          <div className="flex-1 p-3.5 flex flex-col gap-3 bg-surface overflow-y-auto">
            {messages.map((msg) =>
              msg.sender === 'user' ? (
                <div key={msg.id} className="flex justify-end">
                  <div className="bg-primary text-on-primary rounded-xl rounded-tr-sm px-3.5 py-2.5 max-w-[85%]">
                    <p className="font-body text-body-md whitespace-pre-line">{msg.text}</p>
                    <span className="block text-[10px] text-primary-container/80 mt-1 text-right">
                      {msg.time}
                    </span>
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="flex items-start gap-2">
                  <div className="bg-surface-container-lowest border border-outline-variant rounded-xl rounded-tl-sm px-3.5 py-2.5 max-w-[88%]">
                    <p className="font-body text-body-md text-on-surface whitespace-pre-line">
                      {msg.text}
                    </p>
                    <span className="block text-[10px] text-outline mt-1">{msg.time}</span>
                  </div>
                </div>
              )
            )}

            {isTyping && (
              <div className="flex items-start gap-2">
                <div className="bg-surface-container-lowest border border-outline-variant rounded-xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-secondary animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-secondary animate-bounce [animation-delay:150ms]" />
                  <span className="w-2 h-2 rounded-full bg-secondary animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* 4. Chat Input Bar */}
          <form
            onSubmit={handleSend}
            className="bg-surface-container-lowest border-t border-outline-variant px-3 py-2.5 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              aria-label="Nhập câu hỏi về cây cảnh hoặc mã SKU"
              placeholder="Nhập câu hỏi về cây cảnh..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="flex-1 bg-surface-container-low border border-outline-variant rounded-full px-3.5 py-2 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-0"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isTyping}
              aria-label="Gửi tin nhắn"
              className="w-9 h-9 rounded-full bg-tertiary text-on-tertiary hover:bg-primary disabled:opacity-40 transition-colors inline-flex items-center justify-center shrink-0"
            >
              <Icon name="send" className="text-[18px]" />
            </button>
          </form>
        </section>
      )}

      {/* Floating Widget Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Mở Trợ Lý Cây Xanh Aether AI"
        className="inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-primary text-on-primary shadow-xl hover:bg-secondary transition-colors"
      >
        <span className="relative flex items-center justify-center">
          <Icon name={isOpen ? 'close' : 'eco'} className="text-[22px]" />
          {!isOpen && (
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-sage-leaf border border-primary" />
          )}
        </span>
        <span className="font-label text-label-lg">Hỏi Aether AI</span>
      </button>
    </div>
  )
}

export default Chatbot
