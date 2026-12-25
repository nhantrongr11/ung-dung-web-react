import { useState } from "react";

function PostCard({ post, onLike, onAddComment, onDeleteComment }) {
  const [expanded, setExpanded] = useState(false);
  const isLongPost = post.content.length > 120;
  const [showComments, setShowComments] = useState(false);
  const [commentInput, setCommentInput] = useState("");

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
        <div className="post-author-wrap">
          <strong>{post.author}</strong>
          {post.topic && <span className="post-topic">#{post.topic}</span>}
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
