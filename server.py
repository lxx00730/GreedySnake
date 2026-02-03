"""
贪吃蛇游戏 - 后端服务
提供排行榜、成就系统同步功能和静态文件服务
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from typing import List, Optional, Dict
import json
import os
import logging
import threading
import time
from datetime import datetime
from pathlib import Path

# Pydantic 版本兼容性处理
try:
    # Pydantic v2
    from pydantic import BaseModel, field_validator, constr
    PYDANTIC_V2 = True
except ImportError:
    # Pydantic v1
    from pydantic import BaseModel, validator, constr
    PYDANTIC_V2 = False
    # 创建 field_validator 别名
    field_validator = validator

# 跨平台文件锁
try:
    import fcntl
    HAS_FCNTL = True
except ImportError:
    HAS_FCNTL = False

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

app = FastAPI(title="贪吃蛇游戏 API", version="1.0.0")

# 配置 CORS - 限制允许的来源
ALLOWED_ORIGINS = os.getenv(
    'ALLOWED_ORIGINS',
    'http://localhost:8000,http://127.0.0.1:8000'
).split(',')

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

# 挂载静态文件目录
app.mount("/static", StaticFiles(directory="."), name="static")

# 数据文件路径
LEADERBOARD_FILE = "leaderboard.json"
PLAYERS_FILE = "players.json"

# 数据模型（带验证）
class PlayerCreate(BaseModel):
    username: constr(min_length=1, max_length=20)
    high_score: int = 0
    total_games: int = 0
    achievements: Dict[str, bool] = {}
    
    @field_validator('username')
    @classmethod
    def validate_username(cls, v):
        """验证用户名"""
        if not v or len(v.strip()) == 0:
            raise ValueError('用户名不能为空')
        if len(v) > 20:
            raise ValueError('用户名长度不能超过20个字符')
        # 检查特殊字符
        if any(char in v for char in '<>/"\'\\'):
            raise ValueError('用户名包含非法字符')
        # 检查用户名格式（只允许字母、数字、下划线和中文）
        import re
        if not re.match(r'^[a-zA-Z0-9_\u4e00-\u9fa5]+$', v):
            raise ValueError('用户名只能包含字母、数字、下划线和中文')
        return v.strip()
    
    @field_validator('high_score')
    @classmethod
    def validate_high_score(cls, v):
        """验证最高分"""
        if v < 0:
            raise ValueError('分数不能为负数')
        if v > 9999999:
            raise ValueError('分数超出合理范围')
        return v
    
    @field_validator('total_games')
    @classmethod
    def validate_total_games(cls, v):
        """验证游戏次数"""
        if v < 0:
            raise ValueError('游戏次数不能为负数')
        return v

class ScoreCreate(BaseModel):
    username: constr(min_length=1, max_length=20)
    score: int
    game_mode: str
    difficulty: str
    timestamp: str
    
    @field_validator('username')
    @classmethod
    def validate_username(cls, v):
        """验证用户名"""
        if not v or len(v.strip()) == 0:
            raise ValueError('用户名不能为空')
        if len(v) > 20:
            raise ValueError('用户名长度不能超过20个字符')
        if any(char in v for char in '<>/"\'\\'):
            raise ValueError('用户名包含非法字符')
        import re
        if not re.match(r'^[a-zA-Z0-9_\u4e00-\u9fa5]+$', v):
            raise ValueError('用户名只能包含字母、数字、下划线和中文')
        return v.strip()
    
    @field_validator('score')
    @classmethod
    def validate_score(cls, v):
        """验证分数"""
        if v < 0:
            raise ValueError('分数不能为负数')
        if v > 9999999:
            raise ValueError('分数超出合理范围')
        return v
    
    @field_validator('game_mode')
    @classmethod
    def validate_game_mode(cls, v):
        """验证游戏模式"""
        valid_modes = ['classic', 'speed', 'survival', 'boss']
        if v not in valid_modes:
            raise ValueError(f'无效的游戏模式，必须是: {", ".join(valid_modes)}')
        return v
    
    @field_validator('difficulty')
    @classmethod
    def validate_difficulty(cls, v):
        """验证难度"""
        valid_difficulties = ['简单', '中等', '困难']
        if v not in valid_difficulties:
            raise ValueError(f'无效的难度，必须是: {", ".join(valid_difficulties)}')
        return v
    
    @field_validator('timestamp')
    @classmethod
    def validate_timestamp(cls, v):
        """验证时间戳"""
        try:
            datetime.fromisoformat(v.replace('Z', '+00:00'))
        except ValueError:
            raise ValueError('时间戳格式无效')
        return v

class AchievementCreate(BaseModel):
    username: constr(min_length=1, max_length=20)
    achievement_key: constr(min_length=1, max_length=50)
    unlocked: bool
    
    @field_validator('username')
    @classmethod
    def validate_username(cls, v):
        """验证用户名"""
        if not v or len(v.strip()) == 0:
            raise ValueError('用户名不能为空')
        if len(v) > 20:
            raise ValueError('用户名长度不能超过20个字符')
        if any(char in v for char in '<>/"\'\\'):
            raise ValueError('用户名包含非法字符')
        import re
        if not re.match(r'^[a-zA-Z0-9_\u4e00-\u9fa5]+$', v):
            raise ValueError('用户名只能包含字母、数字、下划线和中文')
        return v.strip()
    
    @field_validator('achievement_key')
    @classmethod
    def validate_achievement_key(cls, v):
        """验证成就键"""
        if not v or len(v.strip()) == 0:
            raise ValueError('成就键不能为空')
        if any(char in v for char in '<>/"\'\\'):
            raise ValueError('成就键包含非法字符')
        return v.strip()

# 文件锁管理器（跨平台）
class FileLock:
    """文件锁管理器，防止并发写入冲突（跨平台支持）"""
    
    # 全局锁字典，用于Windows系统
    _global_locks = {}
    _global_lock = threading.Lock()
    
    def __init__(self, filepath: str):
        self.filepath = Path(filepath)
        self.lockfile = Path(f"{filepath}.lock")
        self.f = None
    
    def __enter__(self):
        """获取文件锁"""
        try:
            if HAS_FCNTL:
                # Linux/Unix 使用 fcntl
                self.lockfile.touch(exist_ok=True)
                self.f = open(self.lockfile, 'r+')
                fcntl.flock(self.f.fileno(), fcntl.LOCK_EX)
            else:
                # Windows 使用基于文件的简单锁
                lock_key = str(self.filepath)
                with FileLock._global_lock:
                    # 等待直到可以获取锁
                    max_wait = 10  # 最大等待10秒
                    start_time = time.time()
                    while lock_key in FileLock._global_locks:
                        if time.time() - start_time > max_wait:
                            raise HTTPException(status_code=500, detail="服务器繁忙，请稍后重试")
                        time.sleep(0.1)
                    FileLock._global_locks[lock_key] = True
                    self.lockfile.touch(exist_ok=True)
                    self.f = open(self.lockfile, 'r+')
            return self
        except Exception as e:
            logger.error(f"获取文件锁失败: {e}")
            raise HTTPException(status_code=500, detail="服务器繁忙，请稍后重试")
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        """释放文件锁"""
        try:
            if HAS_FCNTL and self.f:
                fcntl.flock(self.f.fileno(), fcntl.LOCK_UN)
                self.f.close()
            else:
                # Windows 释放锁
                lock_key = str(self.filepath)
                with FileLock._global_lock:
                    if lock_key in FileLock._global_locks:
                        del FileLock._global_locks[lock_key]
                    if self.f:
                        self.f.close()
        except Exception as e:
            logger.error(f"释放文件锁失败: {e}")

# 安全的JSON文件操作
class SecureJSONStorage:
    """安全的JSON文件存储，带并发控制"""
    
    @staticmethod
    def load(filepath: str, default=None):
        """安全加载JSON文件"""
        try:
            if not os.path.exists(filepath):
                logger.warning(f"文件不存在: {filepath}")
                return default if default is not None else []
            
            with FileLock(filepath):
                with open(filepath, 'r', encoding='utf-8') as f:
                    return json.load(f)
        except json.JSONDecodeError as e:
            logger.error(f"JSON解析错误: {e}")
            return default if default is not None else []
        except Exception as e:
            logger.error(f"加载文件失败: {e}")
            return default if default is not None else []
    
    @staticmethod
    def save(filepath: str, data):
        """安全保存JSON文件"""
        try:
            # 先写入临时文件
            temp_file = Path(f"{filepath}.tmp")
            with FileLock(filepath):
                with open(temp_file, 'w', encoding='utf-8') as f:
                    json.dump(data, f, indent=2, ensure_ascii=False)
                    f.flush()
                    os.fsync(f.fileno())
                
                # 原子替换
                Path(filepath).unlink(missing_ok=True)
                temp_file.rename(filepath)
            
            logger.info(f"文件保存成功: {filepath}")
        except Exception as e:
            logger.error(f"保存文件失败: {e}")
            raise HTTPException(status_code=500, detail="保存数据失败")

# 初始化数据文件
def init_data_files():
    """初始化数据文件"""
    try:
        if not os.path.exists(LEADERBOARD_FILE):
            SecureJSONStorage.save(LEADERBOARD_FILE, [])
            logger.info(f"初始化排行榜文件: {LEADERBOARD_FILE}")
        
        if not os.path.exists(PLAYERS_FILE):
            SecureJSONStorage.save(PLAYERS_FILE, {})
            logger.info(f"初始化玩家文件: {PLAYERS_FILE}")
    except Exception as e:
        logger.error(f"初始化数据文件失败: {e}")

# 启动时初始化
init_data_files()

# ========== 玩家管理 ==========

@app.get("/api/players/{username}")
async def get_player(username: str):
    """
    获取玩家信息
    
    Args:
        username: 玩家用户名
        
    Returns:
        玩家信息字典
    """
    try:
        # 验证用户名格式
        if not username or len(username) > 20 or any(char in username for char in '<>/"\'\\'):
            raise HTTPException(status_code=400, detail="用户名格式无效")
        
        players = SecureJSONStorage.load(PLAYERS_FILE, {})
        
        if username not in players:
            # 创建新玩家
            players[username] = {
                "username": username,
                "high_score": 0,
                "total_games": 0,
                "achievements": {}
            }
            SecureJSONStorage.save(PLAYERS_FILE, players)
            logger.info(f"创建新玩家: {username}")
        
        return players[username]
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"获取玩家信息失败: {e}")
        raise HTTPException(status_code=500, detail="服务器错误")

@app.post("/api/players")
async def create_or_update_player(player: PlayerCreate):
    """
    创建或更新玩家信息
    
    Args:
        player: 玩家数据（带验证）
        
    Returns:
        操作结果
    """
    try:
        players = SecureJSONStorage.load(PLAYERS_FILE, {})
        
        player_data = player.dict()
        if player.username in players:
            # 更新现有玩家
            existing = players[player.username]
            player_data["total_games"] = existing.get("total_games", 0)
            player_data["achievements"] = existing.get("achievements", {})
            logger.info(f"更新玩家信息: {player.username}")
        else:
            logger.info(f"创建新玩家: {player.username}")
        
        players[player.username] = player_data
        SecureJSONStorage.save(PLAYERS_FILE, players)
        
        return {"success": True, "message": "玩家信息已保存"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"保存玩家信息失败: {e}")
        raise HTTPException(status_code=500, detail="服务器错误")

# ========== 排行榜 ==========

@app.get("/api/leaderboard")
async def get_leaderboard(limit: int = 10, game_mode: Optional[str] = None):
    """
    获取排行榜
    
    Args:
        limit: 返回记录数量（默认10，最大100）
        game_mode: 游戏模式筛选（可选）
        
    Returns:
        排行榜列表
    """
    try:
        # 验证limit参数
        if limit < 1 or limit > 100:
            raise HTTPException(status_code=400, detail="limit参数必须在1-100之间")
        
        # 验证game_mode参数
        if game_mode and game_mode not in ['classic', 'speed', 'survival', 'boss']:
            raise HTTPException(status_code=400, detail="无效的游戏模式")
        
        leaderboard = SecureJSONStorage.load(LEADERBOARD_FILE, [])
        
        # 按游戏模式筛选
        if game_mode:
            leaderboard = [s for s in leaderboard if s.get("game_mode") == game_mode]
        
        # 按分数降序排序并限制数量
        leaderboard.sort(key=lambda x: x.get("score", 0), reverse=True)
        return leaderboard[:limit]
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"获取排行榜失败: {e}")
        raise HTTPException(status_code=500, detail="服务器错误")

@app.post("/api/leaderboard")
async def submit_score(score: ScoreCreate):
    """
    提交分数到排行榜
    
    Args:
        score: 分数数据（带验证）
        
    Returns:
        操作结果
    """
    try:
        leaderboard = SecureJSONStorage.load(LEADERBOARD_FILE, [])
        
        # 添加新分数
        score_data = score.dict()
        leaderboard.append(score_data)
        
        # 限制排行榜大小（每种模式最多保留100条记录）
        if len(leaderboard) > 100:
            # 按分数降序排序
            leaderboard.sort(key=lambda x: x.get("score", 0), reverse=True)
            leaderboard = leaderboard[:100]
        
        SecureJSONStorage.save(LEADERBOARD_FILE, leaderboard)
        
        # 更新玩家的最高分
        players = SecureJSONStorage.load(PLAYERS_FILE, {})
        
        if score.username in players:
            if score.score > players[score.username].get("high_score", 0):
                players[score.username]["high_score"] = score.score
            players[score.username]["total_games"] = players[score.username].get("total_games", 0) + 1
            SecureJSONStorage.save(PLAYERS_FILE, players)
        
        logger.info(f"玩家 {score.username} 提交分数: {score.score} ({score.game_mode})")
        return {"success": True, "message": "分数已提交"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"提交分数失败: {e}")
        raise HTTPException(status_code=500, detail="服务器错误")

# ========== 成就系统 ==========

@app.get("/api/achievements/{username}")
async def get_player_achievements(username: str):
    """
    获取玩家成就
    
    Args:
        username: 玩家用户名
        
    Returns:
        成就字典
    """
    try:
        # 验证用户名格式
        if not username or len(username) > 20 or any(char in username for char in '<>/"\'\\'):
            raise HTTPException(status_code=400, detail="用户名格式无效")
        
        players = SecureJSONStorage.load(PLAYERS_FILE, {})
        
        if username not in players:
            return {"achievements": {}}
        
        return {"achievements": players[username].get("achievements", {})}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"获取玩家成就失败: {e}")
        raise HTTPException(status_code=500, detail="服务器错误")

@app.post("/api/achievements")
async def unlock_achievement(achievement: AchievementCreate):
    """
    解锁/更新成就
    
    Args:
        achievement: 成就数据（带验证）
        
    Returns:
        操作结果
    """
    try:
        players = SecureJSONStorage.load(PLAYERS_FILE, {})
        
        if achievement.username not in players:
            return {"success": False, "message": "玩家不存在"}
        
        if achievement.unlocked:
            players[achievement.username]["achievements"][achievement.achievement_key] = True
            logger.info(f"玩家 {achievement.username} 解锁成就: {achievement.achievement_key}")
        else:
            players[achievement.username]["achievements"].pop(achievement.achievement_key, None)
        
        SecureJSONStorage.save(PLAYERS_FILE, players)
        
        return {"success": True, "message": "成就已更新"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"更新成就失败: {e}")
        raise HTTPException(status_code=500, detail="服务器错误")

# ========== 统计信息 ==========

@app.get("/api/stats")
async def get_stats():
    """
    获取全局统计信息
    
    Returns:
        统计数据字典
    """
    try:
        leaderboard = SecureJSONStorage.load(LEADERBOARD_FILE, [])
        players = SecureJSONStorage.load(PLAYERS_FILE, {})
        
        total_games = sum(p.get("total_games", 0) for p in players.values())
        highest_score = max([s.get("score", 0) for s in leaderboard]) if leaderboard else 0
        total_players = len(players)
        
        return {
            "total_games": total_games,
            "highest_score": highest_score,
            "total_players": total_players
        }
    except Exception as e:
        logger.error(f"获取统计信息失败: {e}")
        raise HTTPException(status_code=500, detail="服务器错误")

# ========== 静态文件服务 ==========

@app.get("/")
async def read_root():
    """
    返回游戏首页
    """
    try:
        return FileResponse("index.html")
    except FileNotFoundError:
        logger.error("index.html 文件不存在")
        raise HTTPException(status_code=404, detail="页面未找到")

@app.get("/style.css")
async def read_css():
    """
    返回CSS样式文件
    """
    try:
        return FileResponse("style.css", media_type="text/css")
    except FileNotFoundError:
        logger.error("style.css 文件不存在")
        raise HTTPException(status_code=404, detail="样式文件未找到")

@app.get("/game.js")
async def read_js():
    """
    返回JavaScript文件
    """
    try:
        return FileResponse("game.js", media_type="application/javascript")
    except FileNotFoundError:
        logger.error("game.js 文件不存在")
        raise HTTPException(status_code=404, detail="游戏脚本未找到")

@app.get("/effects.js")
async def read_effects_js():
    """
    返回效果JavaScript文件
    """
    try:
        return FileResponse("effects.js", media_type="application/javascript")
    except FileNotFoundError:
        logger.error("effects.js 文件不存在")
        raise HTTPException(status_code=404, detail="效果脚本未找到")

@app.get("/favicon.ico")
async def favicon():
    """
    返回favicon
    """
    try:
        return FileResponse("index.html")  # 返回首页作为fallback
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="图标未找到")

# ========== 健康检查 ==========

@app.get("/api/health")
async def health_check():
    """
    健康检查接口
    """
    return {
        "status": "ok",
        "timestamp": datetime.now().isoformat(),
        "version": "1.0.0"
    }

if __name__ == "__main__":
    import uvicorn
    print("🚀 贪吃蛇游戏后端服务启动中...")
    print("📍 API 地址: http://localhost:8000")
    print("📖 API 文档: http://localhost:8000/docs")
    uvicorn.run(app, host="0.0.0.0", port=8000)