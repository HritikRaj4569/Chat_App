import express from "express"
import { login, logout, signup, updateProfile } from "../controllers/auth.controllers.js";
import { protectRoute } from "../middlewares/auth.middleware.js";
const router=express.Router();


//router.use(arcjetProtection);

router.get("/health",(req,res)=>res.send({message:"alive"}))
router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.put("/update-profile", protectRoute, updateProfile);
router.get("/check", protectRoute, (req,res)=>{res.status(200).json((req as any).user);});
export default router;