# 项目结构说明

## 📁 完整目录结构

```
AITrans/
│
├── 📄 开始打包.txt           ← 【从这里开始】快速打包指南
├── 📄 install-and-build.ps1  ← 自动化安装和打包脚本
├── 📄 build-quick.bat        ← 快速打包批处理脚本
│
├── 📚 文档
│   ├── README.md             ← 项目主文档
│   ├── QUICK_BUILD.md        ← 5分钟快速指南
│   ├── BUILD.md              ← 详细构建文档
│   ├── CHANGES.md            ← 变更说明
│   └── PROJECT_STRUCTURE.md  ← 本文件
│
├── ⚙️ 配置文件
│   ├── package.json          ← NPM 依赖和脚本
│   ├── vite.config.ts        ← Vite 构建配置（已配置相对路径）
│   ├── tsconfig.json         ← TypeScript 配置
│   ├── tailwind.config.js    ← TailwindCSS 配置
│   ├── postcss.config.js     ← PostCSS 配置
│   ├── index.html            ← HTML 入口
│   └── .gitignore            ← Git 忽略规则
│
├── 🎨 前端源码 (src/)
│   ├── main.tsx              ← 应用入口
│   ├── App.tsx               ← 主组件（已修复：HashRouter）
│   ├── routes.tsx            ← 路由配置
│   ├── index.css             ← 全局样式
│   │
│   ├── 📁 components/        ← UI 组件
│   │   ├── PDFViewer.tsx     ← PDF 查看器
│   │   ├── ChatPanel.tsx     ← 聊天面板
│   │   ├── ui/               ← UI 组件库（Radix UI）
│   │   └── ...
│   │
│   ├── 📁 pages/             ← 页面组件
│   │   └── PDFTranslator.tsx ← PDF 翻译页面
│   │
│   ├── 📁 services/          ← API 服务
│   │   ├── api.ts            ← API 调用
│   │   └── chat.ts           ← 聊天服务
│   │
│   ├── 📁 utils/             ← 工具函数
│   │   ├── apiConfig.ts      ← API 配置
│   │   ├── fileParser.ts     ← 文件解析
│   │   ├── pdfUtils.ts       ← PDF 工具
│   │   └── languages.ts      ← 语言配置
│   │
│   └── 📁 hooks/             ← React Hooks
│       └── ...
│
├── 🦀 Tauri 后端 (src-tauri/)
│   ├── Cargo.toml            ← Rust 依赖配置
│   ├── tauri.conf.json       ← Tauri 应用配置
│   ├── build.rs              ← 构建脚本
│   │
│   ├── 📁 src/
│   │   └── main.rs           ← Rust 主程序
│   │
│   ├── 📁 icons/             ← 应用图标
│   │   ├── 32x32.png
│   │   ├── 128x128.png
│   │   ├── icon.ico          ← Windows 图标
│   │   └── icon.icns         ← macOS 图标
│   │
│   └── 📁 target/            ← 编译输出（打包后生成）
│       └── release/
│           ├── aitrans.exe   ← 可执行文件
│           └── bundle/       ← 安装包
│               ├── msi/      ← MSI 安装包
│               └── nsis/     ← NSIS 安装包
│
├── 🖼️ 静态资源 (public/)
│   ├── favicon.png
│   └── images/
│       └── ...
│
└── 📚 其他文档 (docs/)
    ├── USER_GUIDE.md
    ├── FEATURES.md
    └── ...
```

## 🎯 关键文件说明

### 🚀 快速开始文件

| 文件 | 用途 | 使用方法 |
|------|------|----------|
| `开始打包.txt` | 最简单的说明 | 直接打开阅读 |
| `install-and-build.ps1` | 自动化脚本 | 右键 → 使用 PowerShell 运行 |
| `build-quick.bat` | 批处理脚本 | 双击运行 |

### ⚙️ 核心配置文件

| 文件 | 作用 | 关键配置 |
|------|------|----------|
| `package.json` | 项目依赖 | 包含所有 npm 包和脚本命令 |
| `vite.config.ts` | 构建配置 | `base: './'` - 使用相对路径 |
| `src/App.tsx` | 路由配置 | `HashRouter` - 修复界面问题 |
| `src-tauri/tauri.conf.json` | 应用配置 | 窗口大小、权限、图标等 |
| `src-tauri/Cargo.toml` | Rust 依赖 | Tauri 版本和功能 |

### 📝 文档文件

| 文档 | 适合人群 | 内容 |
|------|----------|------|
| `开始打包.txt` | 所有人 | 最简单的快速指南 |
| `QUICK_BUILD.md` | 新手 | 5分钟快速打包 |
| `BUILD.md` | 开发者 | 完整的构建和配置说明 |
| `CHANGES.md` | 技术人员 | 详细的变更说明 |
| `README.md` | 所有人 | 项目概述 |

