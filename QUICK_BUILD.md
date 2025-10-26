# 快速打包指南 🚀

## 一键安装所有依赖

### 步骤1：安装必要工具

**如果已安装 Node.js 和 Rust，跳到步骤2**

#### 安装 Node.js
```powershell
# 使用 winget（Windows 10/11）
winget install OpenJS.NodeJS
```

或者手动下载：https://nodejs.org/

#### 安装 Rust
```powershell
# 下载并运行 Rust 安装器
Invoke-WebRequest -Uri "https://win.rustup.rs/x86_64" -OutFile "$env:TEMP\rustup-init.exe"
& "$env:TEMP\rustup-init.exe" -y
```

或者手动下载：https://www.rust-lang.org/tools/install

**重要**：安装后重启 PowerShell！

### 步骤2：验证安装

```powershell
node --version    # 应该显示 v18+ 或更高
npm --version
rustc --version   # 应该显示版本号
cargo --version
```

### 步骤3：安装项目依赖

```powershell
cd E:\App\AITrans
npm install
```

## 打包应用

### 🔧 开发模式（测试）

```powershell
npm run tauri:dev
```

- 会打开一个桌面窗口
- 可以实时预览
- 按 Ctrl+C 停止

### 📦 打包正式版

```powershell
npm run tauri:build
```

- 需要5-10分钟
- 完成后在 `src-tauri\target\release\bundle\` 找到安装程序

### 🎯 找到打包好的文件

打包完成后，你会在这些位置找到文件：

1. **MSI 安装程序**（推荐）
   ```
   src-tauri\target\release\bundle\msi\AI Translation_1.0.0_x64_zh-CN.msi
   ```

2. **NSIS 安装程序**
   ```
   src-tauri\target\release\bundle\nsis\AI Translation_1.0.0_x64-setup.exe
   ```

3. **绿色版可执行文件**
   ```
   src-tauri\target\release\aitrans.exe
   ```

## 快速测试打包的应用

直接双击安装程序进行安装，或运行 `aitrans.exe`。

## 遇到问题？

### 界面是空白的
✅ 已修复！我们将路由从 BrowserRouter 改为 HashRouter。

### 编译失败
```powershell
# 清理并重试
cd src-tauri
cargo clean
cd ..
npm run tauri:build
```

### 依赖安装失败
```powershell
# 清理重装
rm -r node_modules
rm package-lock.json
npm install
```

### 需要 Visual Studio Build Tools
如果 Rust 编译报错，安装：
https://visualstudio.microsoft.com/visual-cpp-build-tools/

选择"Desktop development with C++"工作负载。

## 完成！

现在你可以将打包好的安装程序分享给其他人使用了！🎉

---

📚 更多详细信息请参考 `BUILD.md`

