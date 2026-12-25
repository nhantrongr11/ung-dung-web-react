const API_URL = "https://jsonplaceholder.typicode.com/posts";

export async function getPosts(signal) {
  const response = await fetch(`${API_URL}?_limit=2`, { signal });
  if (!response.ok) {
    throw new Error("Không tải được bài viết");
  }

  const data = await response.json();

  const API_TOPICS = ["Công nghệ", "Học tập", "Chia sẻ", "React", "UI/UX"];

  return data.map((item, index) => ({
  id: `api-${item.id}`,
  author: `Thành viên ${item.userId} · Bài #${item.id}`,
  topic: API_TOPICS[index % API_TOPICS.length],
  time: "API",
  content: item.body,
  likes: 0,
  liked: false,
  comments: [],
  source: "api",
}));
}

export async function sendPost(post) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: post.topic,
      body: post.content,
      userId: 1,
    }),
  });

  if (!response.ok) {
    throw new Error("Gửi bài viết thất bại");
  }

  return response.json();
}