## 🔄 工作流程

### 开发流程
```
编辑代码 → npm run tauri:dev → 实时预览 → 继续开发
```

### 打包流程
```
代码完成 → npm run tauri:build → 生成安装包 → 分发给用户
```

## 📦 打包产物位置

打包完成后，找到这些文件：

```
src-tauri/target/release/bundle/
├── msi/
│   └── AI Translation_1.0.0_x64_zh-CN.msi   ← MSI 安装包
│
└── nsis/
    └── AI Translation_1.0.0_x64-setup.exe   ← NSIS 安装包

src-tauri/target/release/
└── aitrans.exe                               ← 独立可执行文件
```

## 🎨 技术架构

```
┌─────────────────────────────────────┐
│         Windows 桌面应用              │
├─────────────────────────────────────┤
│                                     │
│  ┌──────────────────────────────┐  │
│  │      React 前端界面           │  │
│  │  (Vite + TypeScript + React)  │  │
│  │                              │  │
│  │  - PDF 查看和翻译            │  │
│  │  - AI 聊天界面               │  │
│  │  - 文件管理                  │  │
│  └──────────────────────────────┘  │
│               ↕                     │
│  ┌──────────────────────────────┐  │
│  │       Tauri 桥接层            │  │
│  │    (JavaScript ↔ Rust)       │  │
│  └──────────────────────────────┘  │
│               ↕                     │
│  ┌──────────────────────────────┐  │
│  │      Rust 后端                │  │
│  │  (系统调用、文件操作)          │  │
│  └──────────────────────────────┘  │
│                                     │
├─────────────────────────────────────┤
│         Windows WebView2            │
└─────────────────────────────────────┘
```

## 🔧 NPM 脚本命令

| 命令 | 功能 | 何时使用 |
|------|------|----------|
| `npm install` | 安装依赖 | 首次使用或更新依赖 |
| `npm run dev` | 网页开发模式 | 开发前端界面 |
| `npm run build` | 构建网页版 | 生成静态网页 |
| `npm run tauri:dev` | 桌面开发模式 | 测试桌面应用 |
| `npm run tauri:build` | 打包桌面应用 | 生成安装包 |

## 📊 文件大小对比

### 源代码
- React 前端代码：~2 MB
- Rust 后端代码：~10 KB
- 配置文件：~50 KB

### 打包后
- 可执行文件：~4-8 MB
- 安装包：~5-10 MB

### 如果用 Electron
- 可执行文件：~100 MB+
- 安装包：~150 MB+

**Tauri 省了 95% 的空间！** 🎉

## 🎯 修改的核心问题

### 问题：界面空白
```typescript
// ❌ 之前（有问题）
import { BrowserRouter as Router } from 'react-router-dom';

// ✅ 现在（已修复）
import { HashRouter as Router } from 'react-router-dom';
```

### 为什么这样修改？

| 路由类型 | 适用场景 | 在桌面应用中 |
|----------|----------|--------------|
| BrowserRouter | 需要服务器支持 | ❌ 无法工作 |
| HashRouter | 纯客户端路由 | ✅ 完美工作 |

## 🚀 从源码到应用

```
📝 React/TypeScript 源码
    ↓
⚡ Vite 构建
    ↓
📦 静态网页文件 (HTML/CSS/JS)
    ↓
🦀 Tauri 打包
    ↓
🖥️ Windows 桌面应用
```

## 🎁 最终产物

### 给用户
- ✅ MSI 安装包（推荐）
- ✅ NSIS 安装包
- ✅ 绿色版 EXE

### 特点
- 💪 轻量（5-10 MB）
- ⚡ 快速启动
- 🔒 安全（Rust 后端）
- 🎨 美观（React 前端）

## 📚 推荐阅读顺序

1. 📄 `开始打包.txt` - 了解基本流程
2. 📄 `QUICK_BUILD.md` - 快速上手
3. 📄 `CHANGES.md` - 理解修改内容
4. 📄 `BUILD.md` - 深入学习（可选）

## 🤝 贡献指南

想要修改或扩展功能？

1. **前端修改**：编辑 `src/` 下的文件
2. **后端修改**：编辑 `src-tauri/src/` 下的文件
3. **配置修改**：编辑 `src-tauri/tauri.conf.json`
4. **样式修改**：编辑 `src/index.css` 或组件内的样式

## 🎉 总结

这个项目现在已经：
- ✅ 完整的 Tauri 桌面应用配置
- ✅ 修复了界面显示问题
- ✅ 提供了多种打包方式
- ✅ 包含详细的文档
- ✅ 自动化构建脚本

**一切准备就绪，可以开始打包了！** 🚀

