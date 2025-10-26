# 桌面应用打包指南

## 概述

本应用基于Web技术栈（React + TypeScript + Vite）开发，可以通过Electron或Tauri打包成跨平台桌面应用，支持Windows、macOS和Linux系统。

## 方案选择

### 方案一：Electron（推荐）

**优点：**
- 成熟稳定，社区活跃
- 文档完善，生态丰富
- 支持所有主流操作系统
- 开发体验好，调试方便

**缺点：**
- 应用体积较大（~100MB+）
- 内存占用相对较高

### 方案二：Tauri

**优点：**
- 应用体积小（~10MB）
- 内存占用低
- 性能优秀
- 安全性高

**缺点：**
- 相对较新，生态不如Electron成熟
- 需要安装Rust环境

## 使用Electron打包（推荐方案）

### 1. 安装依赖

```bash
# 安装Electron相关依赖
pnpm add -D electron electron-builder concurrently wait-on cross-env

# 或使用npm
npm install --save-dev electron electron-builder concurrently wait-on cross-env
```

### 2. 创建Electron主进程文件

创建 `electron/main.js`：

```javascript
const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');
const isDev = process.env.NODE_ENV === 'development';

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 768,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, '../public/favicon.png'),
    title: '多语种PDF翻译应用'
  });

  // 创建菜单
  const template = [
    {
      label: '文件',
      submenu: [
        {
          label: '打开PDF文件',
          accelerator: 'CmdOrCtrl+O',
          click: () => {
            mainWindow.webContents.send('open-file');
          }
        },
        { type: 'separator' },
        {
          label: '退出',
          accelerator: 'CmdOrCtrl+Q',
          click: () => {
            app.quit();
          }
        }
      ]
    },
    {
      label: '编辑',
      submenu: [
        { label: '撤销', accelerator: 'CmdOrCtrl+Z', role: 'undo' },
        { label: '重做', accelerator: 'Shift+CmdOrCtrl+Z', role: 'redo' },
        { type: 'separator' },
        { label: '剪切', accelerator: 'CmdOrCtrl+X', role: 'cut' },
        { label: '复制', accelerator: 'CmdOrCtrl+C', role: 'copy' },
        { label: '粘贴', accelerator: 'CmdOrCtrl+V', role: 'paste' },
        { label: '全选', accelerator: 'CmdOrCtrl+A', role: 'selectAll' }
      ]
    },
    {
      label: '视图',
      submenu: [
        { label: '重新加载', accelerator: 'CmdOrCtrl+R', role: 'reload' },
        { label: '强制重新加载', accelerator: 'CmdOrCtrl+Shift+R', role: 'forceReload' },
        { label: '开发者工具', accelerator: 'CmdOrCtrl+Shift+I', role: 'toggleDevTools' },
        { type: 'separator' },
        { label: '实际大小', accelerator: 'CmdOrCtrl+0', role: 'resetZoom' },
        { label: '放大', accelerator: 'CmdOrCtrl+Plus', role: 'zoomIn' },
        { label: '缩小', accelerator: 'CmdOrCtrl+-', role: 'zoomOut' },
        { type: 'separator' },
        { label: '全屏', accelerator: 'F11', role: 'togglefullscreen' }
      ]
    },
    {
      label: '帮助',
      submenu: [
        {
          label: '关于',
          click: () => {
            mainWindow.webContents.send('show-about');
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);

  // 加载应用
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
```

### 3. 创建预加载脚本

创建 `electron/preload.js`：

```javascript
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  onOpenFile: (callback) => ipcRenderer.on('open-file', callback),
  onShowAbout: (callback) => ipcRenderer.on('show-about', callback)
});
```

### 4. 更新package.json

在 `package.json` 中添加以下配置：

```json
{
  "main": "electron/main.js",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "electron:dev": "concurrently \"cross-env NODE_ENV=development vite\" \"wait-on http://localhost:5173 && cross-env NODE_ENV=development electron .\"",
    "electron:build": "npm run build && electron-builder"
  },
  "build": {
    "appId": "com.pdftranslator.app",
    "productName": "多语种PDF翻译应用",
    "directories": {
      "output": "release"
    },
    "files": [
      "dist/**/*",
      "electron/**/*",
      "package.json"
    ],
    "mac": {
      "target": ["dmg", "zip"],
      "icon": "public/favicon.png",
      "category": "public.app-category.productivity"
    },
    "win": {
      "target": ["nsis", "portable"],
      "icon": "public/favicon.png"
    },
    "linux": {
      "target": ["AppImage", "deb", "rpm"],
      "icon": "public/favicon.png",
      "category": "Office"
    },
    "nsis": {
      "oneClick": false,
      "allowToChangeInstallationDirectory": true,
      "createDesktopShortcut": true,
      "createStartMenuShortcut": true
    }
  }
}
```

