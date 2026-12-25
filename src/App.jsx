import { useCallback, useEffect, useRef, useState } from "react";
import Header from "./components/Header";
import PostForm from "./components/PostForm";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";
import { getPosts, sendPost } from "./services/postService";

const TOPICS = ["Tất cả", "Học tập", "Công nghệ", "Chia sẻ", "React", "UI/UX"];

function App() {
  const [posts, setPosts] = useState(() =>
    initialPosts.map((post) => ({ ...post, source: post.source || "local" }))
  );
  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [likedOnly, setLikedOnly] = useState(false);

  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  const reloadControllerRef = useRef(null);

  const fetchAndMergeApiPosts = useCallback(async (signal, isReload = false) => {
    try {
      if (isReload) {
        setReloading(true);
      } else {
        setLoading(true);
      }
      setError("");

      const apiPosts = await getPosts(signal);

      setPosts((current) => {
        const existingIds = new Set(current.map((item) => item.id));
        const uniqueApiPosts = apiPosts.filter((item) => !existingIds.has(item.id));
        return [...current, ...uniqueApiPosts];
      });
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(err.message);
      }
    } finally {
      if (!signal?.aborted) {
        if (isReload) {
          setReloading(false);
        } else {
          setLoading(false);
        }
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadInitialPosts() {
      try {
        setError("");
        const apiPosts = await getPosts(controller.signal);
        setPosts((current) => {
          const existingIds = new Set(current.map((item) => item.id));
          const uniqueApiPosts = apiPosts.filter((item) => !existingIds.has(item.id));
          return [...current, ...uniqueApiPosts];
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadInitialPosts();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    document.title = `Letters Social Mini - ${posts.length} bài viết`;
  }, [posts.length]);

  function handleReloadApi() {
    reloadControllerRef.current?.abort();
    const controller = new AbortController();
    reloadControllerRef.current = controller;
    fetchAndMergeApiPosts(controller.signal, true);
  }

  function handleLike(id) {
    setPosts((current) =>
      current.map((post) =>
        post.id === id
          ? {
            ...post,
            liked: !post.liked,
            likes: Math.max(0, post.likes + (post.liked ? -1 : 1)),
          }
          : post
      )
    );
  }

  function handleAddComment(postId, commentText) {
    const cleanText = commentText.trim();
    if (!cleanText) return;

    const now = new Date();
    const time = now.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newComment = {
      id: `cmt-${Date.now()}`,
      author: "Bạn",
      text: cleanText,
      time,
    };

    setPosts((current) =>
      current.map((post) =>
        post.id === postId
          ? {
            ...post,
            comments: [...(post.comments || []), newComment],
          }
          : post
      )
    );
  }

    function handleDeleteComment(postId, commentId) {
    setPosts((current) =>
      current.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: (post.comments || []).filter(
                (comment) => comment.id !== commentId
              ),
            }
          : post
      )
    );
  }


  async function handleAddPost(newPost) {
    try {
      setSending(true);
      setSendError("");

      await sendPost(newPost);

      const now = new Date();
      const time = now.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      });

      const localPost = {
        id: `local-${Date.now()}`,
        ...newPost,
        time,
        likes: 0,
        liked: false,
        comments: [],
        source: "local",
      };

      setPosts((current) => [localPost, ...current]);
      setShowForm(false);
      setShowFeed(true);
      setSelectedTopic("Tất cả");
      setLikedOnly(false);
    } catch (err) {
      setSendError(err.message);
      throw err;
    } finally {
      setSending(false);
    }
  }

  function handleClearFilters() {
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
  }

  const filteredPosts = posts.filter(
    (post) =>
      (selectedTopic === "Tất cả" || post.topic === selectedTopic) &&
      (!likedOnly || post.liked)
  );

  const hasActiveFilter = selectedTopic !== "Tất cả" || likedOnly;
  const localCount = posts.filter((post) => post.source !== "api").length;
  const apiCount = posts.filter((post) => post.source === "api").length;

  return (
    <>
      <Header />
      <main className="page">
        <div className="toolbar">
          <button type="button" onClick={() => setShowForm((v) => !v)}>
            {showForm ? "Đóng biểu mẫu" : "Tạo bài viết"}
          </button>
          <button type="button" onClick={() => setShowFeed((v) => !v)}>
            {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={handleReloadApi}
            disabled={loading || reloading}
          >
            {reloading ? "Đang tải lại API..." : "Tải lại từ API"}
          </button>
        </div>

        {showForm && (
          <div className="form-drawer">
            {sending && <p role="status">Đang gửi bài viết...</p>}
            {sendError && (
              <p className="error-text" role="alert">
                {sendError}
              </p>
            )}
            <PostForm onAddPost={handleAddPost} />
          </div>
        )}

        <section className="filter-bar" aria-label="Bộ lọc bảng tin">
          <div className="filter-controls">
            <label htmlFor="topic-filter">Chủ đề:</label>
            <select
              id="topic-filter"
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
            >
              {TOPICS.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>

            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={likedOnly}
                onChange={(e) => setLikedOnly(e.target.checked)}
              />
              Chỉ xem bài đã thích
            </label>
          </div>

          <div className="filter-meta">
            <span>
              Đang hiển thị {filteredPosts.length}/{posts.length} bài viết
            </span>
            {localCount > 0 && <span>Cục bộ: {localCount}</span>}
            {apiCount > 0 && <span>API: {apiCount}</span>}
            {hasActiveFilter && (
              <button
                type="button"
                className="btn-secondary"
                onClick={handleClearFilters}
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
        </section>

        {loading && <p role="status">Đang tải bài viết từ API...</p>}
        {error && (
          <p className="error-text" role="alert">
            {error}. Đang dùng dữ liệu mẫu.
          </p>
        )}
        {showFeed && (
          <NewsFeed
            posts={filteredPosts}
            onLike={handleLike}
            onAddComment={handleAddComment}
            onDeleteComment={handleDeleteComment}
          />
        )}
      </main>
      <Footer />
    </>
  );
}

export default App;
