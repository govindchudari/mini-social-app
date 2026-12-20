import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import Navbar from "../components/Navbar";
import CreatePost from "../components/CreatePost";
import PostCard from "../components/PostCard";
import api from "../services/api";

function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPosts = useCallback(async () => {
    try {
      setError("");
      const response = await api.get("/posts?page=1");
      setPosts(response.data.posts);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load posts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  return (
    <>
      <Navbar />

      <main className="feed-layout">
        <section className="feed-main">
          <div className="feed-heading">
            <div>
              <h1>Your Feed</h1>
              <p>See what's happening in your community.</p>
            </div>

            <button className="refresh-button" onClick={fetchPosts}>
              <RefreshCw size={18} />
            </button>
          </div>

          <CreatePost onPostCreated={fetchPosts} />

          {error && <p className="error">{error}</p>}

          {loading ? (
            <p className="empty-state">Loading posts...</p>
          ) : posts.length === 0 ? (
            <p className="empty-state">No posts yet. Be the first to post!</p>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onUpdate={fetchPosts}
              />
            ))
          )}
        </section>
      </main>
    </>
  );
}

export default Home;