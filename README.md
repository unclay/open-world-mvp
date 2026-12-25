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

## 操作
- WASD / 方向键：移动
- Shift：奔跑
- Space：跳跃
- 右键拖动：旋转镜头
- 滚轮：缩放镜头

## 后续开发
接入带骨骼动画的 GLB 人物、动画状态机、落地检测、相机避障、地形 Chunk 流式加载与交互系统。

> 初始原型代码，尚未在本地执行生产构建验证。
