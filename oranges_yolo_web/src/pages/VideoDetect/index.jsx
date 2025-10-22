// VideoDetect/index.jsx
import { useState } from "react";
import { predictVideo } from "../../api/yolo";
import { getFullUrl } from "../../utils/url";
import Loader from "../../components/Loader";
// 关键修改1：将模块化SCSS导入为样式对象（而非仅导入文件）
import styles from "./VideoDetect.module.scss";

export default function VideoDetect() {
  const [src, setSrc] = useState("");
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);

  const upload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setLoading(true);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const { data } = await predictVideo(fd);
      // 使用工具函数转换 URL
      const videoUrl = getFullUrl(data.video_url);
      console.log("视频地址：", videoUrl);
      setSrc(videoUrl);
      setList(data.predictions);
    } finally {
      setLoading(false);
    }
  };

  return (
    // 关键修改2：通过样式对象引用短横线类名（styles["detect-box"]）
    <div className={styles["detect-box"]}>
      {/* 关键修改3：引用.upload-btn类名 */}
      <label className={styles["upload-btn"]}>
        <input type="file" accept="video/*" hidden onChange={upload} />
        {loading ? <Loader /> : "选择视频"}
      </label>
      {/* 关键修改4：修复视频标签属性错误（controls后漏写className）+ 引用.show-video类名 */}
      {/* <video 
        src="http://172.16.59.248:8080/static/video_results/fast_pred_vid_20251016_102632_024ef49c24e24f2e98c1e4bd98e1a56d.mp4" 
        controls 
        className={styles["show-video"]}
      /> */}
      {/* 关键修改5：引用.video-url-debug类名 */}
      {/* {src && <p className={styles["video-url-debug"]}>视频地址：{src}</p>} */}
      {src && (
        // 关键修改6：引用.result类名
        <div className={styles.result}>
          {/* 关键修改7：引用.show-video类名 */}
          <video src={src} controls className={styles["show-video"]}/>
          
          {/* 若启用列表，需按相同方式修改类名引用（示例） */}
          {/* <ul className={styles["pred-list"]}>
            {list.map((p, i) => (
              <li key={i} className={styles["pred-item"]}>
                <span className={styles.label}>{p.class_name}</span>
                <span className={styles.conf}>{(p.confidence * 100).toFixed(1)}%</span>
              </li>
            ))}
          </ul> */}
        </div>
      )}
    </div>
  );
}