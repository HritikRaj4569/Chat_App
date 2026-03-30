import jwt from "jsonwebtoken";
import { Response } from "express";
import dotenv from "dotenv";
import { ObjectId } from "mongoose";

dotenv.config();

export const generateToken=(userId:ObjectId,res:Response)=>{
    const secret=process.env.JWT_SECRET as string;
    const token=jwt.sign({id:userId},secret,{expiresIn:"3d"} );
    const isProduction=process.env.NODE_ENV==="production";

    res.cookie("jwt",token,{
        maxAge:3*24*60*60*1000,
        httpOnly:true,
        sameSite:isProduction?"none":"lax",
        secure:isProduction,
    })

}  