import { Routes,Route, Navigate } from 'react-router-dom'
import ChatPage from './pages/ChatPage'
import LoginPage from './pages/LoginPage'
import SignUpPage from './pages/SignUpPage'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch,RootState } from './store/Store.ts'
import { useEffect } from 'react'
import { checkAuth, connectSocket, disconnectSocket } from './store/AuthSlice'
import Loading from './components/Loadinig'
import { Toaster } from 'react-hot-toast'

function App() {

  const dispatch=useDispatch<AppDispatch>()
  const {authUser,isCheckingAuth}=useSelector((state:RootState)=>state.auth)

  useEffect(()=>{
    dispatch(checkAuth())
  },[dispatch])

  useEffect(() => {
    if (authUser) {
      console.log("Connecting socket for user:", authUser.name)
      dispatch(connectSocket())
    }
    // Note: disconnection is now handled in the logout action itself

    // Cleanup on unmount
    return () => {
      dispatch(disconnectSocket())
    }
  }, [authUser, dispatch])

  // Handle page close/refresh
  useEffect(() => {
    const handleBeforeUnload = () => {
      dispatch(disconnectSocket())
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      dispatch(disconnectSocket())
    }
  }, [dispatch])

  console.log("data is"+authUser)
  
  // Debug online users
  const { onlineUsers, socket } = useSelector((state: RootState) => state.auth)
  console.log("🔍 Debug - Online users:", onlineUsers, "Socket connected:", !!socket?.connected)


  if(isCheckingAuth) return <Loading />
  return (
   <div className="min-h-screen  relative flex items-center justify-center p-4 overflow-hidden">
     <Routes>
      <Route path="/" element={authUser?<ChatPage />:<Navigate to={"/login"}/>} />
      <Route path="/signup" element={!authUser?<SignUpPage/>:<Navigate to={"/"}/>} />
      <Route path="/login" element={!authUser?<LoginPage/>:<Navigate to={"/"}/>} />
    </Routes>
    <Toaster />
   </div>
  )
}

export default App