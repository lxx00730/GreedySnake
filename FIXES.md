# 问题修复说明

本文档记录了项目中发现的问题及其修复方案。

## 修复的问题

### 1. Windows 平台兼容性问题 ✅

**问题描述**: Windows 平台上运行时报错 `ModuleNotFoundError: No module named 'fcntl'`

**原因**: `fcntl` 模块是 Linux/Unix 特有的，在 Windows 上不可用。文件锁机制使用了 `fcntl.flock()`，导致 Windows 用户无法运行游戏。

**解决方案**: 实现了跨平台的文件锁机制
- Linux/Unix: 使用 `fcntl.flock()`
- Windows: 使用基于线程的全局锁字典

**代码改动**:
```python
# 自动检测平台
try:
    import fcntl
    HAS_FCNTL = True
except ImportError:
    HAS_FCNTL = False

class FileLock:
    def __enter__(self):
        if HAS_FCNTL:
            # Linux 使用 fcntl
            fcntl.flock(self.f.fileno(), fcntl.LOCK_EX)
        else:
            # Windows 使用全局锁
            with FileLock._global_lock:
                # 获取锁逻辑
```

**修复日期**: 2026-02-03

---

### 2. Pydantic 版本兼容性问题 ✅

**问题描述**: 运行时报错 `TypeError: constr() got an unexpected keyword argument 'regex'`

**原因**: Pydantic v2 将 `regex` 参数改为 `pattern`，`validator` 装饰器改为 `field_validator`。旧代码只兼容 Pydantic v1。

**解决方案**: 实现了兼容 Pydantic v1 和 v2 的代码
- 自动检测 Pydantic 版本
- 使用相应的导入和装饰器
- 将正则验证移到 `field_validator` 中

**代码改动**:
```python
# 兼容 Pydantic v1 和 v2
try:
    from pydantic import BaseModel, field_validator, constr
    PYDANTIC_V2 = True
except ImportError:
    from pydantic import BaseModel, validator, constr
    PYDANTIC_V2 = False
    field_validator = validator

# 使用 field_validator（兼容 v1 和 v2）
class PlayerCreate(BaseModel):
    username: constr(min_length=1, max_length=20)

    @field_validator('username')
    @classmethod
    def validate_username(cls, v):
        # 验证逻辑
        if not re.match(r'^[\u4e00-\u9fa5a-zA-Z0-9_]+$', v):
            raise ValueError('用户名只能包含中文、字母、数字和下划线')
        return v
```

**修复日期**: 2026-02-03

---

### 3. 移动墙壁碰撞检测不稳定 ✅

**问题描述**: 橙色移动墙壁碰撞检测不稳定，有时死亡有时没事。

**原因**: 碰撞检测使用 `Math.round()` 四舍五入来判断位置，但移动墙壁的 `x` 和 `y` 是浮点数（因为速度是 0.5~1.0），而蛇的坐标是整数。这导致：
- 当移动墙壁在格子中心附近时（如 5.4），四舍五入后是 5
- 当移动墙壁在格子边缘时（如 5.6），四舍五入后是 6
- 碰撞检测不稳定

**解决方案**: 将四舍五入的碰撞检测改为距离判断（`distance < 0.8`）

**代码改动**:
```javascript
// 修改前
if (gameState.movingWalls.some(wall => {
    const gridX = Math.round(wall.x);
    const gridY = Math.round(wall.y);
    return gridX === head.x && gridY === head.y;
}))

// 修改后
if (gameState.movingWalls.some(wall => {
    const distance = Math.abs(wall.x - head.x) + Math.abs(wall.y - head.y);
    return distance < 0.8;
}))
```

**影响范围**:
- `game.js:1907` - 蛇头与移动墙壁碰撞检测
- `game.js:1494` - 冰面滑行时移动墙壁碰撞检测
- `game.js:1995` - 生成食物时移动墙壁碰撞检测
- `game.js:2389` - 生成道具时移动墙壁碰撞检测

**修复日期**: 2026-02-03

