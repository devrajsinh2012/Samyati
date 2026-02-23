import express from "express";
import {
  getSingleUser,
  getAllUsers,
  updateUser,
  deleteUser,
  toggleSavedMonument,
} from "../controllers/userController.js";
import { protect, restrictTo } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

router.get("/", protect, restrictTo("admin"), getAllUsers);
router.get("/:id", protect, getSingleUser);
router.put("/:id", protect, upload.single("photo"), updateUser);
router.delete("/:id", protect, deleteUser);
router.post("/saved/:monumentId", protect, toggleSavedMonument);

export default router;
