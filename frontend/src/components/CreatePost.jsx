import { useState } from "react";
import { ImagePlus, Send } from "lucide-react";
import api from "../services/api";

function CreatePost({ onPostCreated }) {
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!text.trim() && !image) return;

    const formData = new FormData();
    formData.append("text", text);

    if (image) {
      formData.append("image", image);
    }

    try {
      setLoading(true);
      setError("");

      await api.post("/posts", formData);

      setText("");
      setImage(null);
      e.target.reset();

      onPostCreated();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="create-post card" onSubmit={handleSubmit}>
      <h3>Create a post</h3>

      <textarea
        placeholder="What's happening today?"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      {image && <p className="selected-file">{image.name}</p>}

      {error && <p className="error">{error}</p>}

      <div className="composer-actions">
        <label className="upload-label">
          <ImagePlus size={19} />
          Add image
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0] || null)}
          />
        </label>

        <button disabled={loading || (!text.trim() && !image)}>
          <Send size={17} />
          {loading ? "Posting..." : "Post"}
        </button>
      </div>
    </form>
  );
}

export default CreatePost;