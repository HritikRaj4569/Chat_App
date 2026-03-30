import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store/Store';
import { subscribeToMessages, unsubscribeFromMessages } from '../store/ChatSlice';

export const useMessageSubscription = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { selectedUser } = useSelector((state: RootState) => state.chat);
  const { socket } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (selectedUser && socket?.connected) {
      console.log("🔔 Setting up message subscription for:", selectedUser.name);
      dispatch(subscribeToMessages());
      
      return () => {
        dispatch(unsubscribeFromMessages());
      };
    }
  }, [selectedUser?._id, socket?.connected, dispatch]);

  useEffect(() => {
    return () => {
      dispatch(unsubscribeFromMessages());
    };
  }, [dispatch]);
};

export default useMessageSubscription;