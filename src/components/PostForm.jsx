import { useState } from "react";
import { sanitizeText } from "../utils/sanitizeText";

const MAX_CONTENT_LENGTH = 250;
const TOPICS = ["React", "JavaScript", "CSS", "UI/UX", "Học tập"];

function PostForm({ onAddPost }) {
  const [author, setAuthor] = useState("");
  const [topic, setTopic] = useState("React");
  const [content, setContent] = useState("");
  const [errors, setErrors] = useState({});

  function handleSubmit(e) {
    e.preventDefault();

    const cleanAuthor = sanitizeText(author);
    const cleanContent = sanitizeText(content);
    const nextErrors = {};

    if (!cleanAuthor) {
      nextErrors.author = "Vui lòng nhập tên người đăng (không được để trống hoặc toàn dấu cách).";
    }

    if (!cleanContent) {
      nextErrors.content = "Vui lòng nhập nội dung bài viết (không được để trống hoặc toàn dấu cách).";
    } else if (cleanContent.length > MAX_CONTENT_LENGTH) {
      nextErrors.content = `Nội dung vượt quá giới hạn tối đa ${MAX_CONTENT_LENGTH} ký tự (hiện có ${cleanContent.length}/${MAX_CONTENT_LENGTH}).`;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onAddPost({
      author: cleanAuthor,
      topic,
      content: cleanContent,
    });

    setAuthor("");
    setTopic("React");
    setContent("");
    setErrors({});
  }

  const isOverLimit = content.length > MAX_CONTENT_LENGTH;

  return (
    <section className="post-form-card" aria-label="Tạo bài viết mới">
      <div className="form-header">
        <h2>Đăng bài viết mới</h2>
        <span className="form-hint">Tối đa {MAX_CONTENT_LENGTH} ký tự</span>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="post-author">Tên người đăng</label>
            <input
              id="post-author"
              type="text"
              placeholder="Ví dụ: Nguyễn Văn An"
              value={author}
              onChange={(e) => {
                setAuthor(e.target.value);
                if (errors.author) {
                  setErrors((prev) => ({ ...prev, author: "" }));
                }
              }}
              className={errors.author ? "input-error" : ""}
            />
            {errors.author && <p className="error-text">{errors.author}</p>}
          </div>

          <div className="form-group form-group-topic">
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
        </div>

        <div className="form-group">
          <div className="label-bar">
            <label htmlFor="post-content">Nội dung</label>
            <span className={`char-counter ${isOverLimit ? "char-over" : ""}`}>
              {content.length}/{MAX_CONTENT_LENGTH}
            </span>
          </div>
          <textarea
            id="post-content"
            rows="3"
            placeholder="Chia sẻ suy nghĩ của bạn..."
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              if (errors.content) {
                setErrors((prev) => ({ ...prev, content: "" }));
              }
            }}
            className={errors.content || isOverLimit ? "input-error" : ""}
          />
          {errors.content && <p className="error-text">{errors.content}</p>}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-submit">
            Đăng bài
          </button>
        </div>
      </form>
    </section>
  );
}

export default PostForm;
