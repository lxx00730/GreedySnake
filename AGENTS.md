# 贪吃蛇游戏 - 项目上下文文档

## 项目概述

这是一个功能丰富的贪吃蛇游戏项目，提供 Web 网页版体验。游戏具备完整的前后端架构，支持多种游戏模式、难度选择、皮肤系统、道具系统、成就系统、粒子特效、AI 对手、Boss 战、连击系统以及在线排行榜等功能。

### 核心技术栈

**Web 网页版：**
- **前端**: HTML5 + CSS3 + 原生 JavaScript (约3000行)
- **后端**: Python + FastAPI + Uvicorn
- **数据存储**: JSON 文件 (leaderboard.json, players.json)
- **跨平台**: 支持浏览器访问，CORS 跨域配置
- **架构优化**: 模块化设计，配置、状态、系统分离

### 游戏特色
- **Web网页版**: 跨平台，支持所有现代浏览器
- **4种游戏模式**: 经典模式、竞速模式、生存模式、Boss模式
- **3种难度级别**: 简单、中等、困难（影响游戏速度和AI对手）
- **6种皮肤**: 经典、条纹、渐变、霓虹、彩虹、星空
- **13种道具**: 加速、无敌、缩小、护盾、双倍积分、磁力、冻结、幽灵、穿透、减速、炸弹、时间奖励、治疗
- **3种食物类型**: 普通（红）、金苹果（3分）、毒苹果（-2分）
- **连击系统**: 快速吃食物积累连击，获得分数加成
- **14种成就**: 包括分数、击杀、Boss、连击、道具、存活等多种成就
- **3种AI蛇类型**: 攻击型、速度型、防御型、平衡型
- **Boss 战**: Boss蛇具有生命值和毒液轨迹，每20分出现
- **粒子特效**: 吃食物缩放动画、AI蛇死亡爆炸粒子、连击数字动画、背景星星闪烁
- **音效系统**: 程序生成音效，无需外部音频文件
- **环境元素**: 固定墙壁、传送门、易碎地板、弹簧板、冰面（滑行效果）
- **屏幕震动**: 碰撞时的视觉反馈
- **蛇眼睛动画**: 眨眼效果
- **在线排行榜**: 支持玩家注册、分数提交、排行榜查询
- **玩家统计**: 击杀数、道具使用数、游戏时长、最大连击
- **成就同步**: 玩家成就跨设备同步

### 安全性和性能优化
- **输入验证**: 严格的用户名、分数、参数验证
- **CORS配置**: 限制允许的访问来源
- **文件锁**: 防止并发写入导致的数据损坏
- **对象池**: 粒子系统使用对象池减少GC压力
- **更新频率控制**: AI和道具采用分帧更新优化性能
- **帧率控制**: 稳定的60FPS游戏体验

## 项目结构

```
/mnt/d/python/item/game/
├── server.py                  # 后端服务（FastAPI，约370行，带安全优化）
├── index.html                 # Web前端页面
├── game.js                    # Web前端游戏逻辑（约3000行）
├── effects.js                 # Web前端视觉效果增强（粒子系统，约144行）
├── style.css                  # Web前端样式文件
├── requirements.txt           # Python依赖列表
├── leaderboard.json           # 排行榜数据
├── players.json               # 玩家数据
├── start-web.sh               # Web版启动脚本
├── install-deps.sh            # 依赖安装脚本
├── get-pip.py                 # pip安装脚本
├── README.md                  # 项目主文档
├── WEB-README.md              # Web版详细文档
├── FIXES.md                   # 问题修复说明
├── AGENTS.md                  # 本文件（项目上下文文档）
├── js/                        # JavaScript模块化目录
│   ├── config/
│   │   ├── config.js          # 游戏配置常量
│   │   └── state.js           # 游戏状态管理
│   ├── entities/              # 实体类目录（待添加）
│   └── systems/               # 系统模块目录
│       ├── particles.js       # 粒子系统（对象池优化）
│       └── gameloop.js        # 游戏循环优化器
└── venv/                      # Python虚拟环境
```

### 关键文件说明

