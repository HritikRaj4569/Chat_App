import Message from "../models/message.model.js";
import { Request, Response } from "express";
import User from "../models/user.model.js";
import cloudinary from "../lib/cloudinary.js";
import { getReceiverSocketId } from "../lib/socket.js";
import { io } from "../lib/socket.js";

export const getAllContacts=async(req:Request,res:Response)=>{
    try {
        const loggedInUserId=(req as any).user._id;
        const filteredUser=await User.find({_id:{$ne:loggedInUserId}}).select("-password  ");
        res.status(200).json(filteredUser);
    } catch (error) {
        console.error("Error fetching contacts:", error);
        res.status(500).json({message:"Internal server error"});
    } 
}

export const getMessagebyId=async(req:Request,res:Response)=>{
    try {
        const myId=(req as any).user._id;
        const partnerId=req.params.id;

        const messages= await Message.find({
            $or:[
                {senderId:myId,receiverId:partnerId},
                {senderId:partnerId,receiverId:myId}
            ]
        })
        res.status(200).json(messages);
    } catch (error) {
        console.error("Error fetching messages:", error);
        res.status(500).json({message:"Internal server error"});
    } 
}

export const sendMessage=async(req:Request,res:Response)=>{
    try {
        const {text,image}=req.body;
        const senderId=(req as any).user._id;  
        const receiverId=req.params.id;

        let imageUrl;
        if(image){
            const uploaderResponse=await cloudinary.uploader.upload(image)
            imageUrl=uploaderResponse.secure_url;
        }

        const newMessage=await new Message({
            senderId,
            receiverId,
            text,
            image:imageUrl
        })
        await newMessage.save();

        const receiverSocketId = getReceiverSocketId(receiverId);
        if(receiverSocketId){
            io.to(receiverSocketId).emit("newMessage", newMessage)
        }


        res.status(201).json(newMessage);



    } catch (error) {
        console.error("Error sending message:", error);
        res.status(500).json({message:"Internal server error"});
    }
}

export const getChatPartners=async(req:Request,res:Response)=>{
    try {
        const loggedInUserId=(req as any).user._id;
        const messages=await Message.find({
            $or:[
                {senderId:loggedInUserId},
                {receiverId:loggedInUserId}
            ]
        });
        const chatPartnerIds=[...new Set(messages.map(msg=>msg.senderId.toString()===loggedInUserId.toString() ?
                              msg.receiverId.toString() : msg.senderId.toString()))];
        const chatpartners=await User.find({
            _id:{$in:chatPartnerIds}
        }).select("-password  ");
        res.status(200).json(chatpartners);
    } catch (error) {
        console.error("Error fetching chat partners:", error);
        res.status(500).json({message:"Internal server error"});
    }
}