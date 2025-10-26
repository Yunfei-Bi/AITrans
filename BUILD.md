# 桌面应用打包指南

本指南将帮助你将 AI Translation 打包成 Windows 桌面应用。

## 前置要求

### 1. 安装 Node.js
- 下载并安装 Node.js 18+ 版本：https://nodejs.org/
- 验证安装：打开 PowerShell 运行 `node --version`

### 2. 安装 Rust（Tauri 需要）
- 访问：https://www.rust-lang.org/tools/install
- 下载并运行 `rustup-init.exe`
- 选择默认安装选项
- 重启终端后运行 `rustc --version` 验证安装

### 3. 安装 WebView2（通常 Windows 10/11 已包含）
- 如果没有，从这里下载：https://developer.microsoft.com/microsoft-edge/webview2/

## 安装依赖

打开 PowerShell，进入项目目录：

```powershell
cd E:\App\AITrans
npm install
```

## 开发模式（测试应用）

在开发模式下运行应用：

```powershell
npm run tauri:dev
```

这将启动一个桌面窗口，你可以实时看到修改效果。

## 打包生产版本

### 构建 Windows 安装程序

```powershell
npm run tauri:build
```

这将需要几分钟时间。完成后，安装程序位于：

```
src-tauri/target/release/bundle/msi/AI Translation_1.0.0_x64_zh-CN.msi
```

或

```
src-tauri/target/release/bundle/nsis/AI Translation_1.0.0_x64-setup.exe
```

### 绿色版（免安装）

如果只需要可执行文件，可以在这里找到：

```
src-tauri/target/release/aitrans.exe
```

注意：需要同时复制整个 release 目录，因为可能有依赖文件。

## 常见问题解决

### 问题1：打开应用但界面是空白的

**原因**：这通常是路由问题。

**解决**：我们已经将 `BrowserRouter` 改为 `HashRouter`，这个问题应该已经解决。

### 问题2：文件路径错误

**原因**：打包后的应用使用绝对路径可能会失败。

**解决**：确保 `vite.config.ts` 中 `base` 设置为 `'./'`（相对路径）。我们已经配置好了。

### 问题3：PDF 文件无法加载

**原因**：PDF.js 的 worker 文件路径问题。

**检查**：查看你的 PDF viewer 组件是否正确配置了 worker 路径。

### 问题4：Rust 编译失败

**解决方案**：
1. 确保安装了 Visual Studio Build Tools 或 Visual Studio
2. 运行：`rustup update`
3. 清理缓存：`cargo clean`（在 src-tauri 目录下）

### 问题5：依赖安装失败

**解决方案**：
```powershell
# 清理缓存
rm -r node_modules
rm package-lock.json

# 重新安装
npm install
```

## 优化建议

### 减小应用体积

1. **使用生产模式构建**（默认已启用）
2. **移除未使用的依赖**：检查 `package.json`
3. **启用代码压缩**（默认已启用）

### 提升启动速度

在 `src-tauri/Cargo.toml` 中添加：

```toml
[profile.release]
opt-level = "z"     # 优化体积
lto = true          # Link Time Optimization
codegen-units = 1   # 更好的优化
```

## 自定义配置

### 修改窗口大小

编辑 `src-tauri/tauri.conf.json`：

```json
{
  "tauri": {
    "windows": [
      {
        "width": 1200,    // 修改宽度
        "height": 800,    // 修改高度
        "minWidth": 800,  // 最小宽度
        "minHeight": 600  // 最小高度
      }
    ]
  }
}
```

### 修改应用图标

替换 `src-tauri/icons/` 目录下的图标文件。推荐使用在线工具：
- https://icon.kitchen/
- https://github.com/tauri-apps/tauri-icon

### 修改应用名称

编辑 `src-tauri/tauri.conf.json`：

```json
{
  "package": {
    "productName": "你的应用名称",
    "version": "1.0.0"
  }
}
```

## 分发应用

### 方式1：MSI 安装程序
- 位置：`src-tauri/target/release/bundle/msi/`
- 优点：标准的 Windows 安装程序
- 适合：需要安装到系统的场景

### 方式2：NSIS 安装程序
- 位置：`src-tauri/target/release/bundle/nsis/`
- 优点：更灵活的安装选项
- 适合：需要自定义安装流程

### 方式3：绿色版
- 位置：`src-tauri/target/release/`
- 打包整个 release 目录为 zip
- 优点：免安装，直接运行
- 适合：便携使用

## 更新应用

### 自动更新（需要额外配置）

Tauri 支持自动更新功能，需要：
1. 配置更新服务器
2. 在 `tauri.conf.json` 中启用 updater
3. 生成签名密钥

详见：https://tauri.app/v1/guides/distribution/updater

### 手动更新

用户重新下载并安装新版本的安装程序。

## 性能监控

开发时查看性能：

```powershell
# 启用 Rust backtrace
$env:RUST_BACKTRACE=1
npm run tauri:dev
```

## 技术支持

- Tauri 官方文档：https://tauri.app/
- Tauri Discord：https://discord.com/invite/tauri
- GitHub Issues：提交到项目仓库

## 许可证

根据你的项目许可证使用。

