import jwt from "jsonwebtoken";
import { Request,Response } from "express";
import User from "../models/user.model.js";
import { ENV } from "../lib/env.js";


export const protectRoute=async(req:Request,res:Response,next:Function)=>{
    try {
        const token=req.cookies.jwt;
        if(!token) return res.status(401).json({message:"Not authorized, no token"});
        const decoded=jwt.verify(token,ENV.JWT_SECRET) ;
        if(!decoded) return res.status(401).json({message:"Not authorized, invalid token"});

        const user=await User.findById((decoded as any).id).select("-password");
        if(!user) return res.status(401).json({message:"Not authorized, user not found"});
        (req as any).user = user;
        next();
    } catch (error) {
        console.error("Error in protectRoute middleware:", error);
        return res.status(500).json({message:"Internal server error"});
    }
}