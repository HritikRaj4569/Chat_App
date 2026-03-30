import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../store/Store'
import { getAllContacts, getMyChatPartners, getMessagesByUserId } from '../store/ChatSlice'
import ProfileHeader from '../components/ProfileHeader'
import ActiveTabSwitch from '../components/ActiveTabSwitch'
import ChatList from '../components/ChatList'
import ContactList from '../components/ContactList'
import ChatContainer from '../components/ChatContainer'
import NoConvPlaceHolder from '../components/NoConvPlaceHolder'

function ChatPage() {
  const dispatch = useDispatch<AppDispatch>()
  
  const { 
    activeTab, 
    selectedUser, 
    messages
  } = useSelector((state: RootState) => state.chat)
  
  const { authUser } = useSelector((state: RootState) => state.auth)

  useEffect(() => {
    dispatch(getAllContacts())
    dispatch(getMyChatPartners())
  }, [dispatch])

  useEffect(() => {
    if (selectedUser?._id) {
      dispatch(getMessagesByUserId(selectedUser._id))
    }
  }, [selectedUser, dispatch])




  const processedMessages = messages.map(message => ({
    ...message,
    isOwn: message.senderId === authUser?._id
  }))

  return (
    <div className="h-[90vh] w-full bg-white flex p-4 gap-4">
      <div className="w-80 flex flex-col gap-4">
      <ProfileHeader />
      <ActiveTabSwitch />
      {activeTab === 'chats' ? (
        <ChatList />
      ) : (
        <ContactList />
      )}
      </div>

      {selectedUser ? (
      <ChatContainer 
        selectedUser={selectedUser}
        messages={processedMessages}
        activeTab={activeTab}
      />
      ) : (
      <NoConvPlaceHolder />
      )}
    </div>
  )
}

export default ChatPage