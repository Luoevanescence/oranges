/**
 * 将后端返回的相对路径转换为完整的可访问 URL
 * @param {string} relativePath - 后端返回的相对路径，如 "/static/pred_results/xxx.jpg"
 * @returns {string} 完整的 URL
 */
export const getFullUrl = (relativePath) => {
  if (!relativePath) return '';
  
  // 如果已经是完整 URL，直接返回
  if (relativePath.startsWith('http://') || relativePath.startsWith('https://')) {
    return relativePath;
  }
  
  // 获取 API 基础 URL
  const baseUrl = process.env.REACT_APP_API_URL || '';
  
  // 如果 baseUrl 为空或仅为 '/'，直接返回相对路径（生产环境，nginx 会代理）
  if (!baseUrl || baseUrl === '/') {
    return relativePath;
  }
  
  // 开发环境，拼接完整 URL
  // 移除 baseUrl 末尾的 / 和 relativePath 开头的 /，避免重复
  const cleanBaseUrl = baseUrl.replace(/\/$/, '');
  const cleanPath = relativePath.startsWith('/') ? relativePath : '/' + relativePath;
  
  return cleanBaseUrl + cleanPath;
};

/**
 * 获取 API 基础 URL
 * @returns {string}
 */
export const getApiBaseUrl = () => {
  return process.env.REACT_APP_API_URL || '';
};

