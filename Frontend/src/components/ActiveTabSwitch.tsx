import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../store/Store'
import { setActiveTab } from '../store/ChatSlice'

const ActiveTabSwitch: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { activeTab } = useSelector((state: RootState) => state.chat)

  const handleTabChange = (tab: 'chats' | 'contacts') => {
    dispatch(setActiveTab(tab))
  }
  return (
    <div className="bg-neutral-50 border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-2">
      <div className="flex">
        <button
          onClick={() => handleTabChange('chats')}
          className={`flex-1 py-3 px-4 font-bold border-2 border-black transition-colors ${
            activeTab === 'chats'
              ? 'bg-black text-white'
              : 'bg-white text-black hover:bg-gray-100'
          }`}
        >
          Chats
        </button>
        <button
          onClick={() => handleTabChange('contacts')}
          className={`flex-1 py-3 px-4 font-bold border-2 border-black border-l-0 transition-colors ${
            activeTab === 'contacts'
              ? 'bg-black text-white'
              : 'bg-white text-black hover:bg-gray-100'
          }`}
        >
          Contacts
        </button>
      </div>
    </div>
  )
}

export default ActiveTabSwitch