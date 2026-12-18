import { useEffect, useState } from "react";
import Header from "./components/Header";
import PostForm from "./components/PostForm";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [showFeed, setShowFeed] = useState(true);
  console.log("Render App");

  function handleAddPost({ author, topic, content }) {
    const now = new Date();
    const time = now.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newPost = {
      id: Date.now(),
      author,
      topic,
      time,
      content,
      likes: 0,
      liked: false,
    };

    setPosts((prev) => [newPost, ...prev]);
  }

  function handleToggleLike(id) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== id) return post;

        const nextLiked = !post.liked;
        return {
          ...post,
          liked: nextLiked,
          likes: nextLiked ? post.likes + 1 : Math.max(0, post.likes - 1),
        };
      })
    );
  }

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  return (
    <>
      <Header />
      <main className="page">
        <PostForm onAddPost={handleAddPost} />

        <div className="toolbar">
          <button type="button" onClick={() => setShowFeed((prev) => !prev)}>
            {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
          </button>
        </div>

        {showFeed && <NewsFeed posts={posts} onLike={handleToggleLike} />}
      </main>
      <Footer />
    </>
  );
}

export default App;