| 文件 | 说明 |
|------|------|
| `server.py` | FastAPI后端服务，提供排行榜、玩家管理、成就系统API，带输入验证和文件锁 |
| `index.html` | Web前端HTML结构 |
| `game.js` | Web前端游戏逻辑，包含AI、粒子系统、游戏循环 |
| `effects.js` | Web前端视觉效果增强（爆炸粒子、星星、连击动画、缩放动画） |
| `style.css` | Web前端样式，响应式设计 |
| `requirements.txt` | 项目依赖：fastapi、uvicorn、requests、pydantic |
| `leaderboard.json` | Web版排行榜数据存储（带并发控制） |
| `players.json` | Web版玩家数据存储（带并发控制） |
| `start-web.sh` | Web版启动脚本 |
| `js/config/config.js` | 游戏配置常量模块 |
| `js/config/state.js` | 游戏状态管理模块 |
| `js/systems/particles.js` | 粒子系统（对象池优化） |
| `js/systems/gameloop.js` | 游戏循环优化器（帧率控制、性能监视） |

## 构建和运行

### 环境要求
- Python 3.7 或更高版本
- Web版: FastAPI、Uvicorn、Pydantic
- 现代浏览器（Chrome、Firefox、Safari、Edge）

### 安装依赖

#### 方法 A: 使用安装脚本（推荐）
```bash
./install-deps.sh
```

#### 方法 B: 使用 pip
```bash
pip install -r requirements.txt
```

或手动安装：
```bash
pip install fastapi uvicorn requests pydantic
```

### 运行方式

#### Web版

**Linux/macOS:**
```bash
./start-web.sh
```

此脚本会：
1. 检查依赖是否已安装
2. 启动后端服务（端口8000）
3. 提供访问地址

**手动启动后端服务：**
```bash
python server.py
```
后端地址: http://localhost:8000
API文档: http://localhost:8000/docs

**访问Web版：**
在浏览器中打开 http://localhost:8000

### 游戏操作

**Web版操作：**
- 登录页面：输入用户名，选择在线模式或离线模式
- 设置页面：选择游戏模式、难度、皮肤
- 游戏页面：方向键控制，点击按钮暂停/返回
- 排行榜：查看全球玩家排行榜

## 核心类和组件

### 后端主要类

| 类名 | 位置 | 说明 |
|------|------|------|
| `PlayerCreate` | server.py ~行55 | 玩家创建数据模型（带输入验证） |
| `ScoreCreate` | server.py ~行73 | 分数提交数据模型（带输入验证） |
| `AchievementCreate` | server.py ~行89 | 成就数据模型（带输入验证） |
| `FileLock` | server.py ~行106 | 文件锁管理器，防止并发写入冲突 |
| `SecureJSONStorage` | server.py ~行125 | 安全的JSON文件存储，带并发控制 |

### 前端主要类

| 类名 | 位置 | 说明 |
|------|------|------|
| `SoundManager` | game.js ~行108 | Web Audio API 音效管理器 |
| `Particle` | game.js ~行266 | 粒子类，用于视觉特效 |
| `FoodAnimation` | game.js ~行692 | 食物缩放动画 |
| `BossSnake` | game.js ~行742 | Boss蛇类，具有生命值和毒液轨迹 |
| `AISnake` | game.js ~行921 | AI蛇类，具有三种类型行为（攻击型、速度型、防御型） |
| `ExplosionParticle` | effects.js ~行3 | 爆炸粒子（AI蛇死亡效果） |
| `StarParticle` | effects.js ~行24 | 星星粒子（背景闪烁） |
| `ComboAnimation` | effects.js ~行44 | 连击数字动画 |
| `ScaleAnimation` | effects.js ~行82 | 缩放动画粒子 |
| `ParticlePool` | js/systems/particles.js | 粒子对象池，减少GC压力 |
| `GameLoopOptimizer` | js/systems/gameloop.js | 游戏循环优化器，分帧更新 |
| `FrameRateController` | js/systems/gameloop.js | 帧率控制器 |
| `PerformanceMonitor` | js/systems/gameloop.js | 性能监视器 |

### 前端主要函数

| 函数名 | 说明 |
|--------|------|
| `checkServerStatus()` | 检查后端服务连接状态 |
| `login(username)` | 用户登录到服务器 |
| `showLeaderboard()` | 显示排行榜 |
| `initGame()` | 初始化游戏状态 |
| `gameLoop()` | 游戏主循环 |
| `update()` | 更新游戏逻辑 |
| `draw()` | 绘制游戏画面 |
| `checkAchievements()` | 检查并解锁成就 |
| `submitScore()` | 提交分数到排行榜 |
| `generateAISnake()` | 生成AI蛇（根据难度调整数量和类型） |
| `checkBossSpawn()` | 检查Boss是否应该出现 |
| `turnSnakeToFood()` | 将AI蛇死亡后转化为食物 |
| `activateItem()` | 激活道具效果 |
| `generateFood()` | 生成食物（包含3种类型） |
| `generateItem()` | 生成道具 |
| `generateWalls()` | 生成固定墙壁 |
| `generatePortals()` | 生成传送门对 |
| `generateSpringBoards()` | 生成弹簧板 |
| `generateIceFloors()` | 生成冰面 |
| `generateBrittleFloors()` | 生成易碎地板 |
| `checkLevelUp()` | 检查是否升级 |
| `updateCombo()` | 更新连击状态 |
| `triggerScreenShake()` | 触发屏幕震动 |
| `drawSnake()` | 绘制玩家蛇（含眨眼动画） |