---

### 4. 移动墙壁跑出界面外 ✅

**问题描述**: 橙色移动墙壁有时会跑到画面外才回来。

**原因**: 在 `updateMovingWalls()` 函数中，移动墙壁移动时没有检查边界限制。移动墙壁可能移动到 `originalX ± range` 位置，但这个位置可能在游戏边界之外。

**解决方案**: 在移动墙壁更新时添加边界检查，确保移动墙壁始终在画布范围内。

**代码改动**:
```javascript
// 添加边界检查
const maxGridX = CONFIG.CANVAS_WIDTH / CONFIG.BLOCK_SIZE - 1;
const maxGridY = CONFIG.CANVAS_HEIGHT / CONFIG.BLOCK_SIZE - 1;

// 边界限制：确保移动墙壁不会超出画布边界
if (wall.x < 1) wall.x = 1;
if (wall.x > maxGridX - 1) wall.x = maxGridX - 1;
if (wall.y < 1) wall.y = 1;
if (wall.y > maxGridY - 1) wall.y = maxGridY - 1;
```

**修复日期**: 2026-02-03

---

### 5. 移动墙壁功能移除 ✅

**问题描述**: 移动墙壁存在碰撞检测和边界问题，且游戏体验不佳。

**原因**: 用户反馈移动墙壁功能不稳定，影响游戏体验。

**解决方案**: 完全移除移动墙壁功能，包括：
- 删除 `movingWalls` 状态字段
- 删除 `generateMovingWalls()` 函数
- 删除 `updateMovingWalls()` 函数
- 删除 `drawMovingWalls()` 函数
- 删除所有移动墙壁碰撞检测代码
- 删除生成食物和道具时的移动墙壁检测

**影响范围**:
- `game.js` - 删除所有移动墙壁相关代码
- `js/config/state.js` - 删除 `movingWalls` 字段

**修复日期**: 2026-02-03

---

## 安装依赖

### Windows

```cmd
pip install fastapi uvicorn pydantic requests
```

### Linux/macOS

```bash
pip install fastapi uvicorn pydantic requests
```

或使用 requirements.txt:

```bash
pip install -r requirements.txt
```

## 启动游戏

### Windows

```cmd
start.bat
```

或

```cmd
python server.py
```

### Linux/macOS

```bash
./start.sh
```

或

```bash
python3 server.py
```

## 访问游戏

启动后，在浏览器中打开:

```
http://localhost:8000
```

## API 文档

```
http://localhost:8000/docs
```

## 测试

### 语法检查

```bash
python -m py_compile server.py
```

### 验证导入

```bash
python -c "import server; print('导入成功')"
```

## 兼容性说明

- ✅ Python 3.7+
- ✅ Pydantic v1.10.0+
- ✅ Pydantic v2.0.0+
- ✅ Windows 10/11
- ✅ Linux (Ubuntu, Debian, CentOS, etc.)
- ✅ macOS

## 性能说明

- Windows 版本的文件锁使用线程锁，性能略低于 Linux 的 fcntl
- 对于单进程的 FastAPI 应用来说，性能差异可以忽略不计
- 如果需要更高的并发性能，建议使用数据库替代 JSON 文件

## 安全性

- 所有输入都经过严格验证
- 文件锁确保数据写入安全
- CORS 配置限制了访问来源
- 错误处理完善，避免信息泄露

## 已知限制

1. **文件存储**: 使用 JSON 文件存储数据，不适合高并发场景
2. **单服务器**: 当前设计为单服务器，不支持多服务器部署
3. **离线模式**: 离线模式的数据只保存在本地浏览器，不同设备无法同步

## 未来改进

1. **数据库支持**: 使用 SQLite 或 PostgreSQL 替代 JSON 文件
2. **WebSocket**: 实现实时多人对战
3. **缓存机制**: 添加 Redis 缓存提高性能
4. **数据备份**: 定期备份数据，防止数据丢失

---

**最后更新**: 2026-02-03  
**文档版本**: 2.0