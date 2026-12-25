# Open World MVP

浏览器端第三人称开放世界原型，基于 React、TypeScript、Three.js / React Three Fiber 与 Rapier。

## 当前功能
- 第三人称跟随相机，右键拖动自由旋转、滚轮缩放
- 相机相对 WASD / 方向键移动
- Shift 奔跑、Space 跳跃
- Rapier 刚体角色与地面碰撞
- 程序化树木、草地与小屋场景

## 本地运行
```bash
npm install
npm run dev
```

生产构建：
```bash
npm run build
```

## 部署到 Cloudflare Workers（Static Assets）

本项目是 Vite 静态前端，不需要单独的 Worker 入口文件。仓库根目录的 `wrangler.toml` 已配置将构建产物 `dist/` 作为 Workers Static Assets 部署，并启用单页应用路由回退。

首次部署：

1. 安装依赖并构建：
   ```bash
   npm install
   npm run build
   ```
2. 登录 Cloudflare：
   ```bash
   npx wrangler login
   ```
3. 部署静态资源：
   ```bash
   npx wrangler deploy
   ```

之后每次更新代码，重新执行：
```bash
npm run build
npx wrangler deploy
```

也可以在 Cloudflare Dashboard 的 Workers & Pages 中管理 Worker、绑定自定义域名和查看部署记录。首次运行 Wrangler 时，按提示确认账号与项目名称。

## 操作
- WASD / 方向键：移动
- Shift：奔跑
- Space：跳跃
- 右键拖动：旋转镜头
- 滚轮：缩放镜头

## 后续开发
接入带骨骼动画的 GLB 人物、动画状态机、落地检测、相机避障、地形 Chunk 流式加载与交互系统。

> 初始原型代码，尚未在本地执行生产构建验证。
