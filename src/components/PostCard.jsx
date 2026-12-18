function PostCard({ post, onLike }) {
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
      <p>{post.content}</p>
      <div className="post-actions">
        <span>{post.likes} lượt thích</span>
        <button
          type="button"
          className={post.liked ? "btn-liked" : ""}
          onClick={() => onLike(post.id)}
        >
          {post.liked ? "Hủy thích" : "Thích"}
        </button>
      </div>
    </article>
  );
}

export default PostCard;
