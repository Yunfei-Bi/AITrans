# AI Translation 自动安装和打包脚本
# 使用方法：在 PowerShell 中运行 .\install-and-build.ps1

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "AI Translation 自动安装和打包工具" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# 检查 Node.js
Write-Host "检查 Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✓ Node.js 已安装: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ 未检测到 Node.js" -ForegroundColor Red
    Write-Host "请先安装 Node.js: https://nodejs.org/" -ForegroundColor Yellow
    Write-Host "或运行: winget install OpenJS.NodeJS" -ForegroundColor Yellow
    exit 1
}

# 检查 Rust
Write-Host "检查 Rust..." -ForegroundColor Yellow
try {
    $rustVersion = rustc --version
    Write-Host "✓ Rust 已安装: $rustVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ 未检测到 Rust" -ForegroundColor Red
    Write-Host "请先安装 Rust: https://www.rust-lang.org/tools/install" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "快速安装命令:" -ForegroundColor Yellow
    Write-Host 'Invoke-WebRequest -Uri "https://win.rustup.rs/x86_64" -OutFile "$env:TEMP\rustup-init.exe"; & "$env:TEMP\rustup-init.exe" -y' -ForegroundColor Cyan
    exit 1
}

Write-Host ""
Write-Host "环境检查通过！开始安装依赖..." -ForegroundColor Green
Write-Host ""

# 安装 npm 依赖
Write-Host "安装 Node.js 依赖..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "✗ npm install 失败" -ForegroundColor Red
    exit 1
}
Write-Host "✓ 依赖安装完成" -ForegroundColor Green
Write-Host ""

# 询问用户要做什么
Write-Host "请选择操作:" -ForegroundColor Cyan
Write-Host "1. 开发模式（测试应用）" -ForegroundColor White
Write-Host "2. 打包生产版本" -ForegroundColor White
Write-Host "3. 仅安装依赖，稍后手动操作" -ForegroundColor White
Write-Host ""
$choice = Read-Host "请输入选项 (1/2/3)"

switch ($choice) {
    "1" {
        Write-Host ""
        Write-Host "启动开发模式..." -ForegroundColor Green
        Write-Host "按 Ctrl+C 可以停止" -ForegroundColor Yellow
        Write-Host ""
        npm run tauri:dev
    }
    "2" {
        Write-Host ""
        Write-Host "开始打包生产版本..." -ForegroundColor Green
        Write-Host "这可能需要 5-10 分钟，请耐心等待..." -ForegroundColor Yellow
        Write-Host ""
        npm run tauri:build
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host ""
            Write-Host "=====================================" -ForegroundColor Green
            Write-Host "打包完成！" -ForegroundColor Green
            Write-Host "=====================================" -ForegroundColor Green
            Write-Host ""
            Write-Host "安装程序位置：" -ForegroundColor Cyan
            Write-Host "  MSI: src-tauri\target\release\bundle\msi\" -ForegroundColor White
            Write-Host "  NSIS: src-tauri\target\release\bundle\nsis\" -ForegroundColor White
            Write-Host "  EXE: src-tauri\target\release\aitrans.exe" -ForegroundColor White
            Write-Host ""
            
            # 询问是否打开文件夹
            $openFolder = Read-Host "是否打开输出目录？(Y/N)"
            if ($openFolder -eq "Y" -or $openFolder -eq "y") {
                explorer "src-tauri\target\release\bundle"
            }
        } else {
            Write-Host ""
            Write-Host "打包失败，请查看错误信息" -ForegroundColor Red
        }
    }
    "3" {
        Write-Host ""
        Write-Host "依赖已安装完成！" -ForegroundColor Green
        Write-Host ""
        Write-Host "手动运行命令：" -ForegroundColor Cyan
        Write-Host "  开发模式: npm run tauri:dev" -ForegroundColor White
        Write-Host "  打包: npm run tauri:build" -ForegroundColor White
    }
    default {
        Write-Host "无效的选项" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "完成！" -ForegroundColor Green

