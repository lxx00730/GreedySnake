#!/bin/bash

# 贪吃蛇游戏 - Web版启动脚本

echo "======================================"
echo "  贪吃蛇游戏 - Web版"
echo "======================================"
echo ""

# 检查Python是否安装
if ! command -v python3 &> /dev/null; then
    echo "错误: 未找到Python3，请先安装Python3"
    exit 1
fi

# 检查是否安装了依赖
echo "检查依赖..."
if ! python3 -c "import fastapi" 2>/dev/null; then
    echo "正在安装依赖..."
    pip3 install -r requirements.txt -q
fi

echo ""
echo "正在启动后端服务..."
echo "后端地址: http://localhost:8000"
echo "API 文档: http://localhost:8000/docs"
echo "游戏页面: http://localhost:8000"
echo ""
echo "按 Ctrl+C 停止服务"
echo ""

# 启动后端服务
python3 server.py