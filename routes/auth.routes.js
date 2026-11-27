import express from "express";

import {
  register,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
} from "../controllers/auth.controller.js";

import protect from "../middlewares/auth.middleware.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();

router.post("/register", asyncHandler(register));

// asyncHandler(register)

//          |

// async (req, res, next) => {
//   try {
//     await register(req, res, next)
//   } catch (error) {
//     next(error);
//   }
// };

router.post("/login", asyncHandler(login));

router.post("/logout", protect, asyncHandler(logout));

router.get("/me", protect, asyncHandler(getMe));

router.post("/forgot-password", asyncHandler(forgotPassword));
router.post("/reset-password", asyncHandler(resetPassword));

export default router;