### 后端 API 端点

| 端点 | 方法 | 说明 | 安全特性 |
|------|------|------|----------|
| `/` | GET | 返回游戏首页 | - |
| `/api/health` | GET | 健康检查 | - |
| `/api/players/{username}` | GET | 获取玩家信息 | 用户名验证 |
| `/api/players` | POST | 创建或更新玩家信息 | 输入验证、文件锁 |
| `/api/leaderboard` | GET | 获取排行榜（支持 limit 和 game_mode 参数） | 参数验证 |
| `/api/leaderboard` | POST | 提交分数 | 输入验证、文件锁 |
| `/api/achievements/{username}` | GET | 获取玩家成就 | 用户名验证 |
| `/api/achievements` | POST | 解锁/更新成就 | 输入验证、文件锁 |
| `/api/stats` | GET | 获取全局统计信息 | - |
| `/docs` | GET | API 文档（Swagger UI） | - |
| `/style.css` | GET | 返回CSS样式文件 | - |
| `/game.js` | GET | 返回游戏JS文件 | - |
| `/effects.js` | GET | 返回效果JS文件 | - |
| `/favicon.ico` | GET | 返回网站图标 | - |

## 游戏数据文件

### Web 版数据文件

#### leaderboard.json
存储排行榜数据，格式：
```json
[
  {
    "username": "player1",
    "score": 100,
    "game_mode": "classic",
    "difficulty": "中等",
    "timestamp": "2026-02-03T08:43:40.205Z"
  }
]
```
**注**: 支持离线模式，离线模式下排行榜数据保存在本地，不会提交到服务器。使用SecureJSONStorage确保并发安全。

#### players.json
存储玩家数据，格式：
```json
{
  "player1": {
    "username": "player1",
    "high_score": 100,
    "total_games": 10,
    "achievements": {
      "first_10": true,
      "first_50": false
    }
  }
}
```
**注**: 支持离线模式，离线模式下玩家数据保存在本地浏览器中。使用SecureJSONStorage确保并发安全。

## 开发约定

### 代码风格
- **Python**: snake_case 函数名，CamelCase 类名，UPPER_CASE 常量
- **JavaScript**: camelCase 命名，ES6+ 语法，模块化设计
- **中文注释和文本**: 游戏界面和注释使用中文
- **Web版架构**: 前后端分离，RESTful API 设计，模块化代码
- **效果分离**: 视觉效果代码独立在 `effects.js` 文件中
- **系统分离**: 粒子系统、游戏循环等独立在 `js/systems/` 目录

### 游戏常量

| 常量 | 值 | 说明 |
|------|-----|------|
| `BLOCK_SIZE` | 20 | 蛇身方块大小 |
| `CANVAS_WIDTH` | 800 | 游戏画布宽度 |
| `CANVAS_HEIGHT` | 600 | 游戏画布高度 |

### 游戏速度配置
```javascript
GAME_SPEEDS: {
    '简单': 10,
    '中等': 15,
    '困难': 20
}
```

