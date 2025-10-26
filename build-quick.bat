@echo off
chcp 65001 >nul
echo =====================================
echo AI Translation 快速打包工具
echo =====================================
echo.

echo 检查环境...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未检测到 Node.js
    echo 请先安装 Node.js: https://nodejs.org/
    pause
    exit /b 1
)

where rustc >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未检测到 Rust
    echo 请先安装 Rust: https://www.rust-lang.org/tools/install
    pause
    exit /b 1
)

echo 环境检查通过！
echo.

echo 安装依赖...
call npm install
if %errorlevel% neq 0 (
    echo 依赖安装失败
    pause
    exit /b 1
)

echo.
echo 开始打包...
call npm run tauri:build

if %errorlevel% equ 0 (
    echo.
    echo =====================================
    echo 打包完成！
    echo =====================================
    echo.
    echo 安装程序位置：
    echo   MSI: src-tauri\target\release\bundle\msi\
    echo   NSIS: src-tauri\target\release\bundle\nsis\
    echo   EXE: src-tauri\target\release\aitrans.exe
    echo.
    explorer src-tauri\target\release\bundle
) else (
    echo.
    echo 打包失败，请查看错误信息
)

pause

