#!/bin/bash

# 安装贪吃蛇游戏依赖脚本（Web版）

echo "======================================"
echo "  安装贪吃蛇游戏依赖（Web版）"
echo "======================================"
echo ""

# 方法1: 尝试使用 apt 安装
echo "尝试使用系统包管理器安装..."

if command -v apt-get &> /dev/null; then
    echo "检测到 apt-get，尝试安装..."
    sudo apt-get update -qq
    sudo apt-get install -y python3-pip python3-venv python3-fastapi python3-uvicorn python3-pydantic python3-requests
    
    if [ $? -eq 0 ]; then
        echo "✓ 使用 apt 安装成功"
        exit 0
    fi
fi

# 方法2: 尝试使用 pip
echo ""
echo "尝试使用 pip 安装..."

if command -v pip3 &> /dev/null; then
    pip3 install -r requirements.txt
    if [ $? -eq 0 ]; then
        echo "✓ 使用 pip 安装成功"
        exit 0
    fi
fi

# 方法3: 创建虚拟环境
echo ""
echo "尝试创建虚拟环境..."
python3 -m venv venv
if [ $? -eq 0 ]; then
    source venv/bin/activate
    pip install -r requirements.txt
    deactivate
    echo "✓ 虚拟环境创建成功"
    echo "请使用以下命令启动游戏："
    echo "  source venv/bin/activate"
    echo "  python3 server.py"
    exit 0
fi

echo ""
echo "======================================"
echo "  安装失败"
echo "======================================"
echo ""
echo "请手动安装依赖："
echo "  sudo apt-get install python3-pip python3-venv"
echo "  pip3 install -r requirements.txt"
echo ""
echo "或使用系统包："
echo "  sudo apt-get install python3-fastapi python3-uvicorn python3-pydantic python3-requests"
echo ""