### 颜色常量
定义了多种颜色：snake (#2ECC71)、snakeHead (#F1C40F)、food (#E74C3C)、goldenFood (#FFD700)、poisonFood (#800080)、wall (#8B4513)、background (#1E283C)

### 食物类型配置
```javascript
FOOD_TYPES: {
    normal: { name: '普通', color: '#E74C3C', points: 1, probability: 0.7 },
    golden: { name: '金苹果', color: '#FFD700', points: 3, probability: 0.2 },
    poison: { name: '毒苹果', color: '#800080', points: -2, probability: 0.1 }
}
```

### AI蛇类型
- **normal**: 平衡型，普通行为
- **speed**: 速度型，移动更快
- **defense**: 防御型，更谨慎
- **attack**: 攻击型，主动围堵玩家

### AI数量配置
- 简单难度: 2条AI蛇
- 中等/困难难度: 3条AI蛇

### 性能优化配置
```javascript
MAX_PARTICLES: 100,        // 最大粒子数量
COMBO_TIMEOUT: 3000,       // 连击超时时间（毫秒）
LEADERBOARD_LIMIT: 100,    // 排行榜最大记录数
```

### 更新频率控制
```javascript
// AI每3帧更新一次
thresholds.ai: 3,
// 粒子每帧更新
thresholds.particles: 1,
// 道具每30帧检查一次
thresholds.items: 30,
// 效果每帧更新
thresholds.effects: 1
```

### 皮肤系统

#### 6种皮肤
- **经典**: 纯色填充
- **条纹**: 条纹样式
- **渐变**: 渐变色
- **霓虹**: 霓虹发光效果
- **彩虹**: 彩虹渐变
- **星空**: 星空背景效果

## 游戏模式说明

### 经典模式
- 经典贪吃蛇玩法
- 无特殊限制
- 目标是尽可能吃更多食物
- 包含AI对手

### 竞速模式
- 限时挑战，60秒内吃尽可能多的食物
- 使用时间奖励道具可延长时限
- 包含AI对手

### 生存模式
- 无尽模式
- 无AI对手
- 看能坚持多久

### Boss模式
- 每20分出现一个Boss蛇
- Boss蛇具有生命值和毒液轨迹
- 击败Boss后升级并奖励
- 玩家有血量系统

## 道具系统

### 13种道具

| 道具 | 颜色 | 持续时间 | 效果 |
|------|------|----------|------|
| 加速 | 橙色 (#FFA500) | 5秒 | 蛇移动速度提升 |
| 无敌 | 青色 (#00FFFF) | 3秒 | 不受伤害，可穿墙 |
| 缩小 | 粉紫色 (#FF69B4) | 立即 | 缩短蛇身 |
| 双倍积分 | 金色 (#FFD700) | 10秒 | 得分翻倍 |
| 护盾 | 绿色 (#32CD32) | 15秒 | 抵挡一次碰撞 |
| 磁力 | 橙红色 (#FF4500) | 8秒 | 自动吸附附近食物 |
| 冻结 | 淡蓝色 (#87CEEB) | 5秒 | 冻结AI蛇 |
| 幽灵 | 紫色 (#9370DB) | 6秒 | 幽灵模式，可穿过身体 |
| 穿透 | 深粉色 (#FF1493) | 8秒 | 穿透墙壁 |
| 减速 | 蓝色 (#4169E1) | 10秒 | 减慢AI蛇速度 |
| 炸弹 | 深红色 (#DC143C) | 立即 | 放置炸弹，炸毁周围 |
| 时间奖励 | 浅绿色 (#98FB98) | 立即 | 增加时间（竞速模式） |
| 治疗 | 粉紫色 (#FF69B4) | 立即 | 恢复1点血量（Boss模式） |

## 成就系统

### 14种成就

#### 分数成就
- **初次尝鲜**: 首次吃掉10个食物
- **小有成就**: 首次吃掉50个食物
- **贪吃蛇大师**: 首次吃掉100个食物
- **传说级**: 首次吃掉200个食物

#### 击杀成就
- **初露锋芒**: 首次击杀AI蛇
- **猎手**: 击杀10条AI蛇
- **屠夫**: 击杀50条AI蛇

#### Boss成就
- **Boss猎人**: 首次击败Boss
- **Boss克星**: 击败5个Boss

#### 连击成就
- **连击新手**: 达到5连击
- **连击高手**: 达到10连击

#### 道具成就
- **道具新手**: 首次使用道具
- **道具大师**: 使用20个道具

#### 存活成就
- **生存一分钟**: 存活60秒
- **生存三分钟**: 存活180秒

## 连击系统

- 快速连续吃食物积累连击数
- 连击越高，分数加成越大
- 连击倒计时3秒，超时后连击重置
- 连击时显示数字动画和加成提示
- 连击成就：5连击和10连击

## 环境元素

### 固定墙壁
- 不可穿越的障碍物
- 随关卡数量增加

### 传送门
- 成对出现的传送装置
- 进入一个传送门会从另一个传送门出来
- A/B类型配对

### 弹簧板
- 踩上后向前跳跃2-3格
- 随关卡数量增加

### 冰面
- 带有滑行效果
- 踩上后会自动向前滑动
- 随关卡数量增加

### 易碎地板
- 踩上后会碎裂
- 第二次踩上会掉落

## 视觉效果

### 粒子系统
- **基础粒子**: 吃食物时的视觉反馈
- **爆炸粒子**: AI蛇死亡时的爆炸效果
- **星星粒子**: 背景星星闪烁效果
- **连击动画**: 连击数字飘动动画
- **缩放动画**: 食物被吃掉时的缩放效果

### 性能优化
- **对象池**: 使用ParticlePool减少GC压力
- **最大粒子数**: 限制为100个，防止性能问题
- **活跃粒子管理**: 自动回收不活跃的粒子

### 屏幕震动
- 碰撞时触发屏幕震动
- 震动强度和持续时间可配置

### 蛇眼睛动画
- 蛇头有眼睛
- 眼睛会周期性眨眼
- 眨眼时眼睛变小

### 背景效果
- 星空背景
- 星星随机闪烁

## 游戏循环优化

### 更新频率控制
- **AI更新**: 每3帧更新一次，减少计算量
- **粒子更新**: 每帧更新，保证流畅效果
- **道具生成**: 每30帧检查一次，减少随机计算
- **效果更新**: 每帧更新

### 帧率控制
- 目标帧率：60 FPS
- 自动计算帧时间
- 提供FPS监控

### 性能监视
- 实时监控FPS
- 平均帧时间统计
- 粒子数量统计
- 实体数量统计
- 绘制调用次数统计

## 故障排查

### 依赖安装失败
```bash
# 确保 Python 和 pip 已安装
python3 --version
pip3 --version

# 如果没有 pip，安装它
sudo apt-get install python3-pip python3-venv

# 然后安装依赖
pip3 install -r requirements.txt
```

### 服务器无法启动
```bash
# 检查端口是否被占用
lsof -i :8000

# 如果被占用，终止进程
kill -9 <PID>
```

### 游戏页面无法访问
```bash
# 确保服务器正在运行
curl http://localhost:8000/api/health

# 应该返回: {"status":"ok","timestamp":"..."}
```

### 输入验证错误
- 确保用户名只包含字母、数字、下划线和中文
- 用户名长度在1-20之间
- 分数不能为负数且不超过9999999
- 游戏模式必须是：classic、speed、survival、boss之一
- 难度必须是：简单、中等、困难之一

### 音效问题
- 音效使用Web Audio API程序生成，无需外部音频文件
- 确保浏览器支持Web Audio API

### 性能问题
- 粒子数量已限制为100个
- AI更新频率已优化为每3帧一次
- 如果仍有性能问题，可以降低最大粒子数量
- 检查浏览器控制台的性能监视器

## 安全性说明

### 输入验证
- **用户名验证**: 只允许字母、数字、下划线和中文，长度1-20
- **分数验证**: 不能为负数，最大9999999
- **参数验证**: 所有API参数都经过严格验证
- **特殊字符过滤**: 防止XSS和注入攻击

### CORS配置
- 限制允许的访问来源
- 支持环境变量配置
- 默认只允许localhost访问

### 数据安全
- **文件锁**: 使用fcntl防止并发写入冲突
- **原子写入**: 使用临时文件+重命名确保数据完整性
- **错误处理**: 完善的异常处理和日志记录

## 性能优化说明

### 粒子系统优化
- **对象池**: 预创建粒子对象，减少GC压力
- **最大粒子数**: 限制为100个，防止性能问题
- **自动回收**: 不活跃的粒子自动回收

### 游戏循环优化
- **分帧更新**: AI每3帧更新一次
- **帧率控制**: 稳定的60FPS
- **性能监视**: 实时监控性能指标

### 渲染优化
- **批量绘制**: 减少绘制调用次数
- **条件更新**: 只更新变化的部分

## 技术亮点

1. **Web优先架构**: 纯Web版本，跨平台支持
2. **程序化音效**: 无需外部音频文件，减小包体积
3. **智能AI**: 多类型AI蛇，Boss蛇具有复杂行为
4. **粒子系统**: 流畅的视觉特效（爆炸、星星、连击、缩放）
5. **对象池优化**: 粒子系统使用对象池，减少GC压力
6. **连击系统**: 增加游戏策略性和爽快感
7. **在线功能**: 排行榜、成就同步、玩家系统
8. **RESTful API**: 标准化后端接口设计
9. **响应式设计**: Web版支持多设备访问
10. **数据持久化**: JSON文件存储，带并发控制
11. **效果分离**: 视觉效果代码独立模块化
12. **环境多样性**: 多种环境元素增加游戏趣味性
13. **成就系统**: 14种成就增加游戏重玩价值
14. **安全性**: 输入验证、CORS配置、文件锁
15. **性能优化**: 更新频率控制、帧率控制、性能监视

---

**文档版本**: 2.0  
**最后更新**: 2026-02-03  
**项目类型**: Web网页版贪吃蛇游戏  
**技术栈**: Python (FastAPI) + JavaScript (ES6+) + HTML5 + CSS3