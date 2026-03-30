import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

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
    isOptimistic?: boolean;
    status?: 'sending' | 'sent' | 'delivered' | 'read';
}

interface IChatPartner extends IUser {
    lastMessage?: IMessage;
    unreadCount?: number;
}

interface ChatState {
    allContacts: IUser[];
    chats: IChatPartner[];
    messages: IMessage[];
    activeTab: "chats" | "contacts";
    selectedUser: IUser | null;
    isUsersLoading: boolean;
    isMessagesLoading: boolean;
    isSoundEnabled: boolean;
}

const initialState: ChatState =   {
    allContacts: [],
    chats: [],
    messages: [],
    activeTab: "chats",
    selectedUser: null,
    isUsersLoading: false,
    isMessagesLoading: false,
    isSoundEnabled: JSON.parse(localStorage.getItem("isSoundEnabled") ?? "false"),
}

export const getAllContacts = createAsyncThunk(
    "chat/getAllContacts",
    async (_, { rejectWithValue }) => {
        try {
            const res = await axiosInstance.get("/message/contact");
            return res.data;
        } catch (error: any) {
            const msg = error.response?.data?.message || "Failed to fetch contacts";
            toast.error(msg);
            return rejectWithValue(msg);
        }
    }
);

export const getMyChatPartners = createAsyncThunk(
    "chat/getMyChatPartners", 
    async (_, { rejectWithValue }) => {
        try {
            const res = await axiosInstance.get("/message/getChatPartners");
            return res.data;
        } catch (error: any) {
            const msg = error.response?.data?.message || "Failed to fetch chats";
            toast.error(msg);
            return rejectWithValue(msg);
        }
    }
);

export const getMessagesByUserId = createAsyncThunk(
    "chat/getMessagesByUserId",
    async (userId: string, { rejectWithValue }) => {
        try {
            const res = await axiosInstance.get(`/message/${userId}`);
            return res.data;
        } catch (error: any) {
            const msg = error.response?.data?.message || "Failed to fetch messages";
            toast.error(msg);
            return rejectWithValue(msg);
        }
    }
);

export const sendMessage = createAsyncThunk(
    "chat/sendMessage",
    async (
        { messageData, selectedUserId }: { messageData: { text?: string; image?: string }; selectedUserId: string },
        { getState, rejectWithValue, dispatch }
    ) => {
        try {
            const state = getState() as { auth: any };
            const authUser = state.auth.authUser;
            
            const tempId = `temp-${Date.now()}`;
            const optimisticMessage: IMessage = {
                _id: tempId,
                senderId: authUser._id,
                receiverId: selectedUserId,
                text: messageData.text,
                image: messageData.image,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                isOptimistic: true,
                status: 'sending'
            };
            
            dispatch(addOptimisticMessage(optimisticMessage));
            
            const res = await axiosInstance.post(`/message/send/${selectedUserId}`, messageData);
            
            dispatch(replaceOptimisticMessage({ tempId, realMessage: res.data }));
            
            return { tempId, realMessage: res.data };
        } catch (error: any) {
            const msg = error.response?.data?.message || "Failed to send message";
            toast.error(msg);
            return rejectWithValue(msg);
        }
    }
);

export const subscribeToMessages = createAsyncThunk(
    "chat/subscribeToMessages",
    async (_, { getState, dispatch }) => {
        const state = getState() as { auth: any; chat: ChatState };
        const { socket } = state.auth;
        const { selectedUser, isSoundEnabled } = state.chat;
        
        if (!selectedUser || !socket) return;
        
        console.log(" Subscribing to messages for user:", selectedUser.name);
        
        socket.on("newMessage", (newMessage: IMessage) => {
            console.log("Received new message:", newMessage);
            const isMessageSentFromSelectedUser = newMessage.senderId === selectedUser._id;
            if (!isMessageSentFromSelectedUser) return;
            
            dispatch(addNewMessage(newMessage));
            
            if (isSoundEnabled) {
                const notificationSound = new Audio("/sound/keystroke1.mp3");
                notificationSound.currentTime = 0;
                notificationSound.play().catch((e) => console.log("Audio play failed:", e));
            }
        });
        
        return null;
    }
);

