# 贪吃蛇游戏 - Web 版

一个功能丰富的贪吃蛇游戏，提供完整的 Web 网页版体验。支持多种游戏模式、难度选择、皮肤系统、道具系统、成就系统、AI 对手、Boss 战、连击系统以及在线排行榜等功能。

## 🎮 游戏特色

### 核心玩法
- **4种游戏模式**: 经典模式、竞速模式、生存模式、Boss模式
- **3种难度级别**: 简单、中等、困难（影响游戏速度和AI对手）
- **6种皮肤**: 经典、条纹、渐变、霓虹、彩虹、星空
- **在线排行榜**: 支持玩家注册、分数提交、排行榜查询
- **离线模式**: 无需网络也能玩，数据保存在本地

### 道具系统（13种）
- **加速** - 提升蛇移动速度（5秒）
- **无敌** - 不受伤害，可穿墙（3秒）
- **缩小** - 缩短蛇身（立即生效）
- **双倍积分** - 得分翻倍（10秒）
- **护盾** - 抵挡一次碰撞（15秒）
- **磁力** - 自动吸附附近食物（8秒）
- **冻结** - 冻结AI蛇（5秒）
- **幽灵** - 可穿过身体（6秒）
- **穿透** - 穿透墙壁（8秒）
- **减速** - 减慢AI蛇速度（10秒）
- **炸弹** - 放置炸弹，炸毁周围（立即）
- **时间奖励** - 增加时间（竞速模式，立即）
- **治疗** - 恢复1点血量（Boss模式，立即）

### 食物系统（3种）
- **普通食物** - 红色，+1分
- **金苹果** - 金色，+3分
- **毒苹果** - 紫色，-2分

### 成就系统（14种）
- 分数成就: 初次尝鲜(10分)、小有成就(50分)、贪吃蛇大师(100分)、传说级(200分)
- 击杀成就: 初露锋芒(1次)、猎手(10次)、屠夫(50次)
- Boss成就: Boss猎人(1次)、Boss克星(5次)
- 连击成就: 连击新手(5连击)、连击高手(10连击)
- 道具成就: 道具新手(1次)、道具大师(20次)
- 存活成就: 生存一分钟(60秒)、生存三分钟(180秒)

### AI系统
- **3种AI类型**: 攻击型、速度型、防御型
- **智能行为**: AI蛇会寻找食物、躲避障碍、围堵玩家
- **动态难度**: 根据游戏难度调整AI数量和行为

### Boss战
- **Boss蛇**: 每20分出现，具有特殊行为和毒液轨迹
- **Boss血量**: 需要多次碰撞才能击败
- **奖励**: 击败Boss后获得分数奖励和特殊效果

### 连击系统
- 快速连续吃食物积累连击数
- 连击越高，分数加成越大
- 连击倒计时3秒，超时后连击重置
- 连击时显示数字动画和加成提示

### 环境元素
- **固定墙壁** - 不可穿越的障碍物
- **传送门** - 成对出现，进入一个会从另一个出来
- **易碎地板** - 第一次踩上会碎裂，第二次会掉落
- **弹簧板** - 踩上后向前跳跃2-3格
- **冰面** - 带有滑行效果，踩上后会自动向前滑动

### 视觉效果
- 蛇眼睛动画（眨眼效果）
- 吃食物缩放动画
- AI蛇死亡爆炸粒子
- 背景星星闪烁
- 连击数字动画
- 屏幕震动效果

### 音效系统
- 10+种游戏音效
- 程序生成音效，无需外部音频文件
- 使用 Web Audio API 实现

## 🚀 快速开始

### 环境要求
- Python 3.7 或更高版本
- 现代浏览器（Chrome、Firefox、Safari、Edge）

### 安装依赖

#### Windows
```cmd
pip install -r requirements.txt
```

#### Linux/macOS
```bash
pip install -r requirements.txt
```

或使用安装脚本：
```bash
./install-deps.sh
```

### 启动游戏

#### Windows
```cmd
start.bat
```

或直接运行：
```cmd
python server.py
```

#### Linux/macOS
```bash
./start.sh
```

或直接运行：
```bash
python3 server.py
```

### 访问游戏

在浏览器中打开：
- 游戏页面: http://localhost:8000
- API 文档: http://localhost:8000/docs

## 🎯 游戏操作

### 登录页面
- 输入用户名（1-20字符，支持中文、字母、数字、下划线）
- 选择在线模式或离线模式
- 点击"开始游戏"

### 设置页面
- 选择游戏模式（经典、竞速、生存、Boss）
- 选择难度（简单、中等、困难）
- 选择皮肤（经典、条纹、渐变、霓虹、彩虹、星空）
- 点击"开始游戏"

### 游戏页面
- **方向键（↑↓←→）**: 控制蛇的移动
- **空格键 / P 键 / ESC 键**: 暂停/继续
- 点击暂停按钮可以暂停游戏
- 点击返回按钮可以返回主菜单

