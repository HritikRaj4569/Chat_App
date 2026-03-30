import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import { ExtendedError } from 'socket.io';
import { Socket } from 'socket.io';
import { ENV } from '../lib/env.js';

declare module 'socket.io' {
    interface Socket {
        user?: any;
        userId?: string;
    }
}

export const socketAuthMiddleware=async(socket:Socket,next:Function)=>{
    try {
        const token=socket.handshake.headers.cookie?.
split('; ').find((c)=>c.startsWith('jwt='))?.split('=')[1];
        if(!token){
            const err=new Error('Socket connection rejected: No token provided') as ExtendedError;
            err.data={content:'No token provided'};
            return next(err);
        }

        const decoded=jwt.verify(token,ENV.JWT_SECRET) as {id:string};
        if(!decoded){
            console.log("socket auth failed: invalid token");
            const err=new Error('Socket connection rejected: Invalid token') as ExtendedError;
            err.data={content:'Invalid token'};
            return next(err);
        }
        const user=await User.findById(decoded.id).select('-password') ;
        if(!user){
            console.log("socket auth failed: user not found");
            const err=new Error('Socket connection rejected: User not found') as ExtendedError;
            err.data={content:'User not found'};
            return next(err);
        }
        socket.user=user;
        socket.userId=user._id.toString();
        console.log(`Socket authenticated: ${user.name} (${socket.id})`);
        next()
    } catch (error) {
        console.error("Socket authentication error:", error);
        const err=new Error('Socket connection rejected: Authentication error') as ExtendedError;
        err.data={content:'Authentication error'};
        next(err);
    }
}