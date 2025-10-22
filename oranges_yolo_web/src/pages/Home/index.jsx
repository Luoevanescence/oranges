import { useState } from "react";
import { motion } from "framer-motion";
import ImageDetect from "../ImageDetect";
import VideoDetect from "../VideoDetect";
import WebcamDetect from "../WebcamDetect";
import styles from "./Home.module.scss";

// 封装单个文字的跳动动画组件（核心：实现随机跳动+循环）
const BouncingChar = ({ char, delay }) => {
  return (
    <motion.span
      // 初始状态：默认位置+半透明
      initial={{ y: 0, opacity: 0.8 }}
      // 动画状态：上下跳动+透明度微变（模拟“跳动感”）
      animate={{
        y: [0, -8, 0, -4, 0], // 跳动轨迹：上跳8px→回正→上跳4px→回正（更自然）
        opacity: [0.95, 1, 0.95, 1, 0.95], // 透明度伴随跳动轻微变化
      }}
      // 动画配置：循环+延迟+柔和曲线
      transition={{
        duration: 1.2, // 单个文字跳动时长
        repeat: Infinity, // 无限循环
        repeatType: "loop", // 循环类型：重复播放
        delay: delay * 0.1, // 每个文字延迟启动（0.1s递增），避免同步
        ease: "easeInOut", // 动画曲线：柔和的进出，避免生硬
      }}
    >
      {char}
    </motion.span>
  );
};

const tabs = {
  image: <ImageDetect />,
  video: <VideoDetect />,
  webcam: <WebcamDetect />,
};

export default function Home() {
  const [mode, setMode] = useState("image");
  // 标题文字（明确业务场景：柑橘病虫检测）
  const titleText = "YOLOv8 AI 柑橘病虫 检测平台";

  return (
    <div className={styles["home-container"]}>
      {/* 优化后的标题：整体入场动画+单个文字跳动 */}
      <motion.h1
        // 标题整体入场动画（初始从上方滑入）
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className={styles["neon-title"]}
      >
        {/* 遍历标题文字，生成带延迟的跳动文字 */}
        {titleText.split("").map((char, index) => (
          <BouncingChar key={index} char={char} delay={index} />
        ))}
      </motion.h1>

      {/* 下方tab栏、内容区代码不变 */}
      <div className={styles["tab-bar"]}>
        {Object.keys(tabs).map((k) => (
          <button
            key={k}
            className={`${styles["tab-btn"]} ${mode === k ? styles.active : ""}`}
            onClick={() => setMode(k)}
          >
            {k === "image" ? "图片" : k === "video" ? "视频" : "实时摄像头"}
          </button>
        ))}
      </div>

      <motion.div
        key={mode}
        initial={{ opacity: 0, x: 100 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -100 }}
        transition={{ duration: 0.3 }}
        className={[styles["content-card"], styles.glass].join(" ")}
      >
        {tabs[mode]}
      </motion.div>
    </div>
  );
}