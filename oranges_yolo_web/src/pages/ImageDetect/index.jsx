// ImageDetect/index.jsx
import { useState } from "react";
import { predictImage } from "../../api/yolo";
import { getFullUrl } from "../../utils/url";
import Loader from "../../components/Loader";
// 关键修改1：将模块化SCSS导入为样式对象（而非仅导入文件）
import styles from "./ImageDetect.module.scss";

export default function ImageDetect() {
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
      const { data } = await predictImage(fd);
      // 使用工具函数转换 URL
      const imageUrl = getFullUrl(data.prediction_image_url);
      console.log("图片地址：", imageUrl);
      setSrc(imageUrl);
      setList(data.predictions);
    } finally {
      setLoading(false);
    }
  };

  return (
    // 关键修改2：引用.detect-box类名（短横线类名用styles["类名"]）
    <div className={styles["detect-box"]}>
      {/* 关键修改3：引用.upload-btn类名 */}
      <label className={styles["upload-btn"]}>
        <input type="file" accept="image/*" hidden onChange={upload} />
        {loading ? <Loader /> : "选择图片"}
      </label>
      {/* 关键修改4：引用.image-url-debug类名（调试用地址显示） */}
      {/* {src && <p className={styles["image-url-debug"]}>图片地址：{src}</p>} */}
      {src && (
        // 关键修改5：引用.result类名
        <div className={styles.result}>
          {/* 关键修改6：为图片添加样式（可选，若需统一控制图片样式） */}
          <img src={src} alt="result" className={styles["result-img"]} />
          {/* 关键修改7：若启用检测结果列表，引用.pred-list及子元素类名 */}
          <ul className={styles["pred-list"]}>
            {list.map((p, i) => (
              <li key={i} className={styles["pred-item"]}>
                <span className={styles.label}>{p.class_name}</span>
                <span className={styles.conf}>{(p.confidence * 100).toFixed(1)}%</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}