export function sanitizeText(value) {
  if (typeof value !== "string") return "";

  return value
    .replace(/<[^>]*>/g, "") // Loại bỏ thẻ HTML như <b>...</b>, <script>...
    .replace(/\s+/g, " ")     // Gộp nhiều khoảng trắng / xuống dòng thành 1 dấu cách
    .trim();                  // Cắt khoảng trắng dư ở đầu và cuối
}
