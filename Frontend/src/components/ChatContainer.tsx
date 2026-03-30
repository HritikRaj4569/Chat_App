import React, { useRef, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../store/Store'
import { setSelectedUser } from '../store/ChatSlice'
import MessagesLoadingSkeleton from './MessagesLoadingSkeleton'
import MessageInput from './MessageInput'
import useMessageSubscription from '../hooks/useMessageSubscription'

interface Message {
  _id: string
  text?: string
  image?: string
  senderId: string
  createdAt: string
  isOwn?: boolean
  isOptimistic?: boolean
  status?: 'sending' | 'sent' | 'delivered' | 'read'
}

interface ChatContainerProps {
  selectedUser: any
  messages: Message[]
  activeTab: 'chats' | 'contacts'
}

const ChatContainer: React.FC<ChatContainerProps> = ({ 
  selectedUser, 
  messages, 
  
}) => {
  const dispatch = useDispatch<AppDispatch>()
  const { isMessagesLoading } = useSelector((state: RootState) => state.chat)
  const { authUser, onlineUsers } = useSelector((state: RootState) => state.auth)
  const messageEndRef = useRef<HTMLDivElement>(null)
  
  useMessageSubscription()

  const handleCloseChat = () => {
    dispatch(setSelectedUser(null))
  }

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="flex-1 bg-neutral-50 border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col">

      <div className="p-4 border-b-2 border-black bg-white">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 bg-gray-300 border-2 border-black rounded-full overflow-hidden">
              <img
                src={selectedUser.profilepic || "/avatar.png"}
                alt={selectedUser.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className={`absolute -bottom-1 -right-1 w-4 h-4 border-2 border-black rounded-full ${
              onlineUsers.includes(selectedUser._id) ? 'bg-green-500' : 'bg-gray-400'
            }`}></div>
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-black">{selectedUser.name}</h3>
            <p className="text-sm text-gray-600">
              {onlineUsers.includes(selectedUser._id) ? 'Online' : 'Offline'}
            </p>
          </div>
          <button 
            onClick={handleCloseChat}
            className="p-2 bg-red-500 border-2 border-black hover:bg-red-400 transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
            title="Close Chat"
          >
            <span className="text-white font-bold text-lg">✕</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
        {messages.length > 0 && !isMessagesLoading ? (
          <div className="space-y-3">
            {messages.map((message) => (
              <div
                key={message._id}
                className={`flex ${
                  message.senderId === authUser?._id ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-3 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] ${
                    message.senderId === authUser?._id
                      ? 'bg-blue-500 text-white'
                      : 'bg-white text-black'
                  }`}
                >
                  {message.image && (
                    <img 
                      src={message.image} 
                      alt="Message attachment" 
                      className="max-w-full h-48 object-cover mb-2 border border-black"
                    />
                  )}
                  {message.text && (
                    <p className="font-bold">{message.text}</p>
                  )}
                  <div className={`text-xs mt-2 opacity-75 flex items-center justify-between ${
                    message.senderId === authUser?._id ? 'text-blue-100' : 'text-gray-500'
                  }`}>
                    <span>
                      {new Date(message.createdAt).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </span>
                    {message.senderId === authUser?._id && (
                      <span className="text-xs">
                        {message.isOptimistic ? '⏳' : message.status === 'sent' ? '✓' : message.status === 'delivered' ? '✓✓' : ''}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
            <div ref={messageEndRef} />
          </div>
        ) : isMessagesLoading ? (
          <MessagesLoadingSkeleton />
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-300 border-4 border-black rounded-full flex items-center justify-center mx-auto mb-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                <span className="text-2xl">💬</span>
              </div>
              <h3 className="text-xl font-bold text-black mb-2">No messages yet</h3>
              <p className="text-gray-600 font-bold">Start a conversation with {selectedUser.name}!</p>
            </div>
          </div>
        )}
      </div>

      <MessageInput />
    </div>
  )
}

export default ChatContainer