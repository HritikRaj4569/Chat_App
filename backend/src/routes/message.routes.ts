import express from "express"
import { getAllContacts, getChatPartners, getMessagebyId, sendMessage } from "../controllers/message.controllers.js";
import { protectRoute } from "../middlewares/auth.middleware.js";

const router=express.Router();

//router.use(arcjetProtection,protectRoute);
router.use(protectRoute);

router.get("/contact",getAllContacts);
router.get("/getChatPartners",getChatPartners);
router.get("/:id",getMessagebyId);
router.post("/send/:id",sendMessage)

export default router; 