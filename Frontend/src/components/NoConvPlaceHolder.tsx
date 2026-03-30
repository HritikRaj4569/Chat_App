import React from 'react'

const NoConvPlaceHolder: React.FC = () => {
  return (
    <div className="flex-1 bg-neutral-50 border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center">
      <div className="text-center">
        <div className="w-24 h-24 bg-gray-300 border-4 border-black rounded-full flex items-center justify-center mx-auto mb-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <span className="text-4xl">💬</span>
        </div>
        <h2 className="  text-2xl font-bold text-black mb-2">Select a conversation</h2>
        <p className="text-gray-600 font-bold">Choose a contact from the sidebar to start chatting</p>
      </div>
    </div>
  )
}

export default NoConvPlaceHolder