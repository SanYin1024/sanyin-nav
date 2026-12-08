# 三隐导航 (Sanyin Nav)

基于 **Vue 3 + Vite + Element Plus** 构建的个人网址导航系统（重构升级自 [WebStackPage](https://github.com/WebStackPage/WebStackPage.github.io)），支持三级分类、实时搜索、AI 书签整理、去重与失效扫描。

![三隐导航预览]<img width="1384" height="818" alt="image" src="https://github.com/user-attachments/assets/568f87f4-6026-4c64-8525-95be4a86fe06" />


## 核心特性

- **三级分类体系**：支持 一级 → 二级 → 三级 树形分类导航，点击左侧分类右侧即刻切换，支持一键展开/折叠全部侧边栏菜单。
- **实时搜索与最近访问**：支持快捷键 `/` 或 `Cmd/Ctrl + K` 站内实时过滤，集成外部搜索快捷跳转，独立记录最近访问书签。
- **自动 Favicon 获取**：优先读取本地图标，其余站点自动加载目标站点 Favicon，失败时平滑降级为彩色首字母徽章。
- **系统管理中心**：
  - **分类与书签管理**：可视化增删改三级分类、书签移动与 JSON 导入/导出。
  - **回收站**：删除书签支持暂存与随时恢复。
  - **外观与配色**：内置 Element Plus 常用主题色预设、自定义取色器、侧边栏风格与暗黑模式。
  - **轻量 AI 整理 (Agent)**：支持 OpenAI 兼容接口（或本地规则兜底），粘贴链接或上传书签 HTML 自动提取、去重并归类到对应三级目录。
  - **去重与失效扫描**：按规范化 URL 一键去重，支持全站并发连通性扫描。

## 快速开始

```bash
# 安装依赖
npm install

# 本地开发
npm run dev

# 生产构建（输出至 dist/）
npm run build
```

## 数据说明

默认书签数据位于 `public/data/sites-cn.json` 与 `public/data/sites-en.json`，页面内的增删改与主题设置保存在浏览器 `localStorage` 中，可通过系统管理中的「导出 / 导入」功能同步 JSON 数据。

## 开源协议

基于 MIT License，原版静态页面设计源自 [WebStackPage](https://github.com/WebStackPage/WebStackPage.github.io)。