### 排行榜
- 查看全球玩家排行榜
- 支持按游戏模式筛选
- 显示玩家排名、分数、游戏模式、难度

## 🏗️ 项目结构

```
/mnt/d/python/item/game/
├── index.html              # Web前端HTML结构
├── style.css               # Web前端样式文件
├── game.js                 # Web前端游戏逻辑
├── effects.js              # Web前端视觉效果增强
├── server.py               # 后端服务（FastAPI）
├── requirements.txt        # Python依赖列表
├── start-web.sh            # Web版启动脚本（Linux/macOS）
├── start.sh                # 启动脚本（Linux/macOS）
├── start.bat               # 启动脚本（Windows）
├── install-deps.sh         # 依赖安装脚本
├── leaderboard.json        # 排行榜数据
├── players.json            # 玩家数据
├── js/                     # JavaScript模块化目录
│   ├── config/
│   │   ├── config.js       # 游戏配置常量
│   │   └── state.js        # 游戏状态管理
│   ├── entities/           # 实体类目录
│   └── systems/            # 系统模块目录
│       ├── particles.js    # 粒子系统
│       └── gameloop.js     # 游戏循环优化器
└── venv/                   # Python虚拟环境
```

## 🔧 技术栈

### 前端
- HTML5 - 页面结构
- CSS3 - 样式和动画
- JavaScript (ES6+) - 游戏逻辑
- Web Audio API - 音效系统
- Canvas API - 游戏渲染

### 后端
- Python 3.7+ - 编程语言
- FastAPI - Web框架
- Uvicorn - ASGI服务器
- Pydantic - 数据验证

### 数据存储
- JSON文件 - 排行榜和玩家数据
- 浏览器本地存储 - 离线模式数据

## 📦 依赖项

```
fastapi>=0.68.0
uvicorn>=0.15.0
pydantic>=1.8.0
requests>=2.26.0
```

## 🌐 API 端点

| 端点 | 方法 | 说明 |
|------|------|------|
| `/` | GET | 返回游戏首页 |
| `/api/health` | GET | 健康检查 |
| `/api/players/{username}` | GET | 获取玩家信息 |
| `/api/players` | POST | 创建或更新玩家信息 |
| `/api/leaderboard` | GET | 获取排行榜 |
| `/api/leaderboard` | POST | 提交分数 |
| `/api/achievements/{username}` | GET | 获取玩家成就 |
| `/api/achievements` | POST | 解锁/更新成就 |
| `/api/stats` | GET | 获取全局统计信息 |
| `/docs` | GET | API 文档（Swagger UI） |

## 🎨 游戏配置

### 游戏常量
- 蛇身方块大小: 20px
- 游戏画布宽度: 800px
- 游戏画布高度: 600px
- 目标帧率: 60 FPS

### 游戏速度
- 简单: 10 FPS
- 中等: 15 FPS
- 困难: 20 FPS

### 颜色配置
- 蛇身: #2ECC71（绿色）
- 蛇头: #F1C40F（黄色）
- 普通食物: #E74C3C（红色）
- 金苹果: #FFD700（金色）
- 毒苹果: #800080（紫色）
- 墙壁: #8B4513（棕色）
- 背景: #1E283C（深蓝色）

## 🔒 安全性

- 输入验证：用户名、分数、参数都经过严格验证
- CORS配置：限制允许的访问来源
- 文件锁：防止并发写入导致的数据损坏
- 错误处理：完善的异常处理和日志记录

## ⚡ 性能优化

- 粒子系统使用对象池，减少GC压力
- AI更新频率优化（每3帧更新一次）
- 分帧更新，减少计算量
- 稳定的60FPS帧率控制

## 🐛 故障排查

### 端口被占用

**Windows**:
```cmd
netstat -ano | findstr :8000
taskkill /PID <进程ID> /F
```

**Linux/macOS**:
```bash
lsof -i :8000
kill -9 <PID>
```

### 依赖安装失败

使用国内镜像源：
```bash
pip install -r requirements.txt -i https://pypi.tuna.tsinghua.edu.cn/simple
```

### 服务器无法启动

检查Python版本：
```bash
python --version
# 需要Python 3.7或更高版本
```

### 游戏页面无法访问

检查服务器状态：
```bash
curl http://localhost:8000/api/health
# 应该返回: {"status":"ok","timestamp":"..."}
```

## 📝 开发说明

### 代码风格
- Python: snake_case 函数名，CamelCase 类名
- JavaScript: camelCase 命名，ES6+ 语法
- 中文注释和文本

### 模块化设计
- 前端代码模块化（config、entities、systems）
- 前后端分离，RESTful API 设计
- 视觉效果独立在 effects.js 文件中

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

---

**享受游戏！** 🐍🎮

**版本**: 2.0  
**最后更新**: 2026-02-03