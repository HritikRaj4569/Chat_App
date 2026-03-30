import mongoose from "mongoose";

export interface IMessage{
    senderId:mongoose.Types.ObjectId;
    receiverId:mongoose.Types.ObjectId;
    text:string;
    image:string;
    createdAt:Date; 
    updatedAt:Date;
}

const messageSchema=new mongoose.Schema<IMessage>({
    senderId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
    },
    receiverId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
    },
    text:{
        type:String,
        trim:true,
        maaxlength:2500,

    },
    image:{
        type:String,
    }
},{timestamps:true});

const Message=mongoose.model<IMessage>("Message",messageSchema);

export default Message;