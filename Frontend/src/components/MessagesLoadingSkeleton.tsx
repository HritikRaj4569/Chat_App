import React from 'react'

const MessagesLoadingSkeleton: React.FC = () => {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 bg-gray-300 border-4 border-black rounded-full flex items-center justify-center mx-auto mb-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] animate-pulse">
          <span className="text-2xl">💬</span>
        </div>
        <h3 className="text-xl font-bold text-black mb-2">Loading messages...</h3>
        <p className="text-gray-600 font-bold">Please wait</p>
      </div>
    </div>
  )
}

export default MessagesLoadingSkeleton