import mongoose from "mongoose";

export interface IUser{
    email:string;
    name:string;
    password:string;
    profilepic:string;
    createdAt:Date; 
    updatedAt:Date;
    
}


const userSchema=new mongoose.Schema<IUser>({
    email:{
        type:String,
        required:true,
        unique:true,
    },
    name:{
        type:String,
        required:true,
    },
    password:{
        type:String,
        required:true,
        minlength:6,
    },
    profilepic:{
        type:String,
    default:"" ,
    },
    
},{timestamps:true})  

const User=mongoose.model<IUser>("User",userSchema);

export default User;