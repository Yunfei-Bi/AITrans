# AI Translation Desktop App

一个功能强大的 AI 翻译桌面应用，专为 PDF 文档翻译设计。

## ✨ 特性

- 🖥️ **跨平台桌面应用**：使用 Tauri 打包，轻量高效
- 📄 **PDF 翻译**：支持 PDF 文档的智能翻译
- 🤖 **AI 驱动**：集成先进的 AI 翻译引擎
- 🎨 **现代化界面**：基于 React + TailwindCSS 的美观 UI
- ⚡ **高性能**：使用 Vite 构建，启动快速

## 🚀 快速开始

### 用户使用

如果你只想使用这个应用：

1. 下载最新的安装包（`.msi` 或 `.exe`）
2. 双击安装
3. 启动应用

### 开发者

#### 环境要求

- Node.js 18+
- Rust 1.70+
- Windows 10/11（已测试）

#### 安装依赖

```bash
npm install
```

#### 开发模式

```bash
npm run tauri:dev
```

#### 打包应用

```bash
npm run tauri:build
```

打包后的文件位于：`src-tauri/target/release/bundle/`

## 📖 文档

- [快速打包指南](QUICK_BUILD.md) - 5分钟快速打包
- [详细构建文档](BUILD.md) - 完整的打包和配置说明
- [用户指南](USER_GUIDE.md) - 应用使用说明
- [功能列表](docs/FEATURES.md) - 完整功能列表

## 🛠️ 技术栈

### 前端
- **React 18** - UI 框架
- **TypeScript** - 类型安全
- **Vite** - 构建工具
- **TailwindCSS** - 样式框架
- **React Router** - 路由管理
- **PDF.js** - PDF 渲染

### 桌面端
- **Tauri 1.5** - 桌面应用框架（比 Electron 更轻量）
- **Rust** - 后端语言

### UI 组件
- **Radix UI** - 无障碍组件库
- **Lucide React** - 图标库
- **Sonner** - 通知提示

## 📦 项目结构

```
AITrans/
├── src/                    # React 前端源码
│   ├── components/         # UI 组件
│   ├── pages/             # 页面组件
│   ├── services/          # API 服务
│   ├── utils/             # 工具函数
│   └── main.tsx           # 应用入口
├── src-tauri/             # Tauri 后端
│   ├── src/               # Rust 源码
│   ├── icons/             # 应用图标
│   ├── Cargo.toml         # Rust 依赖
│   └── tauri.conf.json    # Tauri 配置
├── public/                # 静态资源
├── docs/                  # 文档
└── package.json           # Node.js 依赖
```

## 🐛 问题修复

### 之前"能打开但没有界面"的问题

**原因**：使用了 `BrowserRouter`，在打包后的桌面应用中无法正常工作。

**解决方案**：已改为使用 `HashRouter`，现在可以正常显示界面了。

相关修改：
- `src/App.tsx`: BrowserRouter → HashRouter
- `vite.config.ts`: base 设置为 './'（相对路径）

## 🔧 常见问题

### 如何修改窗口大小？

编辑 `src-tauri/tauri.conf.json` 中的 `windows` 配置。

### 如何更换应用图标？

替换 `src-tauri/icons/` 目录下的图标文件。

### 如何配置 API？

应用内有 API 配置对话框，或编辑配置文件。

更多问题请查看 [BUILD.md](BUILD.md) 的"常见问题解决"部分。

## 📄 许可证

根据项目许可证使用。

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 🙏 致谢

- [Tauri](https://tauri.app/) - 优秀的桌面应用框架
- [React](https://react.dev/) - UI 框架
- [Vite](https://vitejs.dev/) - 构建工具

---

Made with ❤️ by AI Translation Team

