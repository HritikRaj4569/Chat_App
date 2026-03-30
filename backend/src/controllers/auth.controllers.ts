import { Request,Response } from "express";
import User from "../models/user.model.js";
import bcrypt from "bcrypt";
import { generateToken } from "../lib/utils.js";
import cloudinary from "../lib/cloudinary.js";

export const signup=async(req:Request,res:Response)=>{
    const {name,email,password}=req.body;

    try {
        if(!name || !email || !password){
           return res.status(400).json({message:"All fields are required"});
        }
        if(password.length<6){
            return res.status(400).json({message:"Password must be at least 6 characters long"});
        }
        const emailRegex=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if(!emailRegex.test(email)){
            return res.status(400).json({message:"Invalid email format"});
        }


        const user=await User.findOne({email});
        if(user){
            return res.status(400).json({message:"Email already in use"});
        }

        const salt=await bcrypt.genSalt(10);
        const hashedPassword=await bcrypt.hash(password,salt);

        const newUser=new User({
            name,
            email,
            password:hashedPassword
        }) 
        if(newUser){
            const savedUser=await newUser.save();
            generateToken(savedUser._id as any,res);
            res.status(201).json({
                _id:newUser._id,
                name:newUser.name,
                email:newUser.email,
                profilepic:newUser.profilepic
            })
        }
        else{
            res.status(400).json({message:"Invalid user data"});
        }

    } 
    
    
    catch (error) {
        console.error("Error occurred during signup:", error);
        return res.status(500).json({message:"Internal server error"});
    }
}

export const login=async(req:Request,res:Response)=>{
    const {email,password}=req.body;
    try {
        const user=await User.findOne({email});
        if(!user){
            return res.status(400).json({message:"Invalid credentials"});
        }
        const isPassCorrect=await bcrypt.compare(password,user.password);
        if(!isPassCorrect){
            return res.status(400).json({message:"Invalid credentials"});
        }

        generateToken(user._id as any,res);
        res.status(200).json({
            _id:user._id,
            name:user.name,
            email:user.email,
            profilepic:user.profilepic
        });
    } catch (error) {
        console.error("Error occurred during login:", error);
        return res.status(500).json({message:"Internal server error"});
    }
}

export const logout=(req:Request,res:Response)=>{
    const isProduction=process.env.NODE_ENV==="production";
    res.clearCookie("jwt",{
        httpOnly:true,
        sameSite:isProduction?"none":"lax",
        secure:isProduction,
    });
    res.status(200).json({message:"Logged out successfully"});
}
export const updateProfile=async(req:Request,res:Response)=>{
   try {
    const {profilepic}=req.body;
    if(!profilepic) return res.status(400).json({message:"Profile picture is required"});

    const userId=(req as any).user._id;
    const uploaderResponse=await cloudinary.uploader.upload(profilepic);
    const updatedUser=await User.findByIdAndUpdate(userId,{
        profilepic:uploaderResponse.secure_url
    },{new:true})
    res.status(200).json(updatedUser);
   } catch (error) {
       console.error("Error occurred during profile update:", error);
       return res.status(500).json({message:"Internal server error"});
   }
}