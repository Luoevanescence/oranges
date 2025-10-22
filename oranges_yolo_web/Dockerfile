# ====== 阶段 1：编译 ======
FROM node:20.19.0-alpine AS builder
# 传递环境变量
ARG REACT_APP_API_URL
ENV REACT_APP_API_URL=$REACT_APP_API_URL

WORKDIR /app
# 国内加速（可选）
RUN npm config set registry https://registry.npmmirror.com
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# ====== 阶段 2：部署 ======
FROM nginx:alpine
# ① 静态文件
COPY --from=builder /app/build /usr/share/nginx/html
# ② 解决 React-Router 刷新 404（如不用可注释）
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx","-g","daemon off;"]