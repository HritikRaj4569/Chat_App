import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./AuthSlice";
import chatReducer from "./ChatSlice"

export const store= configureStore({
    reducer:{
        auth:authReducer,
        chat:chatReducer,
    },
});

export type RootState=ReturnType<typeof store.getState>;
export type AppDispatch=typeof store.dispatch;