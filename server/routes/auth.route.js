import express from "express";
import passport from "passport";
import {registerUser,loginUser, handleLogout, getMe, updateProfile, changePassword, uploadUserAvatar} from "../controllers/auth.controller.js";
// import {googleAuthsuccess} from "../controllers/auth.controller.js";
// import {googleAuthFailure} from "../controllers/auth.controller.js";
import {handleUserSignIn,handleGoogleAuth,handleGoogleCallback} from "../controllers/auth.controller.js";
import authMiddleware from "../middlewares/authMIddleware.js";
import { uploadAvatar } from "../config/cloudinary.config.js";


const router = express.Router();


router.post("/register", registerUser);
router.post("/login",loginUser);
router.post("/logout",handleLogout);
router.get("/me",authMiddleware,getMe);
router.put("/me",authMiddleware,updateProfile);
router.put("/me/password",authMiddleware,changePassword);
router.post("/me/avatar",authMiddleware,(req, res, next) => {
    uploadAvatar.single('avatar')(req, res, (err) => {
        if (err) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(413).json({ success: false, message: 'Image too large. Maximum size is 2MB.' });
            }
            return res.status(400).json({ success: false, message: err.message || 'Upload failed.' });
        }
        next();
    });
}, uploadUserAvatar);


router.get("/sign-in",handleUserSignIn);

router.get(
    "/auth/google",
    handleGoogleAuth   
);
// explain above route

router.get(
    "/auth/google/callback",
   handleGoogleCallback
);


// router.get("/google/failure", googleAuthFailure);


export default router;