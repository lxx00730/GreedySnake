#!/bin/bash

# 贪吃蛇游戏 - Web 版启动脚本

echo "======================================"
echo "  贪吃蛇游戏 - Web 版（前后端结合）"
echo "======================================"
echo ""

# 检查依赖
echo "检查依赖..."

# 尝试导入 FastAPI
if python3 -c "import fastapi" 2>/dev/null; then
    echo "✓ FastAPI 已安装"
else
    echo "✗ FastAPI 未安装"
    echo ""
    echo "请先安装依赖："
    echo "  sudo apt-get install python3-pip python3-venv"
    echo "  pip3 install -r requirements.txt"
    echo ""
    echo "或者使用系统包管理器："
    echo "  sudo apt-get install python3-fastapi python3-uvicorn python3-pydantic"
    echo ""
    exit 1
fi

if python3 -c "import uvicorn" 2>/dev/null; then
    echo "✓ Uvicorn 已安装"
else
    echo "✗ Uvicorn 未安装"
    exit 1
fi

echo ""
echo "所有依赖已满足！"
echo ""
echo "正在启动后端服务..."
echo "后端地址: http://localhost:8000"
echo "API 文档: http://localhost:8000/docs"
echo "游戏页面: http://localhost:8000"
echo ""

# 启动后端服务
python3 server.py