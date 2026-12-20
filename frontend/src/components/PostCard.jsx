import { useState } from "react";
import { Heart, MessageCircle, Send } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function CommentThread({
  item,
  user,
  replyingTo,
  setReplyingTo,
  replyText,
  setReplyText,
  loading,
  onLike,
  onReplySubmit
}) {
  const liked = item.likes?.some(
    (like) => like.userId === user?.id || like.userId?._id === user?.id
  );

  return (
    <div className="comment-thread">
      <div className="comment-item">
        <strong>{item.username}</strong>
        <span>{item.text}</span>
      </div>

      <div className="comment-actions">
        <button
          type="button"
          className={liked ? "liked" : ""}
          onClick={() => onLike(item._id)}
        >
          <Heart size={13} fill={liked ? "currentColor" : "none"} />
          {item.likes?.length || 0}
        </button>

        <button
          type="button"
          onClick={() => {
            if (replyingTo === item._id) {
              setReplyingTo(null);
            } else {
              setReplyingTo(item._id);
              setReplyText("");
            }
          }}
        >
          Reply
        </button>
      </div>

      {replyingTo === item._id && (
        <form
          className="reply-form"
          onSubmit={(e) => onReplySubmit(e, item._id)}
        >
          <input
            placeholder={`Reply to ${item.username}...`}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            autoFocus
          />
          <button disabled={loading || !replyText.trim()}>
            <Send size={14} />
          </button>
        </form>
      )}

      {item.replies?.length > 0 && (
        <div className="replies-list">
          {item.replies.map((reply, index) => (
            <CommentThread
              key={reply._id || index}
              item={reply}
              user={user}
              replyingTo={replyingTo}
              setReplyingTo={setReplyingTo}
              replyText={replyText}
              setReplyText={setReplyText}
              loading={loading}
              onLike={onLike}
              onReplySubmit={onReplySubmit}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PostCard({ post, onUpdate }) {
  const { user } = useAuth();
  const [comment, setComment] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const liked = post.likes?.some(
    (like) => like.userId === user?.id ||
      like.userId?._id === user?.id
  );

  const handleLike = async () => {
    try {
      await api.put(`/posts/${post._id}/like`);
      onUpdate();
    } catch (err) {
      setError(err.response?.data?.message || "Like failed");
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();

    if (!comment.trim()) return;

    try {
      setLoading(true);
      setError("");

      await api.post(`/posts/${post._id}/comments`, {
        text: comment
      });

      setComment("");
      onUpdate();
    } catch (err) {
      setError(err.response?.data?.message || "Comment failed");
    } finally {
      setLoading(false);
    }
  };

  const handleCommentLike = async (commentId) => {
    try {
      await api.put(`/posts/${post._id}/comments/${commentId}/like`);
      onUpdate();
    } catch (err) {
      setError(err.response?.data?.message || "Comment like failed");
    }
  };

  const handleReplySubmit = async (e, commentId) => {
    e.preventDefault();

    if (!replyText.trim()) return;

    try {
      setLoading(true);
      setError("");

      await api.post(`/posts/${post._id}/comments/${commentId}/replies`, {
        text: replyText
      });

      setReplyText("");
      setReplyingTo(null);
      onUpdate();
    } catch (err) {
      setError(err.response?.data?.message || "Reply failed");
    } finally {
      setLoading(false);
    }
  };

  const handleReplyLike = async (commentId, replyId) => {
    try {
      await api.put(
        `/posts/${post._id}/comments/${commentId}/replies/${replyId}/like`
      );
      onUpdate();
    } catch (err) {
      setError(err.response?.data?.message || "Reply like failed");
    }
  };

  const imageUrl = post.image
  ? `${import.meta.env.VITE_SERVER_URL}${post.image}`
  : null;

  return (
    <article className="post-card card">
      <div className="post-author">
        <div className="avatar">
          {post.username?.charAt(0).toUpperCase()}
        </div>
        <div>
          <strong>{post.username}</strong>
          <small>{new Date(post.createdAt).toLocaleString()}</small>
        </div>
      </div>

      {post.text && <p className="post-text">{post.text}</p>}

      {imageUrl && (
        <img className="post-image" src={imageUrl} alt="Post" />
      )}

      <div className="post-stats">
        <span>{post.likes?.length || 0} likes</span>
        <span>{post.comments?.length || 0} comments</span>
      </div>

      <div className="post-actions">
        <button
          className={liked ? "liked" : ""}
          onClick={handleLike}
        >
          <Heart size={19} fill={liked ? "currentColor" : "none"} />
          Like
        </button>

        <button onClick={() =>
          document.getElementById(`comment-${post._id}`)?.focus()
        }>
          <MessageCircle size={19} />
          Comment
        </button>
      </div>

      <div className="comments-list">
        {post.comments?.map((item, index) => (
          <CommentThread
            key={item._id || index}
            item={item}
            user={user}
            replyingTo={replyingTo}
            setReplyingTo={setReplyingTo}
            replyText={replyText}
            setReplyText={setReplyText}
            loading={loading}
            onLike={handleCommentLike}
            onReplySubmit={handleReplySubmit}
          />
        ))}
      </div>

      <form className="comment-form" onSubmit={handleComment}>
        <input
          id={`comment-${post._id}`}
          placeholder="Write a comment..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />

        <button disabled={loading || !comment.trim()}>
          <Send size={17} />
        </button>
      </form>

      {error && <p className="error">{error}</p>}
    </article>
  );
}

export default PostCard;