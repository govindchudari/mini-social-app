import Post from "../models/Post.js";
import User from "../models/User.js";

export const createPost = async (req, res, next) => {
  try {
    const { text } = req.body;

    if (!text?.trim() && !req.file) {
      return res.status(400).json({
        success: false,
        message: "Post must contain text or an image"
      });
    }

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const post = await Post.create({
      userId: user._id,
      username: user.username,
      text: text?.trim() || "",
      image: req.file ? `/uploads/${req.file.filename}` : ""
    });

    res.status(201).json({
      success: true,
      message: "Post created successfully",
      post
    });
  } catch (error) {
    next(error);
  }
};

export const getPosts = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = 10;
    const skip = (page - 1) * limit;

    const [posts, totalPosts] = await Promise.all([
      Post.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Post.countDocuments()
    ]);

    res.status(200).json({
      success: true,
      currentPage: page,
      totalPages: Math.ceil(totalPosts / limit),
      totalPosts,
      posts
    });
  } catch (error) {
    next(error);
  }
};


export const toggleLike = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found"
      });
    }

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const alreadyLiked = post.likes.some(
      (like) => like.userId.toString() === req.userId
    );

    if (alreadyLiked) {
      post.likes = post.likes.filter(
        (like) => like.userId.toString() !== req.userId
      );
    } else {
      post.likes.push({
        userId: user._id,
        username: user.username
      });
    }

    await post.save();

    res.status(200).json({
      success: true,
      message: alreadyLiked ? "Post unliked" : "Post liked",
      likesCount: post.likes.length,
      liked: !alreadyLiked
    });
  } catch (error) {
    next(error);
  }
};



export const addComment = async (req, res, next) => {
  try {
    const { text } = req.body;

    if (!text?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty"
      });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found"
      });
    }

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    post.comments.push({
      userId: user._id,
      username: user.username,
      text: text.trim()
    });

    await post.save();

    res.status(201).json({
      success: true,
      message: "Comment added successfully",
      comments: post.comments
    });
  } catch (error) {
    next(error);
  }
};

const findCommentById = (comments, targetId) => {
  for (const comment of comments) {
    if (comment._id.toString() === targetId) {
      return comment;
    }
    if (comment.replies?.length) {
      const found = findCommentById(comment.replies, targetId);
      if (found) return found;
    }
  }
  return null;
};

export const toggleCommentLike = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found"
      });
    }

    const comment = findCommentById(post.comments, req.params.commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found"
      });
    }

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const alreadyLiked = comment.likes.some(
      (like) => like.userId.toString() === req.userId
    );

    if (alreadyLiked) {
      comment.likes = comment.likes.filter(
        (like) => like.userId.toString() !== req.userId
      );
    } else {
      comment.likes.push({
        userId: user._id,
        username: user.username
      });
    }

    await post.save();

    res.status(200).json({
      success: true,
      message: alreadyLiked ? "Comment unliked" : "Comment liked",
      likesCount: comment.likes.length,
      liked: !alreadyLiked
    });
  } catch (error) {
    next(error);
  }
};

export const addCommentReply = async (req, res, next) => {
  try {
    const { text } = req.body;

    if (!text?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Reply cannot be empty"
      });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found"
      });
    }

    const comment = findCommentById(post.comments, req.params.commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found"
      });
    }

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    comment.replies.push({
      userId: user._id,
      username: user.username,
      text: text.trim()
    });

    await post.save();

    res.status(201).json({
      success: true,
      message: "Reply added successfully",
      replies: comment.replies
    });
  } catch (error) {
    next(error);
  }
};

export const toggleReplyLike = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found"
      });
    }

    const comment = findCommentById(post.comments, req.params.commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found"
      });
    }

    const reply = comment.replies.id(req.params.replyId);

    if (!reply) {
      return res.status(404).json({
        success: false,
        message: "Reply not found"
      });
    }

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const alreadyLiked = reply.likes.some(
      (like) => like.userId.toString() === req.userId
    );

    if (alreadyLiked) {
      reply.likes = reply.likes.filter(
        (like) => like.userId.toString() !== req.userId
      );
    } else {
      reply.likes.push({
        userId: user._id,
        username: user.username
      });
    }

    await post.save();

    res.status(200).json({
      success: true,
      message: alreadyLiked ? "Reply unliked" : "Reply liked",
      likesCount: reply.likes.length,
      liked: !alreadyLiked
    });
  } catch (error) {
    next(error);
  }
};