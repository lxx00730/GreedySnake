# Windows 运行说明

## 问题修复

已修复 `fcntl` 模块在 Windows 上不可用的问题。现在 server.py 支持跨平台运行。

## 修复内容

### 1. 跨平台文件锁实现

- **Linux/Unix**: 使用 `fcntl` 模块
- **Windows**: 使用基于线程的全局锁机制

### 2. 代码改动

```python
# 自动检测系统平台
try:
    import fcntl
    HAS_FCNTL = True
except ImportError:
    HAS_FCNTL = False

# FileLock 类根据平台选择合适的锁机制
class FileLock:
    # Linux 使用 fcntl
    # Windows 使用全局锁字典
```

## 在 Windows 上运行

### 方法 1: 使用批处理文件

```cmd
start.bat
```

### 方法 2: 使用命令行

```cmd
python server.py
```

### 方法 3: 使用 PowerShell

```powershell
python server.py
```

## 依赖安装

```cmd
pip install fastapi uvicorn requests pydantic
```

或使用安装脚本：

```cmd
python install-deps.sh
```

## 访问游戏

启动后端服务后，在浏览器中打开：

```
http://localhost:8000
```

## API 文档

```
http://localhost:8000/docs
```

## 故障排查

### 问题: ModuleNotFoundError: No module named 'fastapi'

**解决方法**:
```cmd
pip install fastapi uvicorn requests pydantic
```

### 问题: 端口被占用

**解决方法**:
1. 找到占用端口8000的进程：
   ```cmd
   netstat -ano | findstr :8000
   ```
2. 终止进程：
   ```cmd
   taskkill /PID <进程ID> /F
   ```

### 问题: 依赖安装失败

**解决方法**:
1. 升级 pip:
   ```cmd
   python -m pip install --upgrade pip
   ```
2. 使用国内镜像源:
   ```cmd
   pip install -r requirements.txt -i https://pypi.tuna.tsinghua.edu.cn/simple
   ```

## 性能说明

Windows 版本的文件锁使用基于线程的锁机制，虽然不如 Linux 的 fcntl 高效，但对于单进程的 FastAPI 应用来说已经足够。如果需要更高的并发性能，建议使用数据库（如 SQLite）替代 JSON 文件存储。

## 安全性说明

文件锁机制确保了在并发写入时数据不会损坏。Windows 版本使用全局锁字典来模拟文件锁，虽然在极端情况下可能不如 Linux 版本高效，但仍然能够保证数据安全。

---

**注意**: 如果在生产环境中使用，建议将 JSON 文件存储迁移到数据库（如 SQLite、PostgreSQL），以获得更好的并发性能和数据安全性。