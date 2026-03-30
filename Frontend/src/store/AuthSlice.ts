import { createSlice, createAsyncThunk} from "@reduxjs/toolkit";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";
import { io } from "socket.io-client";


interface AuthState {
    authUser:any,
    isCheckingAuth: boolean,
    isSigningUp:boolean,
    isLoggingIn:boolean,
    socket:any,
    onlineUsers: string[],
}

const initialState: AuthState = {
    authUser: null,
    isCheckingAuth: true,
    isSigningUp:false,
    isLoggingIn:false,
    socket:null,
    onlineUsers: [],
}

const BASE_URL = import.meta.env.MODE === "development" 
    ? "http://localhost:4000" 
    : import.meta.env.VITE_API_URL?.replace('/api', '') ;

export const checkAuth=createAsyncThunk("auth/checkAuth",async (_,thunkAPI)=>{
    try {
        const response = await axiosInstance.get("auth/check");
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue("Failed to check auth");
    }
})

export const signup=createAsyncThunk("auth/signup",async(data,thunkAPI)=>{
    try {
        const res=await axiosInstance.post('/auth/signup',data)
        toast.success("Account Created Succsefully!")
        return res.data;
    } catch (error:any) {
        const msg=error.response?.data?.message||"signup failed";
        toast.error(msg);
        return thunkAPI.rejectWithValue(msg);
    }
})


export const login=createAsyncThunk("auth/login",async(data:any,thunkAPI)=>{
     try {
    const res = await axiosInstance.post("/auth/login", data);
    toast.success("Logged in successfully!");
    return res.data;
  } catch (error: any) {
    const msg = error.response?.data?.message || "Login failed";
    toast.error(msg);
    return thunkAPI.rejectWithValue(msg);
  }
})


export const logout = createAsyncThunk("auth/logout", async (_, { getState, rejectWithValue }) => {
  try {
    const state = getState() as { auth: AuthState };
    const { socket } = state.auth;
    
    if (socket?.connected) {
      console.log(" Disconnecting socket during logout...");
      socket.disconnect();
    }
    
    await axiosInstance.post("/auth/logout");
    toast.success("Logged out successfully");
    return null;
  } catch (error: any) {
    const msg = error.response?.data?.message || "Error logging out";
    toast.error(msg);
    return rejectWithValue(msg);
  }
});

export const updateProfile = createAsyncThunk("auth/updateProfile", async (data: any, thunkAPI) => {
  try {
    const res = await axiosInstance.put("/auth/update-profile", data);
    toast.success("Profile updated successfully");
    return res.data;
  } catch (error: any) {
    const msg = error.response?.data?.message || "Error updating profile";
    toast.error(msg);
    return thunkAPI.rejectWithValue(msg);
  }
});

export const connectSocket = createAsyncThunk("auth/connectSocket", async (_, { getState, dispatch }) => {
  const state = getState() as { auth: AuthState };
  const { authUser, socket } = state.auth;
  
  console.log("ConnectSocket called:", { authUser: !!authUser, socketConnected: socket?.connected, BASE_URL });
  
  if (!authUser) {
    console.log("No auth user - skipping socket connection");
    return null;
  }
  
  if (socket?.connected) {
    console.log("Socket already connected - skipping");
    return null;
  }

  console.log("Creating new socket connection to:", BASE_URL);
  const newSocket = io(BASE_URL, {
    withCredentials: true,
  });

  newSocket.on("connect", () => {
    console.log(" Socket connected successfully:", newSocket.id);
  });

  newSocket.on("connect_error", (error) => {
    console.error(" Socket connection error:", error);
  });

  newSocket.on("disconnect", (reason) => {
    console.log("Socket disconnected:", reason);
  });

  newSocket.on("getOnlineUsers", (userIds: string[]) => {
    console.log(" Received online users:", userIds);
    dispatch(setOnlineUsers(userIds));
  });

  return newSocket;
});

export const disconnectSocket = createAsyncThunk("auth/disconnectSocket", async (_, { getState }) => {
  const state = getState() as { auth: AuthState };
  const { socket } = state.auth;
  
  console.log("DisconnectSocket called:", { socketExists: !!socket, socketConnected: socket?.connected });
  
  if (socket?.connected) {
    console.log(" Disconnecting socket...");
    socket.disconnect();
    console.log(" Socket disconnected");
  } else if (socket) {
    console.log(" Socket exists but not connected, removing reference");
  } else {
    console.log(" No socket to disconnect");
  }
  
  return null;
});

const authSlice=createSlice({
    name:"auth",
    initialState,
    reducers:{
        setOnlineUsers: (state, action) => {
            state.onlineUsers = action.payload;
        },
    },
    extraReducers:(builder)=>{
        builder.addCase(checkAuth.pending,(state)=>{
            state.isCheckingAuth=true;
            
        })
        .addCase(checkAuth.fulfilled,(state,action)=>{
            state.authUser=action.payload;
            state.isCheckingAuth=false;
            
        })
        .addCase(checkAuth.rejected,(state)=>{
            state.authUser=null;
            state.isCheckingAuth=false;
           
        })
        //signup
        .addCase(signup.pending,(state)=>{
            state.isSigningUp=true;
        })
        .addCase(signup.fulfilled, (state, action) => {
        state.isSigningUp = false;
        state.authUser = action.payload;
        })
        .addCase(signup.rejected, (state) => {
            state.isSigningUp = false;
        })
        //login
        .addCase(login.pending, (state) => {
        state.isLoggingIn = true;
        })
        .addCase(login.fulfilled, (state, action) => {
            state.isLoggingIn = false;
            state.authUser = action.payload;
        })
        .addCase(login.rejected, (state) => {
            state.isLoggingIn = false;
        })
        //logout
        .addCase(logout.fulfilled, (state) => {
        state.authUser = null;
        state.socket = null;
        state.onlineUsers = [];
        })
        .addCase(updateProfile.fulfilled, (state, action) => {
            state.authUser = action.payload;
        })
        // socket connection
        .addCase(connectSocket.fulfilled, (state, action) => {
            state.socket = action.payload;
        })
        .addCase(disconnectSocket.fulfilled, (state) => {
            state.socket = null;
            state.onlineUsers = [];
        });
        
    }
});

export const { setOnlineUsers } = authSlice.actions;

export default authSlice.reducer;