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

const ContactList: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { allContacts, selectedUser } = useSelector((state: RootState) => state.chat)
  const { onlineUsers } = useSelector((state: RootState) => state.auth)

  const handleSelectUser = (user: IUser) => {
    dispatch(setSelectedUser(user))
  }
  return (
    <div className="bg-neutral-50 border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex-1 overflow-hidden">
      <div className="h-full overflow-y-auto p-2">
        <div className="space-y-2">
          {allContacts.map((contact) => (
            <div
              key={contact._id}
              onClick={() => handleSelectUser(contact)}
              className={`p-4 border-2 border-black cursor-pointer transition-colors hover:bg-gray-100 ${
                selectedUser?._id === contact._id ? 'bg-blue-100' : 'bg-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-12 h-12 bg-gray-300 border-2 border-black rounded-full overflow-hidden">
                    <img
                      src={contact.profilepic || "/avatar.png"}
                      alt={contact.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {/* Online/Offline Status Indicator */}
                  <div className={`absolute -bottom-1 -right-1 w-4 h-4 border-2 border-black rounded-full ${
                    onlineUsers.includes(contact._id) ? 'bg-green-500' : 'bg-gray-400'
                  }`}></div>
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-black">{contact.name}</h4>
                  <p className="text-sm text-gray-600">{contact.email}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default ContactList