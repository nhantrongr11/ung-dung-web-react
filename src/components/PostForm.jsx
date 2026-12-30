import { useState } from "react";

const TOPICS = ["Học tập", "Công nghệ", "Chia sẻ", "React", "UI/UX"];

function PostForm({ onAddPost }) {
  const [author, setAuthor] = useState("");
  const [topic, setTopic] = useState("Học tập");
  const [content, setContent] = useState("");
  const [image, setImage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    const cleanAuthor = author.trim();
    const cleanContent = content.trim();
    const cleanImage = image.trim();

    if (!cleanAuthor || !cleanContent) {
      setFormError("Vui lòng nhập tên người đăng và nội dung bài viết.");
      return;
    }

    try {
      setSubmitting(true);
      setFormError("");

      await onAddPost({
        author: cleanAuthor,
        topic,
        content: cleanContent,
        ...(cleanImage ? { image: cleanImage } : {}),
      });

      setAuthor("");
      setTopic("Học tập");
      setContent("");
      setImage("");
    } catch (err) {
      setFormError(err?.message || "Không thể đăng bài viết.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="post-form" onSubmit={handleSubmit}>
      <h3>Tạo bài viết mới</h3>

      {formError && (
        <p className="error-text" role="alert">
          {formError}
        </p>
      )}

      <div className="form-group">
        <label htmlFor="post-author">Tên người đăng</label>
        <input
          id="post-author"
          type="text"
          placeholder="Ví dụ: Trọng Nhân"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="post-topic">Chủ đề</label>
        <select
          id="post-topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        >
          {TOPICS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="post-content">Nội dung</label>
        <textarea
          id="post-content"
          rows={4}
          placeholder="Chia sẻ suy nghĩ, ghi chú học tập hoặc link tài liệu..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="post-image">Link ảnh đính kèm (tùy chọn)</label>
        <input
          id="post-image"
          type="url"
          placeholder="https://example.com/anh-minh-hoa.jpg"
          value={image}
          onChange={(e) => setImage(e.target.value)}
        />
        {image.trim() && (
          <img
            src={image.trim()}
            alt="Xem trước ảnh bài viết"
            className="form-image-preview"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        )}
      </div>

      <button type="submit" disabled={submitting}>
        {submitting ? "Đang đăng..." : "Đăng bài"}
      </button>
    </form>
  );
}

export default PostForm;
