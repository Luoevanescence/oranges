import { useEffect, useRef, useState } from "react";
import { streamFrame } from "../api/yolo";

export default function useWebcam() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [streaming, setStreaming] = useState(false);

  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ video: true })
      .then((stream) => (videoRef.current.srcObject = stream));
  }, []);

  const sendFrame = async () => {
    if (!streaming) return;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    canvas.toBlob(async (blob) => {
      const fd = new FormData();
      fd.append("frame", blob);
      const { data } = await streamFrame(fd);
      // TODO: 把返回的框画到 canvas
      requestAnimationFrame(sendFrame);
    }, "image/jpeg");
  };

  const start = () => {
    setStreaming(true);
    sendFrame();
  };
  const stop = () => setStreaming(false);

  return { videoRef, canvasRef, start, stop, streaming };
}