import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

  const [showMap, setShowMap] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [attachedLocation, setAttachedLocation] = useState(null);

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

  useEffect(() => {
    return () => {
      reloadControllerRef.current?.abort();
    };
  }, []);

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
        ...(attachedLocation ? { location: attachedLocation } : {}),
      };
      setPosts((current) => [localPost, ...current]);
      setAttachedLocation(null);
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

  // Bảng xếp hạng Top người có nhiều lượt thích nhất (gộp theo tác giả)
  const topAuthors = useMemo(() => {
    const map = new Map();
    posts.forEach((post) => {
      const currentLikes = map.get(post.author) || 0;
      map.set(post.author, currentLikes + (post.likes || 0));
    });
    return Array.from(map.entries())
      .map(([author, totalLikes]) => ({ author, totalLikes }))
      .sort((a, b) => b.totalLikes - a.totalLikes)
      .slice(0, 5);
  }, [posts]);

  const hasActiveFilter = selectedTopic !== "Tất cả" || likedOnly;
  const localCount = posts.filter((post) => post.source !== "api").length;
  const apiCount = posts.filter((post) => post.source === "api").length;

  return (
    <>
      <Header />
      <main className="page app-layout">
        {/* Cột trái: Form đăng bài + Bảng tin */}
        <div className="main-column">
          {showForm && (
            <div className="form-drawer">
              {sending && <p role="status">Đang gửi bài viết...</p>}
              {sendError && (
                <p className="error-text" role="alert">
                  {sendError}
                </p>
              )}
              {attachedLocation && (
                <div className="location-badge">
                  <span>
                    Đang đính kèm vị trí: {attachedLocation.lat.toFixed(5)},{" "}
                    {attachedLocation.lng.toFixed(5)}
                  </span>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setAttachedLocation(null)}
                  >
                    Bỏ
                  </button>
                </div>
              )}
              <PostForm onAddPost={handleAddPost} />
            </div>
          )}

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
        </div>

        {/* Cột phải: Top Like + Bảng tiện ích */}
        <aside className="sidebar-column" aria-label="Bảng xếp hạng và tiện ích">
          <section className="side-card">
            <h3>Top nhiều like nhất</h3>
            <ul className="top-authors-list">
              {topAuthors.map((item, index) => (
                <li key={item.author} className="top-author-item">
                  <span>
                    <strong>#{index + 1}</strong> {item.author}
                  </span>
                  <span className="like-pill">♥ {item.totalLikes}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="side-card">
            <h3>Tiện ích</h3>
            <div className="utility-actions">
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
              <button
                type="button"
                onClick={() => {
                  setShowMap((v) => {
                    const next = !v;
                    if (next) {
                      setTimeout(() => {
                        document.querySelector(".footer")?.scrollIntoView({ behavior: "smooth" });
                      }, 50);
                    }
                    return next;
                  });
                }}
              >
                {showMap ? "Ẩn bản đồ" : "Hiện bản đồ"}
              </button>

            </div>

            <div className="utility-filters">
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

              <div className="utility-meta">
                <span>
                  Hiển thị {filteredPosts.length}/{posts.length} bài viết
                </span>
                {localCount > 0 && <span>Cục bộ: {localCount}</span>}
                {apiCount > 0 && <span>API: {apiCount}</span>}
              </div>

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
        </aside>
      </main>

      <Footer
        showMap={showMap}
        selectedLocation={selectedLocation}
        attachedLocation={attachedLocation}
        onLocationChange={setSelectedLocation}
        onUseLocationForPost={() => {
          if (!selectedLocation) return;
          setAttachedLocation(selectedLocation);
          setShowForm(true);
        }}
        onClearAttachedLocation={() => setAttachedLocation(null)}
      />
    </>
  );
}

export default App;
