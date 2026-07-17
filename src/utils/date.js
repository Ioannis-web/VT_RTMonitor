export function formatDateTime(value) {
  if (!value) return "-";

  try {
    return new Date(value).toLocaleString("el-GR");
  } catch {
    return value;
  }
}
