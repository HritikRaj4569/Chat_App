import express from "express";
import dotenv from "dotenv";
import authRoutes from './routes/auth.routes.js'
import messageRoutes from './routes/message.routes.js'
import connectB from "./lib/db.js";
import cookieParser from "cookie-parser";
import cors from "cors"
import { app, server } from "./lib/socket.js";

dotenv.config();

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cookieParser())
app.use(cors({origin: process.env.FRONTEND_URL, credentials: true}));

app.use("/api/auth", authRoutes);
app.use("/api/message", messageRoutes);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
    console.log(`listening on port ${PORT}`);
    connectB();
});