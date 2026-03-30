import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../store/Store'
import { setSelectedUser } from '../store/ChatSlice'

interface IUser {
  _id: string;
  name: string;
  email: string;
  profilepic: string;
  createdAt: string;
  updatedAt: string;
}

interface IMessage {
  _id: string;
  senderId: string;
  receiverId: string;
  text?: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
}

interface IChatPartner extends IUser {
  lastMessage?: IMessage;
  unreadCount?: number;
}

const ChatList: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { chats, selectedUser } = useSelector((state: RootState) => state.chat)
  const { onlineUsers } = useSelector((state: RootState) => state.auth)

  const handleSelectUser = (user: IChatPartner) => {
    dispatch(setSelectedUser(user))
  }
  return (
    <div className="bg-neutral-50 border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex-1 overflow-hidden">
      <div className="h-full overflow-y-auto p-2">
        <div className="space-y-2">
          {chats.map((chat) => (
            <div
              key={chat._id}
              onClick={() => handleSelectUser(chat)}
              className={`p-4 border-2 border-black cursor-pointer transition-colors hover:bg-gray-100 ${
                selectedUser?._id === chat._id ? 'bg-blue-100' : 'bg-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-12 h-12 bg-gray-300 border-2 border-black rounded-full overflow-hidden">
                    <img
                      src={chat.profilepic || "/avatar.png"}
                      alt={chat.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className={`absolute -bottom-1 -right-1 w-4 h-4 border-2 border-black rounded-full ${
                    onlineUsers.includes(chat._id) ? 'bg-green-500' : 'bg-gray-400'
                  }`}></div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-black truncate">{chat.name}</h4>
                    <span className="text-xs font-bold text-gray-500">
                      {chat.lastMessage ? new Date(chat.lastMessage.createdAt).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      }) : ''}
                    </span>
                  </div>
                 
                </div>
                {(chat.unreadCount || 0) > 0 && (
                  <div className="w-6 h-6 bg-red-500 border-2 border-black rounded-full flex items-center justify-center">
                    <span className="text-xs font-bold text-white">{chat.unreadCount}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default ChatList