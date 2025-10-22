import axios from "axios";
const BASE = process.env.REACT_APP_API_URL; // http://172.16.59.248:8080
// 图片上传预测
export const predictImage = (formData) =>
  axios.post(`${BASE}/api/predict`, formData);
// 视频上传预测

export const predictVideo = (formData) =>
  axios.post(`${BASE}/api/predict/video`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

// 摄像头帧流式上传，后端需支持 /api/predict_stream
export const streamFrame = (formData) =>
  axios.post(`${BASE}/api/predict/stream`, formData);