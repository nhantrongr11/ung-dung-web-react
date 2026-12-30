import { useState } from "react";

function PostCard({ post, onLike, onAddComment, onDeleteComment }) {
  const [expanded, setExpanded] = useState(false);
  const isLongPost = post.content.length > 120;
  const [showComments, setShowComments] = useState(false);
  const [commentInput, setCommentInput] = useState("");

  const avatarUrl = `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(
    post.author
  )}&backgroundColor=4f46e5,2563eb,0891b2,7c3aed,e11d48`;

  const comments = post.comments || [];

  function handleCommentSubmit(e) {
    e.preventDefault();
    if (!commentInput.trim()) return;
    onAddComment(post.id, commentInput);
    setCommentInput("");
    setShowComments(true);
  }

  console.log("Render PostCard:", post.id);

  return (
    <article className="post-card">
      <div className="post-meta">
        <div className="post-author-wrap post-author-row">
          <img
            src={post.avatar || avatarUrl}
            alt={post.author}
            className="post-avatar"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
          <div>
            <strong>{post.author}</strong>
            {post.topic && <span className="post-topic">#{post.topic}</span>}
          </div>
        </div>
        <span>{post.time}</span>
      </div>

      <p>
        {expanded || !isLongPost
          ? post.content
          : post.content.slice(0, 120) + "..."}
      </p>

      {isLongPost && (
        <button
          type="button"
          className="btn-expand"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Thu gọn" : "Xem thêm"}
        </button>
      )}

      {post.image && (
        <div className="post-image-wrap">
          <img
            src={post.image}
            alt={`Ảnh minh họa bài của ${post.author}`}
            className="post-image"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.parentElement.style.display = "none";
            }}
          />
        </div>
      )}

      {post.location && (
        <p className="post-location">
          Có vị trí đính kèm ({post.location.lat.toFixed(5)},{" "}
          {post.location.lng.toFixed(5)})
        </p>
      )}

      <div className="post-actions">
        <span>{post.likes} lượt thích</span>
        <div className="post-action-buttons">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setShowComments((v) => !v)}
          >
            Bình luận ({comments.length})
          </button>
          <button
            type="button"
            className={post.liked ? "btn-liked" : ""}
            onClick={() => onLike(post.id)}
          >
            {post.liked ? `❤️ Đã thích (${post.likes})` : `♡ Thích (${post.likes})`}
          </button>
        </div>
      </div>

      {showComments && (
        <div className="comment-section">
          {comments.length === 0 ? (
            <p className="comment-empty">Chưa có bình luận nào.</p>
          ) : (
            <ul className="comment-list">
              {comments.map((cmt) => (
                <li key={cmt.id} className="comment-item">
                  <div className="comment-meta">
                    <div className="comment-meta-left">
                      <strong>{cmt.author}</strong>
                      <span>{cmt.time}</span>
                    </div>
                    <button
                      type="button"
                      className="btn-comment-delete"
                      onClick={() => onDeleteComment?.(post.id, cmt.id)}
                      aria-label="Xóa bình luận"
                    >
                      Xóa
                    </button>
                  </div>
                  <p>{cmt.text}</p>
                </li>
              ))}
            </ul>
          )}

          <form className="comment-form" onSubmit={handleCommentSubmit}>
            <input
              type="text"
              placeholder="Viết bình luận..."
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
            />
            <button type="submit">Gửi</button>
          </form>
        </div>
      )}
    </article>
  );
}

export default PostCard;