export const unsubscribeFromMessages = createAsyncThunk(
    "chat/unsubscribeFromMessages",
    async (_, { getState }) => {
        const state = getState() as { auth: any };
        const { socket } = state.auth;
        
        if (socket) {
            console.log(" Unsubscribing from messages");
            socket.off("newMessage");
        }
        
        return null;
    }
);

const chatSlice = createSlice({
    name: "chat",
    initialState,
    reducers: {
        setActiveTab: (state, action) => {
            state.activeTab = action.payload;
        },
        setSelectedUser: (state, action) => {
            state.selectedUser = action.payload;
        },
        toggleSound: (state) => {
            state.isSoundEnabled = !state.isSoundEnabled;
            localStorage.setItem("isSoundEnabled", JSON.stringify(state.isSoundEnabled));
        },
        addOptimisticMessage: (state, action) => {
            state.messages.push(action.payload);
        },
        removeOptimisticMessage: (state, action) => {
            state.messages = state.messages.filter(msg => msg._id !== action.payload);
        },
        clearMessages: (state) => {
            state.messages = [];
        },
        // Socket message handler - enhanced for real-time messaging
        addNewMessage: (state, action) => {
            const newMessage = action.payload;
            const exists = state.messages.find(msg => msg._id === newMessage._id);
            if (!exists) {
                state.messages.push(newMessage);
            }
        },
        // Replace optimistic message with real message
        replaceOptimisticMessage: (state, action) => {
            const { tempId, realMessage } = action.payload;
            const messageIndex = state.messages.findIndex(msg => msg._id === tempId);
            if (messageIndex !== -1) {
                state.messages[messageIndex] = realMessage;
            } else {
                state.messages.push(realMessage);
            }
        },
        // Update message status (delivered, read, etc.)
        updateMessageStatus: (state, action) => {
            const { messageId, status } = action.payload;
            const message = state.messages.find(msg => msg._id === messageId);
            if (message) {
                message.status = status;
            }
        }
    },
    extraReducers: (builder) => {
        builder
            // Get all contacts
            .addCase(getAllContacts.pending, (state) => {
                state.isUsersLoading = true;
            })
            .addCase(getAllContacts.fulfilled, (state, action) => {
                state.isUsersLoading = false;
                state.allContacts = action.payload;
            })
            .addCase(getAllContacts.rejected, (state) => {
                state.isUsersLoading = false;
            })
            
            // Get chat partners
            .addCase(getMyChatPartners.pending, (state) => {
                state.isUsersLoading = true;
            })
            .addCase(getMyChatPartners.fulfilled, (state, action) => {
                state.isUsersLoading = false;
                state.chats = action.payload;
            })
            .addCase(getMyChatPartners.rejected, (state) => {
                state.isUsersLoading = false;
            })
            
            // Get messages
            .addCase(getMessagesByUserId.pending, (state) => {
                state.isMessagesLoading = true;
            })
            .addCase(getMessagesByUserId.fulfilled, (state, action) => {
                state.isMessagesLoading = false;
                state.messages = action.payload;
            })
            .addCase(getMessagesByUserId.rejected, (state) => {
                state.isMessagesLoading = false;
            })
            
            .addCase(sendMessage.pending, () => {
            })
            .addCase(sendMessage.fulfilled, () => {
            })
            .addCase(sendMessage.rejected, (state) => {
                state.messages = state.messages.filter(msg => !msg.isOptimistic);
            });
    }
});

export const { 
    setActiveTab, 
    setSelectedUser, 
    toggleSound, 
    addOptimisticMessage, 
    removeOptimisticMessage,
    clearMessages,
    addNewMessage,
    replaceOptimisticMessage,
    updateMessageStatus
} = chatSlice.actions;

export default chatSlice.reducer;