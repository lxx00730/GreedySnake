@echo off
chcp 65001 >nul
echo ======================================
echo   贪吃蛇游戏 - Web版
echo ======================================
echo.

REM 检查Python是否安装
python --version >nul 2>&1
if errorlevel 1 (
    echo 错误: 未找到Python，请先安装Python
    pause
    exit /b 1
)

echo 检查依赖...
pip install -r requirements.txt -q

echo.
echo 正在启动后端服务...
echo 后端地址: http://localhost:8000
echo API 文档: http://localhost:8000/docs
echo 游戏页面: http://localhost:8000
echo.
echo 按 Ctrl+C 停止服务
echo.

REM 启动后端服务
python server.py

pause