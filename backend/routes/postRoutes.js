import express from "express";
import {
  createPost,
  getPosts,
  toggleLike,
  addComment,
  toggleCommentLike,
  addCommentReply,
  toggleReplyLike
} from "../controllers/postController.js";

import protect from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", getPosts);
router.post("/", protect, upload.single("image"), createPost);

router.put("/:id/like", protect, toggleLike);
router.post("/:id/comments", protect, addComment);
router.put("/:id/comments/:commentId/like", protect, toggleCommentLike);
router.post("/:id/comments/:commentId/replies", protect, addCommentReply);
router.put("/:id/comments/:commentId/replies/:replyId/like", protect, toggleReplyLike);

export default router;