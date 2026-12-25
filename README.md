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
生产构建：`npm run build`

## 部署到 Cloudflare Pages

仓库已加入 `wrangler.toml`，可直接使用 Cloudflare Pages 的 Git 集成部署，无需 Worker 后端。

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)。
2. 打开 **Workers & Pages → Create → Pages → Connect to Git**。
3. 选择 GitHub 仓库 `unclay/open-world-mvp`，生产分支选择 `master`。
4. 构建设置：
   - Framework preset：**Vite**
   - Build command：`npm run build`
   - Build output directory：`dist`
   - Root directory：`/`
5. 点击 **Save and Deploy**。之后推送到 `master` 会自动重新部署。

也可以在已有 Pages 项目中将 Git 仓库连接到该项目。项目配置文件：`wrangler.toml`；静态响应头：`public/_headers`。

> 首次部署需要在 Cloudflare Dashboard 中完成 GitHub 授权和项目创建；当前仓库已准备好构建配置，但尚未连接到你的 Cloudflare 账号，因此还没有可用的线上预览地址。

## 操作
- WASD / 方向键：移动
- Shift：奔跑
- Space：跳跃
- 右键拖动：旋转镜头
- 滚轮：缩放镜头

## 后续开发
接入带骨骼动画的 GLB 人物、动画状态机、落地检测、相机避障、地形 Chunk 流式加载与交互系统。

> 初始原型代码，尚未在本地执行生产构建验证。