### 5. 开发和打包

```bash
# 开发模式运行
npm run electron:dev

# 打包应用
npm run electron:build

# 打包后的文件在 release 目录中
```

## 使用Tauri打包（轻量级方案）

### 1. 安装Rust环境

访问 https://www.rust-lang.org/tools/install 安装Rust。

### 2. 安装Tauri CLI

```bash
pnpm add -D @tauri-apps/cli
```

### 3. 初始化Tauri

```bash
pnpm tauri init
```

按照提示配置：
- App name: 多语种PDF翻译应用
- Window title: 多语种PDF翻译应用
- Web assets location: ../dist
- Dev server URL: http://localhost:5173
- Dev server command: pnpm dev
- Build command: pnpm build

### 4. 配置Tauri

编辑 `src-tauri/tauri.conf.json`：

```json
{
  "build": {
    "beforeDevCommand": "pnpm dev",
    "beforeBuildCommand": "pnpm build",
    "devPath": "http://localhost:5173",
    "distDir": "../dist"
  },
  "package": {
    "productName": "多语种PDF翻译应用",
    "version": "1.0.0"
  },
  "tauri": {
    "allowlist": {
      "all": false,
      "fs": {
        "all": true,
        "scope": ["$APPDATA/*", "$RESOURCE/*"]
      },
      "dialog": {
        "all": true
      },
      "shell": {
        "all": false
      }
    },
    "windows": [
      {
        "title": "多语种PDF翻译应用",
        "width": 1400,
        "height": 900,
        "minWidth": 1024,
        "minHeight": 768,
        "resizable": true,
        "fullscreen": false
      }
    ]
  }
}
```

### 5. 开发和打包

```bash
# 开发模式运行
pnpm tauri dev

# 打包应用
pnpm tauri build

# 打包后的文件在 src-tauri/target/release/bundle 目录中
```

## 打包后的应用特性

### Windows
- 安装包格式：.exe (NSIS安装程序)
- 便携版：.exe (免安装)
- 支持开始菜单快捷方式
- 支持桌面快捷方式

### macOS
- 安装包格式：.dmg
- 压缩包：.zip
- 支持拖拽安装
- 支持Dock图标

### Linux
- AppImage：通用格式，无需安装
- .deb：Debian/Ubuntu系统
- .rpm：RedHat/Fedora系统
- 支持应用菜单集成

## 应用图标

建议准备以下尺寸的图标：

- **Windows**: 256x256 .ico 文件
- **macOS**: 1024x1024 .icns 文件
- **Linux**: 512x512 .png 文件

可以使用在线工具转换：
- https://www.icoconverter.com/
- https://cloudconvert.com/

## 代码签名（可选）

### Windows
需要购买代码签名证书，使用 `electron-builder` 配置：

```json
{
  "win": {
    "certificateFile": "path/to/cert.pfx",
    "certificatePassword": "password"
  }
}
```

### macOS
需要Apple Developer账号，配置：

```json
{
  "mac": {
    "identity": "Developer ID Application: Your Name (TEAM_ID)"
  }
}
```

## 自动更新（可选）

使用 `electron-updater` 实现自动更新：

```bash
pnpm add electron-updater
```

在主进程中配置：

```javascript
const { autoUpdater } = require('electron-updater');

app.whenReady().then(() => {
  autoUpdater.checkForUpdatesAndNotify();
});
```

## 常见问题

### Q: 打包后应用体积很大怎么办？
A: 
- 使用Tauri代替Electron可以大幅减小体积
- 优化依赖，移除不必要的包
- 使用代码分割和懒加载

### Q: 如何调试打包后的应用？
A: 
- Electron: 在菜单中打开开发者工具
- Tauri: 使用 `pnpm tauri dev` 开发模式

### Q: 如何处理跨域问题？
A: 
- 桌面应用不受浏览器同源策略限制
- 可以直接访问本地文件系统

### Q: 如何访问本地文件？
A: 
- Electron: 使用 Node.js fs 模块
- Tauri: 使用 Tauri 的 fs API

## 发布应用

### GitHub Releases
1. 在GitHub创建Release
2. 上传打包后的安装包
3. 编写更新日志

### 应用商店
- **Microsoft Store**: 提交Windows应用
- **Mac App Store**: 提交macOS应用
- **Snap Store**: 提交Linux应用

## 参考资源

- [Electron官方文档](https://www.electronjs.org/docs)
- [Electron Builder文档](https://www.electron.build/)
- [Tauri官方文档](https://tauri.app/)
- [Vite官方文档](https://vitejs.dev/)

## 技术支持

如需帮助，请参考：
- Electron Discord社区
- Tauri Discord社区
- GitHub Issues
