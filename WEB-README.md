# 贪吃蛇游戏 - Web 版详细文档

本文档详细说明了贪吃蛇游戏 Web 版的功能、实现细节和使用方法。

## 📋 目录

- [游戏功能](#游戏功能)
- [技术架构](#技术架构)
- [游戏模式详解](#游戏模式详解)
- [道具系统详解](#道具系统详解)
- [AI系统详解](#AI系统详解)
- [环境元素详解](#环境元素详解)
- [成就系统详解](#成就系统详解)
- [API接口详解](#API接口详解)
- [性能优化](#性能优化)

## 游戏功能

### 已实现功能

#### 核心功能
- ✅ 4种游戏模式：经典、竞速、生存、Boss
- ✅ 3种难度：简单、中等、困难
- ✅ 6种皮肤：经典、条纹、渐变、霓虹、彩虹、星空
- ✅ 13种道具系统
- ✅ 3种食物类型
- ✅ 14种成就系统
- ✅ 连击系统
- ✅ 在线排行榜
- ✅ 离线模式
- ✅ 玩家统计

#### AI 系统
- ✅ 3种 AI 蛇类型：攻击型、速度型、防御型
- ✅ AI 蛇自动补充
- ✅ AI 蛇碰撞检测
- ✅ 智能寻路和行为

#### Boss 战
- ✅ Boss 蛇（每20分出现）
- ✅ Boss 毒液轨迹
- ✅ Boss 血量系统
- ✅ Boss 击败奖励

#### 环境元素
- ✅ 固定墙壁
- ✅ 传送门
- ✅ 易碎地板
- ✅ 弹簧板
- ✅ 冰面（带滑行效果）
- ⏸️ 岩浆（预留）
- ⏸️ 陷阱（预留）

#### 视觉效果
- ✅ 蛇眼睛动画（眨眼）
- ✅ 吃食物缩放动画
- ✅ AI 蛇死亡爆炸粒子
- ✅ 背景星星闪烁
- ✅ 连击数字动画
- ✅ 屏幕震动效果
- ✅ 粒子系统（对象池优化）

#### 音效系统
- ✅ 10+ 种游戏音效
- ✅ 程序生成音效（无需外部文件）
- ✅ Web Audio API 实现

#### 数据统计
- ✅ 击杀数
- ✅ 道具使用数
- ✅ 游戏时长
- ✅ 最大连击

## 技术架构

### 前端架构

#### 文件结构
```
js/
├── config/
│   ├── config.js       # 游戏配置常量
│   └── state.js        # 游戏状态管理
├── entities/           # 实体类目录
└── systems/            # 系统模块目录
    ├── particles.js    # 粒子系统
    └── gameloop.js     # 游戏循环优化器
```

#### 核心模块

**config.js** - 游戏配置
- 游戏常量（画布大小、方块大小）
- 颜色配置
- 道具类型配置
- 食物类型配置
- 成就配置
- 皮肤配置
- AI类型配置

**state.js** - 状态管理
- 游戏状态（分数、关卡、模式等）
- 玩家信息
- 道具效果状态
- 状态订阅和通知机制

**game.js** - 游戏主逻辑
- 游戏循环
- 蛇的移动和控制
- 碰撞检测
- 道具激活
- 食物生成
- AI蛇逻辑
- Boss战逻辑

**effects.js** - 视觉效果
- 粒子系统
- 动画效果
- 视觉反馈

### 后端架构

#### 技术栈
- **FastAPI**: 现代高性能Web框架
- **Uvicorn**: ASGI服务器
- **Pydantic**: 数据验证和序列化
- **JSON文件**: 数据存储

#### 核心组件

**数据模型**
- `PlayerCreate`: 玩家创建数据模型
- `ScoreCreate`: 分数提交数据模型
- `AchievementCreate`: 成就数据模型

**存储系统**
- `SecureJSONStorage`: 安全的JSON文件存储
- `FileLock`: 文件锁管理器
- 跨平台兼容（Windows/Linux/macOS）

**API端点**
- 玩家管理（创建、查询、更新）
- 排行榜（提交、查询、筛选）
- 成就系统（解锁、查询）
- 统计信息（全局统计）

### 数据流

```
用户输入 → 游戏逻辑 → 状态更新 → 视觉渲染
    ↓
API请求 → 后端验证 → 数据存储 → 响应返回
```

## 游戏模式详解

### 经典模式
- 经典贪吃蛇玩法
- 无特殊限制
- 目标是尽可能吃更多食物
- 包含AI对手
- 支持道具和成就

### 竞速模式
- 限时挑战，60秒内吃尽可能多的食物
- 使用时间奖励道具可延长时限
- 包含AI对手
- 时间到游戏结束

### 生存模式
- 无尽模式
- 无AI对手
- 看能坚持多久
- 随时间增加难度

### Boss模式
- 每20分出现一个Boss蛇
- Boss蛇具有生命值和毒液轨迹
- 玩家有血量系统（3点）
- 击败Boss后升级并奖励
- 碰到Boss毒液会扣血

## 道具系统详解

### 道具列表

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

### 道具效果实现

```javascript
// 道具激活逻辑
function activateItem(item) {
    switch (item.type) {
        case 'speed':
            gameState.activeEffects.speed = Date.now() + CONFIG.ITEM_TYPES.speed.duration;
            break;
        case 'invincible':
            gameState.activeEffects.invincible = Date.now() + CONFIG.ITEM_TYPES.invincible.duration;
            break;
        // ... 其他道具
    }
}

// 道具效果检测
function checkItemEffects() {
    const now = Date.now();
    for (const effect in gameState.activeEffects) {
        if (gameState.activeEffects[effect] < now) {
            delete gameState.activeEffects[effect];
        }
    }
}
```

## AI系统详解

### AI类型

#### 平衡型（normal）
- 速度: 1.0x
- 行为: 平衡的寻路和躲避
- 特点: 稳定的表现

#### 速度型（speed）
- 速度: 1.5x
- 行为: 激进的食物寻找
- 特点: 移动快，但容易撞墙

#### 防御型（defense）
- 速度: 0.8x
- 行为: 谨慎的移动和躲避
- 特点: 难以击杀

#### 攻击型（attack）
- 速度: 1.2x
- 行为: 主动围堵玩家
- 特点: 具有攻击性

### AI行为逻辑

```javascript
// AI移动逻辑
function updateAISnake(ai) {
    // 1. 寻找最近的食物
    const nearestFood = findNearestFood(ai);
    
    // 2. 计算移动方向
    const direction = calculateDirection(ai, nearestFood);
    
    // 3. 检查碰撞
    if (!checkCollision(ai, direction)) {
        ai.direction = direction;
    }
    
    // 4. 移动AI蛇
    moveAISnake(ai);
}
```

### AI数量配置
- 简单难度: 2条AI蛇
- 中等/困难难度: 3条AI蛇

## 环境元素详解

### 固定墙壁
- 不可穿越的障碍物
- 随关卡数量增加
- 碰撞会导致游戏结束（除非有护盾）

### 传送门
- 成对出现的传送装置
- 进入一个传送门会从另一个传送门出来
- A/B类型配对
- 可以穿墙到达

### 易碎地板
- 踩上后会碎裂
- 第二次踩上会掉落
- 碰掉落位置会死亡

### 弹簧板
- 踩上后向前跳跃2-3格
- 可以跳过障碍物
- 随关卡数量增加

### 冰面
- 带有滑行效果
- 踩上后会自动向前滑动
- 滑行方向为当前移动方向
- 遇到障碍物会停止

## 成就系统详解

### 成就列表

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

### 成就检测

```javascript
// 成就检查逻辑
function checkAchievements() {
    // 分数成就
    if (gameState.score >= 10 && !gameState.achievements.first_10) {
        unlockAchievement('first_10');
    }
    
    // 击杀成就
    if (gameState.aiKills >= 1 && !gameState.achievements.first_kill) {
        unlockAchievement('first_kill');
    }
    
    // ... 其他成就
}
```

## API接口详解

### 玩家管理

#### 获取玩家信息
```
GET /api/players/{username}
```

**响应**:
```json
{
  "username": "player1",
  "high_score": 100,
  "total_games": 10,
  "achievements": {
    "first_10": true,
    "first_50": false
  }
}
```

#### 创建/更新玩家
```
POST /api/players
Content-Type: application/json

{
  "username": "player1"
}
```

### 排行榜

#### 获取排行榜
```
GET /api/leaderboard?limit=10&game_mode=classic
```

**响应**:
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

#### 提交分数
```
POST /api/leaderboard
Content-Type: application/json

{
  "username": "player1",
  "score": 100,
  "game_mode": "classic",
  "difficulty": "中等"
}
```

### 成就系统

#### 获取玩家成就
```
GET /api/achievements/{username}
```

**响应**:
```json
{
  "username": "player1",
  "achievements": {
    "first_10": true,
    "first_50": false
  }
}
```

#### 解锁成就
```
POST /api/achievements
Content-Type: application/json

{
  "username": "player1",
  "achievement_id": "first_10"
}
```

### 统计信息

#### 获取全局统计
```
GET /api/stats
```

**响应**:
```json
{
  "total_players": 100,
  "total_games": 1000,
  "total_score": 50000
}
```

## 性能优化

### 粒子系统优化

**对象池模式**:
```javascript
class ParticlePool {
    constructor(size) {
        this.pool = [];
        for (let i = 0; i < size; i++) {
            this.pool.push(new Particle());
        }
    }
    
    get() {
        return this.pool.pop() || new Particle();
    }
    
    release(particle) {
        this.pool.push(particle);
    }
}
```

**优势**:
- 减少垃圾回收压力
- 提高粒子生成和销毁效率
- 稳定的内存使用

### 游戏循环优化

**分帧更新**:
```javascript
// 分帧更新配置
const thresholds = {
    ai: 3,         // AI每3帧更新一次
    particles: 1,  // 粒子每帧更新
    items: 30,     // 道具每30帧检查一次
    effects: 1     // 效果每帧更新
};

// 游戏循环
function gameLoop() {
    frameCount++;
    
    if (frameCount % thresholds.ai === 0) {
        updateAISnakes();
    }
    
    if (frameCount % thresholds.items === 0) {
        checkItemSpawn();
    }
    
    updateParticles();
    draw();
}
```

**优势**:
- 减少计算量
- 提高游戏流畅度
- 降低CPU使用率

### 帧率控制

```javascript
class FrameRateController {
    constructor(targetFPS) {
        this.targetFPS = targetFPS;
        this.frameTime = 1000 / targetFPS;
        this.lastTime = performance.now();
    }
    
    update(callback) {
        const now = performance.now();
        const delta = now - this.lastTime;
        
        if (delta >= this.frameTime) {
            this.lastTime = now;
            callback();
        }
    }
}
```

### 性能监视

```javascript
class PerformanceMonitor {
    constructor() {
        this.fps = 0;
        this.frameTime = 0;
        this.entityCount = 0;
        this.drawCalls = 0;
    }
    
    update() {
        // 实时监控性能指标
        this.fps = 1000 / frameTime;
        this.entityCount = countEntities();
        this.drawCalls = countDrawCalls();
    }
}
```

## 浏览器兼容性

### 支持的浏览器
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### 必需特性
- ES6+ 支持
- Web Audio API
- Canvas API
- LocalStorage

## 数据存储

### 在线模式
- 排行榜数据存储在 `leaderboard.json`
- 玩家数据存储在 `players.json`
- 使用文件锁保证并发安全

### 离线模式
- 排行榜数据存储在浏览器 LocalStorage
- 玩家数据存储在浏览器 LocalStorage
- 不需要服务器连接

## 开发指南

### 添加新道具

1. 在 `config.js` 中添加道具配置
2. 在 `game.js` 中实现道具激活逻辑
3. 添加道具效果检测
4. 更新文档

### 添加新成就

1. 在 `config.js` 中添加成就配置
2. 在 `game.js` 中实现成就检测逻辑
3. 添加成就解锁通知
4. 更新文档

### 添加新皮肤

1. 在 `config.js` 中添加皮肤配置
2. 在 `game.js` 中实现皮肤绘制逻辑
3. 更新设置页面
4. 更新文档

## 贡献指南

### 代码风格
- 遵循现有代码风格
- 添加必要的注释
- 保持代码简洁清晰

### 提交流程
1. Fork 项目
2. 创建特性分支
3. 提交更改
4. 推送到分支
5. 创建 Pull Request

---

**文档版本**: 2.0  
**最后更新**: 2026-02-03  
**项目类型**: Web网页版贪吃蛇游戏  
**技术栈**: Python (FastAPI) + JavaScript (ES6+) + HTML5 + CSS3