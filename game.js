// 游戏配置
const CONFIG = {
    BLOCK_SIZE: 20,
    CANVAS_WIDTH: 800,
    CANVAS_HEIGHT: 600,
    GAME_SPEEDS: {
        '简单': 10,
        '中等': 15,
        '困难': 20
    },
    COLORS: {
        snake: '#2ECC71',
        snakeHead: '#F1C40F',
        food: '#E74C3C',
        goldenFood: '#FFD700',
        poisonFood: '#800080',
        wall: '#8B4513',
        background: '#1E283C'
    },
    FOOD_TYPES: {
        normal: { name: '普通', color: '#E74C3C', points: 1, probability: 0.7 },
        golden: { name: '金苹果', color: '#FFD700', points: 3, probability: 0.2 },
        poison: { name: '毒苹果', color: '#800080', points: -2, probability: 0.1 }
    },
    ITEM_TYPES: {
        speed: { name: '加速', color: '#FFA500', duration: 5000 },
        invincible: { name: '无敌', color: '#00FFFF', duration: 3000 },
        shrink: { name: '缩小', color: '#FF69B4', duration: 0 },
        doubleScore: { name: '双倍积分', color: '#FFD700', duration: 10000 },
        shield: { name: '护盾', color: '#32CD32', duration: 15000 },
        magnet: { name: '磁力', color: '#FF4500', duration: 8000 },
        freeze: { name: '冻结', color: '#87CEEB', duration: 5000 },
        ghost: { name: '幽灵', color: '#9370DB', duration: 6000 },
        // 新增道具
        penetrate: { name: '穿透', color: '#FF1493', duration: 8000 }, // 穿透墙壁
        slowAI: { name: '减速', color: '#4169E1', duration: 10000 }, // AI蛇减速
        bomb: { name: '炸弹', color: '#DC143C', duration: 0 }, // 放置炸弹
        timeBonus: { name: '时间奖励', color: '#98FB98', duration: 0 }, // 增加时间（竞速模式）
        heal: { name: '治疗', color: '#FF69B4', duration: 0 } // 恢复1点血量（Boss模式）
    },
    ACHIEVEMENTS: {
        // 分数成就
        first_10: { name: '初次尝鲜', desc: '首次吃掉10个食物', condition: 10, type: 'score' },
        first_50: { name: '小有成就', desc: '首次吃掉50个食物', condition: 50, type: 'score' },
        first_100: { name: '贪吃蛇大师', desc: '首次吃掉100个食物', condition: 100, type: 'score' },
        first_200: { name: '传说级', desc: '首次吃掉200个食物', condition: 200, type: 'score' },
        // 击杀成就
        first_kill: { name: '初露锋芒', desc: '首次击杀AI蛇', condition: 1, type: 'kill' },
        killer_10: { name: '猎手', desc: '击杀10条AI蛇', condition: 10, type: 'kill' },
        killer_50: { name: '屠夫', desc: '击杀50条AI蛇', condition: 50, type: 'kill' },
        // Boss成就
        boss_hunter: { name: 'Boss猎人', desc: '首次击败Boss', condition: 1, type: 'boss' },
        boss_master: { name: 'Boss克星', desc: '击败5个Boss', condition: 5, type: 'boss' },
        // 连击成就
        combo_5: { name: '连击新手', desc: '达到5连击', condition: 5, type: 'combo' },
        combo_10: { name: '连击高手', desc: '达到10连击', condition: 10, type: 'combo' },
        // 道具成就
        item_user: { name: '道具新手', desc: '首次使用道具', condition: 1, type: 'item' },
        item_master: { name: '道具大师', desc: '使用20个道具', condition: 20, type: 'item' },
        // 存活成就
        survivor_60: { name: '生存一分钟', desc: '存活60秒', condition: 60, type: 'survive' },
        survivor_180: { name: '生存三分钟', desc: '存活180秒', condition: 180, type: 'survive' }
    }
};

// 游戏状态
let gameState = {
    username: '',
    online: false,
    mode: 'classic',
    difficulty: '简单',
    skin: 'classic',
    score: 0,
    highScore: 0,
    paused: false,
    gameOver: false,
    foodType: 'normal',
    activeEffects: {},
    achievements: {},
    items: [],
    particles: [],
    collisionEffects: [], // 碰撞特效
    walls: [],
    portals: [],
    brittleFloors: [],
    
    springBoards: [], // 弹簧板
    iceFloors: [], // 冰面
    lava: [], // 岩浆
    traps: [], // 陷阱
    level: 1,
    combo: 0,
    comboTimer: null,
    hasEatenFirstFood: false, // 是否已经吃过第一个食物
    boss: null,
    gameStartTime: null,
    aiSnakes: [],
    coins: 0,
    // 玩家血量系统（Boss模式）
    playerHealth: 3, // 玩家初始血量
    maxPlayerHealth: 3, // 玩家最大血量
    // 统计数据
    totalKills: 0, // 击杀AI蛇总数
    totalItemsUsed: 0, // 使用道具总数
    maxCombo: 0, // 最大连击
    playTime: 0, // 游戏时长（秒）
    raceTime: 60, // 竞速模式倒计时（秒）
    // 视觉效果
    backgroundStars: [], // 背景星星
    comboAnimations: [], // 连击动画
    scaleAnimations: [] // 缩放动画
};

// 音效管理器
class SoundManager {
    constructor() {
        this.enabled = true;
        this.audioContext = null;
        this.sounds = {};
    }

    init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.generateSounds();
        } catch (e) {
            this.enabled = false;
        }
    }

    generateSounds() {
        // 使用 Web Audio API 生成音效
        this.sounds.eat = this.createTone(800, 0.1, 'sine');
        this.sounds.golden = this.createTone(1200, 0.15, 'sine', 1600);
        this.sounds.poison = this.createTone(200, 0.2, 'square');
        this.sounds.gameOver = this.createTone(400, 0.5, 'sine', 200, true);
        this.sounds.achievement = this.createTone(500, 0.3, 'sine', 800);
        this.sounds.item = this.createTone(600, 0.15, 'sine', 1000);
        // 新增音效
        this.sounds.ice = this.createTone(1000, 0.2, 'sine', 800); // 冰面滑行
        this.sounds.spring = this.createTone(600, 0.3, 'sine', 900); // 弹簧板
        this.sounds.levelUp = this.createTone(523, 0.4, 'sine', 659); // 关卡升级
        this.sounds.combo = this.createTone(880, 0.2, 'sine'); // 连击
        this.sounds.brittleBreak = this.createTone(300, 0.15, 'square'); // 易碎地板破碎
        this.sounds.brittleFall = this.createTone(150, 0.3, 'square', 100, true); // 掉落
        this.sounds.aiDeath = this.createTone(700, 0.25, 'sine', 400); // AI蛇死亡
        this.sounds.bossHit = this.createTone(200, 0.2, 'square', 150); // Boss受伤
        this.sounds.bossDefeat = this.createTone(600, 0.6, 'sine', 800, false); // Boss被击败
    }

    createTone(frequency, duration, type = 'sine', endFreq = null, decay = false) {
        return () => {
            if (!this.enabled || !this.audioContext) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = type;
            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
            
            if (endFreq) {
                oscillator.frequency.exponentialRampToValueAtTime(
                    endFreq,
                    this.audioContext.currentTime + duration
                );
            }
            
            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            
            if (decay) {
                gainNode.gain.exponentialRampToValueAtTime(
                    0.01,
                    this.audioContext.currentTime + duration
                );
            } else {
                gainNode.gain.exponentialRampToValueAtTime(
                    0.01,
                    this.audioContext.currentTime + duration * 0.8
                );
            }
            
            oscillator.start();
            oscillator.stop(this.audioContext.currentTime + duration);
        };
    }

    play(soundName) {
        if (this.sounds[soundName]) {
            this.sounds[soundName]();
        }
    }

    // 创建连续音效（用于背景音乐等）
    createContinuousTone(frequency, duration, type = 'sine') {
        return () => {
            if (!this.enabled || !this.audioContext) return;

            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            oscillator.type = type;
            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);

            gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(
                0.01,
                this.audioContext.currentTime + duration
            );

            oscillator.start();
            oscillator.stop(this.audioContext.currentTime + duration);
        };
    }
}

const soundManager = new SoundManager();

// 蛇的状态
let snake = {
    body: [],
    direction: 'right',
    nextDirection: 'right'
};

// 屏幕震动系统
let screenShake = {
    active: false,
    intensity: 0,
    duration: 0,
    timer: 0
};

// 触发屏幕震动
function triggerScreenShake(intensity, duration) {
    screenShake.active = true;
    screenShake.intensity = intensity;
    screenShake.duration = duration;
    screenShake.timer = 0;
}

// 更新屏幕震动
function updateScreenShake() {
    if (screenShake.active) {
        screenShake.timer++;
        if (screenShake.timer >= screenShake.duration) {
            screenShake.active = false;
        }
    }
}

// 应用屏幕震动偏移
function applyScreenShake(ctx) {
    if (screenShake.active) {
        const offsetX = (Math.random() - 0.5) * screenShake.intensity;
        const offsetY = (Math.random() - 0.5) * screenShake.intensity;
        ctx.translate(offsetX, offsetY);
    }
}

// 食物位置（改为多食物系统）
let foods = [];

// 粒子系统

// 粒子系统
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = Math.random() * 4 + 2;
        this.speedX = (Math.random() - 0.5) * 6;
        this.speedY = (Math.random() - 0.5) * 6;
        this.life = 1.0;
        this.decay = Math.random() * 0.02 + 0.02;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life -= this.decay;
        this.size *= 0.98;
    }

    draw(ctx) {
        if (this.life <= 0) return;
        
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
    }

    isAlive() {
        return this.life > 0 && this.size > 0.5;
    }
}

// 游戏循环ID
let gameLoopId = null;

// 竞速模式倒计时追踪
let lastSecondTime = 0; // 用于追踪每秒的时间点
let lastUpdateTime = 0; // 上次更新时间

// Canvas 和上下文
let canvas, ctx;

// DOM 元素缓存
const domElements = {
    modeDisplay: null,
    difficultyDisplay: null,
    scoreDisplay: null,
    highScoreDisplay: null,
    statsDisplay: null
};

// API 基础URL
const API_BASE = 'http://localhost:8000/api';

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');

    soundManager.init();
    checkServerStatus();
    loadHighScore();
});

// 检查服务器状态
async function checkServerStatus() {
    try {
        const response = await fetch(`${API_BASE}/health`);
        const data = await response.json();
        gameState.online = response.ok;
    } catch (error) {
        gameState.online = false;
    }
    
    updateServerStatus();
}

// 更新服务器状态显示
function updateServerStatus() {
    const statusEl = document.getElementById('serverStatus');
    const statusDot = statusEl.querySelector('.status-dot');
    const statusText = statusEl.querySelector('.status-text');
    
    if (gameState.online) {
        statusEl.classList.add('online');
        statusEl.classList.remove('offline');
        statusText.textContent = '服务器已连接';
    } else {
        statusEl.classList.add('offline');
        statusEl.classList.remove('online');
        statusText.textContent = '服务器未连接';
    }
}

// 加载本地最高分
function loadHighScore() {
    const saved = localStorage.getItem('snakeHighScore');
    if (saved) {
        gameState.highScore = parseInt(saved);
    }
}

// 保存本地最高分
function saveHighScore(score) {
    if (score > gameState.highScore) {
        gameState.highScore = score;
        localStorage.setItem('snakeHighScore', score.toString());
    }
}

// 页面切换
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.add('hidden');
    });
    document.getElementById(pageId).classList.remove('hidden');
}

// 开始游戏
function startGame() {
    const usernameInput = document.getElementById('username');
    const username = usernameInput.value.trim();
    
    if (!username) {
        alert('请输入用户名！');
        return;
    }
    
    gameState.username = username;
    
    if (gameState.online) {
        login(username);
    } else {
        gameState.online = false;
        goToSettings();
    }
}

// 登录到服务器
async function login(username) {
    try {
        const response = await fetch(`${API_BASE}/players/${username}`);
        if (response.ok) {
            const data = await response.json();
            if (data.high_score > gameState.highScore) {
                gameState.highScore = data.high_score;
            }
            gameState.online = true;
            goToSettings();
        } else {
            gameState.online = false;
            goToSettings();
        }
    } catch (error) {
        gameState.online = false;
        goToSettings();
    }
}

// 开始离线模式
function startOffline() {
    const usernameInput = document.getElementById('username');
    gameState.username = usernameInput.value.trim() || 'offline_player';
    gameState.online = false;
    goToSettings();
}

// 显示排行榜
async function showLeaderboard() {
    showPage('leaderboardPage');
    
    if (!gameState.online) {
        showLeaderboardList([]);
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/leaderboard?limit=10`);
        if (response.ok) {
            const leaderboard = await response.json();
            showLeaderboardList(leaderboard);
        } else {
            showLeaderboardList([]);
        }
    } catch (error) {
        showLeaderboardList([]);
    }
}

// 显示排行榜列表
function showLeaderboardList(leaderboard) {
    const listEl = document.getElementById('leaderboardList');
    listEl.innerHTML = '';
    
    if (leaderboard.length === 0) {
        listEl.innerHTML = '<p style="text-align: center; color: #BDC3C7;">暂无记录</p>';
        return;
    }
    
    leaderboard.forEach((entry, index) => {
        const item = document.createElement('div');
        item.className = `leaderboard-item rank-${index + 1}`;
        item.innerHTML = `
            <div class="rank-badge">${index + 1}</div>
            <span>${entry.username}</span>
            <strong>${entry.score}</strong>
        `;
        listEl.appendChild(item);
    });
}

// 返回登录页面
function backToLogin() {
    stopGame();
    showPage('loginPage');
}

// 进入设置页面
function goToSettings() {
    showPage('settingsPage');
    // 根据当前游戏状态设置按钮选中状态
    document.querySelectorAll('.btn-mode').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.mode === gameState.mode) {
            btn.classList.add('active');
        }
    });
    document.querySelectorAll('.btn-difficulty').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.difficulty === gameState.difficulty) {
            btn.classList.add('active');
        }
    });
    document.querySelectorAll('.btn-skin').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.skin === gameState.skin) {
            btn.classList.add('active');
        }
    });
}

// 选择游戏模式
function selectMode(mode) {
    gameState.mode = mode;
    document.querySelectorAll('.btn-mode').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.mode === mode) {
            btn.classList.add('active');
        }
    });
}

// 选择难度
function selectDifficulty(difficulty) {
    gameState.difficulty = difficulty;
    document.querySelectorAll('.btn-difficulty').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.difficulty === difficulty) {
            btn.classList.add('active');
        }
    });
}

// 选择皮肤
function selectSkin(skin) {
    gameState.skin = skin;
    document.querySelectorAll('.btn-skin').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.skin === skin) {
            btn.classList.add('active');
        }
    });
}

// 进入游戏
function enterGame() {
    showPage('gamePage');
    initGame();
}

// 初始化游戏
function initGame() {
    // 重置游戏状态
    gameState.score = 0;
    gameState.level = 1;
    gameState.paused = false;
    gameState.gameOver = false;
    gameState.combo = 0;
    gameState.activeEffects = {};
    gameState.items = [];
    gameState.particles = [];
    gameState.walls = [];
    gameState.portals = [];
    gameState.brittleFloors = [];
    gameState.springBoards = [];
    gameState.iceFloors = [];
    gameState.lava = [];
    gameState.traps = [];
    gameState.aiSnakes = [];
    gameState.gameStartTime = Date.now();
    gameState.bossLevel = 1;
    gameState.boss = null;
    // 重置玩家血量（Boss模式）
    gameState.playerHealth = 3;
    gameState.maxPlayerHealth = 3;
    // 重置统计数据
    gameState.totalKills = 0;
    gameState.totalItemsUsed = 0;
    gameState.maxCombo = 0;
    gameState.playTime = 0;
    gameState.raceTime = 60; // 竞速模式初始60秒
    gameState.hasEatenFirstFood = false; // 重置第一次吃食物标志
    gameState.backgroundStars = [];
    gameState.comboAnimations = [];
    gameState.scaleAnimations = [];
    
    // 初始化背景星星
    for (let i = 0; i < 50; i++) {
        gameState.backgroundStars.push(new StarParticle(CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT));
    }
    foods = [];
    
    // 初始化蛇
    snake.body = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    snake.direction = 'right';
    snake.nextDirection = 'right';

    // 生成游戏元素
    generateWalls();
    generatePortals();
    
    generateSpringBoards();
    generateIceFloors();
    generateBrittleFloors();
    ensureMinFood();

    // 创建 AI 蛇（经典模式和竞速模式在开始时就创建）
    if (gameState.mode !== 'survival' && gameState.mode !== 'boss') {
        // 根据难度创建对应数量的 AI 蛇
        const aiCount = gameState.difficulty === '简单' ? 2 : 3;
        for (let i = 0; i < aiCount; i++) {
            generateAISnake();
        }
    }

    // 更新显示
    updateDisplay();

    // 开始游戏循环
    startGameLoop();

    // 绑定键盘事件
    document.addEventListener('keydown', handleKeyDown);
}

// 开始游戏循环
function startGameLoop() {
    if (gameLoopId) {
        cancelAnimationFrame(gameLoopId);
    }

    // 初始化倒计时时间点
    lastSecondTime = Date.now();
    lastUpdateTime = Date.now();

    const speed = CONFIG.GAME_SPEEDS[gameState.difficulty];
    gameLoopId = requestAnimationFrame(gameLoop);
}

// 停止游戏循环
function stopGameLoop() {
    if (gameLoopId) {
        cancelAnimationFrame(gameLoopId);
        gameLoopId = null;
    }
    document.removeEventListener('keydown', handleKeyDown);

    // 清理连击定时器
    if (gameState.comboTimer) {
        clearTimeout(gameState.comboTimer);
        gameState.comboTimer = null;
    }

    // 清理所有定时器
    const timers = document.querySelectorAll('[data-timer]');
    timers.forEach(timer => {
        const timerId = parseInt(timer.dataset.timer);
        clearTimeout(timerId);
        timer.remove();
    });
}

// 游戏主循环
function gameLoop() {
    if (gameState.paused || gameState.gameOver) {
        return;
    }

    const currentTime = Date.now();
    const speed = CONFIG.GAME_SPEEDS[gameState.difficulty];
    const updateInterval = 1000 / speed;

    // 控制游戏更新频率
    if (currentTime - lastUpdateTime >= updateInterval) {
        lastUpdateTime = currentTime;

        // 竞速模式倒计时 - 每秒更新一次
        if (gameState.mode === 'speed') {
            const elapsed = currentTime - lastSecondTime;

            if (elapsed >= 1000) {
                gameState.raceTime--;
                lastSecondTime = currentTime;
                updateDisplay();

                // 时间到则游戏结束
                if (gameState.raceTime <= 0) {
                    gameOver();
                    return;
                }
            }
        } else {
            // 其他模式 - 每秒更新已玩时间
            const elapsed = currentTime - lastSecondTime;
            if (elapsed >= 1000) {
                gameState.playTime++;
                lastSecondTime = currentTime;
                updateDisplay();
            }
        }

        update();
    }

    // 渲染（每帧都渲染，保持流畅）
    draw();

    // 40%概率生成道具
    if (Math.random() < 0.004 && gameState.items.length < 2) {
        generateItem();
    }

    // 随机生成额外食物
    if (Math.random() < 0.01) {
        generateFood();
    }

    // 清理过期食物
    const now = Date.now();
    foods = foods.filter(f => f.lifetime > now);

    // 确保最少食物数量
    ensureMinFood();

    // 继续下一帧
    gameLoopId = requestAnimationFrame(gameLoop);
}

// 更新粒子
function updateParticles() {
    const MAX_PARTICLES = 100; // 最大粒子数量限制

    // 限制粒子数量，移除最旧的粒子
    if (gameState.particles.length > MAX_PARTICLES) {
        gameState.particles = gameState.particles.slice(-MAX_PARTICLES);
    }

    gameState.particles = gameState.particles.filter(particle => {
        particle.update();
        return particle.isAlive();
    });

    // 更新碰撞特效
    gameState.collisionEffects = gameState.collisionEffects.filter(effect => {
        effect.update();
        return effect.isAlive();
    });

    // 更新背景星星
    gameState.backgroundStars.forEach(star => star.update());

    // 更新连击动画
    gameState.comboAnimations = gameState.comboAnimations.filter(anim => {
        anim.update();
        return anim.isAlive();
    });

    // 更新缩放动画
    gameState.scaleAnimations = gameState.scaleAnimations.filter(anim => {
        anim.update();
        return anim.isAlive();
    });
}

// 创建粒子
function createParticles(x, y, color, count = 10) {
    const MAX_PARTICLES = 100; // 最大粒子数量限制

    // 如果粒子数量过多，不创建新粒子
    if (gameState.particles.length >= MAX_PARTICLES) {
        return;
    }

    // 限制单次创建的粒子数量
    const actualCount = Math.min(count, MAX_PARTICLES - gameState.particles.length);

    for (let i = 0; i < actualCount; i++) {
        gameState.particles.push(new Particle(x, y, color));
    }
}

// 食物动画效果类
class FoodAnimation {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.scale = 1.5;
        this.alpha = 1.0;
        this.life = 1.0;
    }

    update() {
        this.scale -= 0.05;
        this.alpha -= 0.05;
        this.life -= 0.05;
    }

    draw(ctx) {
        if (this.life <= 0) return;

        const size = CONFIG.BLOCK_SIZE * this.scale;
        const offset = (CONFIG.BLOCK_SIZE - size) / 2;

        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(
            this.x * CONFIG.BLOCK_SIZE + CONFIG.BLOCK_SIZE / 2,
            this.y * CONFIG.BLOCK_SIZE + CONFIG.BLOCK_SIZE / 2,
            size / 2,
            0,
            Math.PI * 2
        );
        ctx.fill();
        ctx.globalAlpha = 1.0;
    }

    isAlive() {
        return this.life > 0;
    }
}

// 存储食物动画
let foodAnimations = [];

// 创建食物动画
function createFoodAnimation(x, y, color) {
    foodAnimations.push(new FoodAnimation(x, y, color));
}

// Boss蛇类
class BossSnake {
    constructor(level) {
        this.level = level;
        this.color = '#FF0000';
        this.body = [];
        this.length = 5 + level * 2;
        this.health = level * 3;
        this.maxHealth = this.health;
        this.trail = [];
        this.trailTimer = 0;
        this.direction = 'left';
        this.lastUpdate = 0;
        this.updateInterval = Math.max(150, 400 - level * 30);
        
        // 从角落生成
        const corner = Math.random() < 0.5 ? 'top-left' : 'bottom-right';
        if (corner === 'top-left') {
            this.x = 2;
            this.y = 2;
        } else {
            this.x = CONFIG.CANVAS_WIDTH / CONFIG.BLOCK_SIZE - 3;
            this.y = CONFIG.CANVAS_HEIGHT / CONFIG.BLOCK_SIZE - 3;
        }
        
        // 初始化身体
        for (let i = 0; i < this.length; i++) {
            this.body.push({
                x: this.x - i,
                y: this.y
            });
        }
    }
    
    update(playerHead, playerBody, food) {
        const now = Date.now();
        if (now - this.lastUpdate < this.updateInterval) return;
        this.lastUpdate = now;
        
        // 简单AI：60%追击玩家，40%抢食物
        if (Math.random() < 0.6 && playerBody.length > 0) {
            this.moveTowards(playerHead[playerBody.length - 1]);
        } else {
            this.moveTowards(food);
        }
        
        // 更新身体
        this.body.unshift({ x: this.x, y: this.y });
        if (this.body.length > this.length) {
            this.body.pop();
        }
        
        // 留下毒液轨迹
        this.trailTimer++;
        if (this.trailTimer >= 5) {
            this.trailTimer = 0;
            this.trail.push({
                x: this.x,
                y: this.y,
                time: now + 3000
            });
            if (this.trail.length > 10) {
                this.trail.shift();
            }
        }
        
        // 边界处理（Boss可以反弹）
        const maxX = CONFIG.CANVAS_WIDTH / CONFIG.BLOCK_SIZE - 1;
        const maxY = CONFIG.CANVAS_HEIGHT / CONFIG.BLOCK_SIZE - 1;
        
        if (this.x < 0 || this.x >= maxX || this.y < 0 || this.y >= maxY) {
            this.direction = this.getOppositeDirection();
        }
    }
    
    moveTowards(target) {
        const dx = target.x - this.x;
        const dy = target.y - this.y;
        
        if (Math.abs(dx) > Math.abs(dy)) {
            this.direction = dx > 0 ? 'right' : 'left';
        } else {
            this.direction = dy > 0 ? 'down' : 'up';
        }
        
        this.move();
    }
    
    move() {
        switch (this.direction) {
            case 'up': this.y--; break;
            case 'down': this.y++; break;
            case 'left': this.x--; break;
            case 'right': this.x++; break;
        }
    }
    
    getOppositeDirection() {
        const opposites = {
            'up': 'down',
            'down': 'up',
            'left': 'right',
            'right': 'left'
        };
        return opposites[this.direction] || 'down';
    }
    
    takeDamage() {
        this.health--;
        return this.health <= 0;
    }
    
    draw(ctx) {
        // 绘制毒液轨迹
        const now = Date.now();
        this.trail = this.trail.filter(t => t.time > now);
        
        this.trail.forEach(pos => {
            const x = pos.x * CONFIG.BLOCK_SIZE;
            const y = pos.y * CONFIG.BLOCK_SIZE;
            const size = CONFIG.BLOCK_SIZE - 2;
            
            ctx.fillStyle = 'rgba(128, 0, 128, 0.6)';
            ctx.beginPath();
            ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
            ctx.fill();
        });
        
        // 绘制Boss蛇
        this.body.forEach((segment, index) => {
            const x = segment.x * CONFIG.BLOCK_SIZE;
            const y = segment.y * CONFIG.BLOCK_SIZE;
            const size = CONFIG.BLOCK_SIZE - 2;
            
            // 头部更大
            if (index === 0) {
                ctx.fillStyle = '#FF6B6B';
                ctx.fillRect(x - 2, y - 2, size + 4, size + 4);
                
                // 眼睛
                ctx.fillStyle = '#000';
                ctx.beginPath();
                ctx.arc(x + 6, y + 6, 3, 0, Math.PI * 2);
                ctx.arc(x + size - 6, y + 6, 3, 0, Math.PI * 2);
                ctx.fill();
            } else {
                // 渐变身体
                const gradient = ctx.createLinearGradient(x, y, x + size, y + size);
                gradient.addColorStop(0, '#FF0000');
                gradient.addColorStop(1, '#8B0000');
                ctx.fillStyle = gradient;
                ctx.fillRect(x, y, size, size);
            }
            
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 1;
            ctx.strokeRect(x, y, size, size);
        });
        
        // 绘制血条
        if (this.health > 0) {
            const barWidth = 100;
            const barHeight = 10;
            const barX = this.x * CONFIG.BLOCK_SIZE - 30;
            const barY = this.y * CONFIG.BLOCK_SIZE - 15;
            
            ctx.fillStyle = '#333';
            ctx.fillRect(barX, barY, barWidth, barHeight);
            
            ctx.fillStyle = '#FF0000';
            ctx.fillRect(barX, barY, barWidth * (this.health / this.maxHealth), barHeight);
            
                    ctx.strokeStyle = '#fff';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(barX, barY, barWidth, barHeight);
                    }
                }
            }
            
            // AI蛇类
            class AISnake {
                constructor(level, type = 'normal') {
                    this.level = level;
                    this.type = type; // 'speed', 'defense', 'attack', 'normal'
                    this.body = [];
                    this.direction = 'right';
                    this.lastUpdate = 0;
                    this.alive = true;
                    this.pathCache = new Map(); // 路径缓存
                    this.cacheExpiry = 500; // 缓存过期时间（毫秒）

                    // 根据类型设置属性
                    switch (type) {
                        case 'speed':
                            this.color = '#FF6347'; // 红色
                            this.length = 2 + Math.floor(level / 3); // 短身体
                            this.updateInterval = 300; // 快速移动
                            this.name = '速度型';
                            break;
                        case 'defense':
                            this.color = '#9370DB'; // 紫色
                            this.length = 5 + level; // 长身体
                            this.updateInterval = 600; // 慢速移动
                            this.name = '防御型';
                            break;
                        case 'attack':
                            this.color = '#FF4500'; // 橙红色
                            this.length = 3 + Math.floor(level / 2);
                            this.updateInterval = 400; // 中速移动
                            this.aggressive = true; // 攻击性
                            this.name = '攻击型';
                            break;
                        default: // normal
                            this.color = '#00BFFF'; // 蓝色
                            this.length = 3 + Math.floor(level / 2);
                            this.updateInterval = 500;
                            this.name = '普通型';
                    }

                    // 随机位置生成
                    let valid = false;
                    let attempts = 0;

                    while (!valid && attempts < 100) {
                        this.x = Math.floor(Math.random() * (CONFIG.CANVAS_WIDTH / CONFIG.BLOCK_SIZE - 4)) + 2;
                        this.y = Math.floor(Math.random() * (CONFIG.CANVAS_HEIGHT / CONFIG.BLOCK_SIZE - 4)) + 2;

                        // 确保不在玩家附近
                        const playerHead = snake.body[0];
                        const dist = Math.abs(this.x - playerHead.x) + Math.abs(this.y - playerHead.y);

                        if (dist > 10) {
                            valid = true;
                        }
                        attempts++;
                    }

                    // 初始化身体
                    for (let i = 0; i < this.length; i++) {
                        this.body.push({
                            x: this.x - i,
                            y: this.y
                        });
                    }
                }
                
                update(playerHead, foodList) {
                        if (!this.alive) return;

                        const now = Date.now();
                        if (now - this.lastUpdate < this.updateInterval) return;
                        this.lastUpdate = now;

                        // 根据类型选择不同的行为
                        if (this.type === 'attack' && this.aggressive) {
                            // 攻击型：60%追击玩家，40%抢食物
                            if (Math.random() < 0.6) {
                                this.moveTowards(playerHead);
                            } else {
                                this.findAndMoveToFood(foodList);
                            }
                        } else if (this.type === 'speed') {
                            // 速度型：快速抢食物，90%概率向食物移动
                            this.findAndMoveToFood(foodList);
                        } else if (this.type === 'defense') {
                            // 防御型：谨慎移动，避开玩家，50%概率随机
                            if (Math.random() < 0.5) {
                                this.avoidPlayer(playerHead);
                            } else {
                                this.findAndMoveToFood(foodList);
                            }
                        } else {
                            // 普通型：找最近的食物
                            this.findAndMoveToFood(foodList);
                        }
                        
                        // 执行移动
                        switch (this.direction) {
                            case 'up': this.y--; break;
                            case 'down': this.y++; break;
                            case 'left': this.x--; break;
                            case 'right': this.x++; break;
                        }
                        
                        // 更新身体：头部插入新位置
                        this.body.unshift({ x: this.x, y: this.y });
                        if (this.body.length > this.length) {
                            this.body.pop();
                        }
                        
                        // 边界检查 - 反弹而不是死亡
                        const maxX = CONFIG.CANVAS_WIDTH / CONFIG.BLOCK_SIZE - 1;
                        const maxY = CONFIG.CANVAS_HEIGHT / CONFIG.BLOCK_SIZE - 1;

                        if (this.x < 0) {
                            this.x = 0;
                            this.direction = 'right';
                        } else if (this.x >= maxX) {
                            this.x = maxX;
                            this.direction = 'left';
                        } else if (this.y < 0) {
                            this.y = 0;
                            this.direction = 'down';
                        } else if (this.y >= maxY) {
                            this.y = maxY;
                            this.direction = 'up';
                        }

                        // 墙壁检查 - 撞墙时改变方向
                        if (gameState.walls.some(wall => wall.x === this.x && wall.y === this.y)) {
                            // 回退到上一步
                            this.body.shift();
                            this.x = this.body[0].x;
                            this.y = this.body[0].y;

                            // 随机改变方向
                            this.randomMove();
                        }
                    }                moveTowards(target) {
                    const dx = target.x - this.x;
                    const dy = target.y - this.y;
                    
                    // 70%概率向目标移动，30%随机（降低智商）
                    if (Math.random() < 0.7) {
                        if (Math.abs(dx) > Math.abs(dy)) {
                            this.direction = dx > 0 ? 'right' : 'left';
                        } else {
                            this.direction = dy > 0 ? 'down' : 'up';
                        }
                    } else {
                        this.randomMove();
                    }
                    
                    this.move();
                }
                
                randomMove() {
                    const directions = ['up', 'down', 'left', 'right'];
                    const opposites = {
                        'up': 'down',
                        'down': 'up',
                        'left': 'right',
                        'right': 'left'
                    };
                    
                    // 避免直接反向
                    const validDirs = directions.filter(d => d !== opposites[this.direction]);
                    this.direction = validDirs[Math.floor(Math.random() * validDirs.length)];
                    this.move();
                }
                
                move() {
                    switch (this.direction) {
                        case 'up': this.y--; break;
                        case 'down': this.y++; break;
                        case 'left': this.x--; break;
                        case 'right': this.x++; break;
                    }
                }

                findAndMoveToFood(foodList) {
                    let closestFood = null;
                    let closestDist = Infinity;

                    foods.forEach(food => {
                        const dist = Math.abs(this.x - food.x) + Math.abs(this.y - food.y);
                        if (dist < closestDist) {
                            closestDist = dist;
                            closestFood = food;
                        }
                    });

                    if (closestFood) {
                        const dx = closestFood.x - this.x;
                        const dy = closestFood.y - this.y;

                        // 根据类型调整智能度
                        const smartness = this.type === 'speed' ? 0.9 : 0.7;

                        if (Math.random() < smartness) {
                            if (Math.abs(dx) > Math.abs(dy)) {
                                this.direction = dx > 0 ? 'right' : 'left';
                            } else {
                                this.direction = dy > 0 ? 'down' : 'up';
                            }
                        } else {
                            this.randomMove();
                        }
                    } else {
                        this.randomMove();
                    }

                    this.move();
                }

                moveTowards(target) {
                    const dx = target.x - this.x;
                    const dy = target.y - this.y;

                    if (Math.random() < 0.8) {
                        if (Math.abs(dx) > Math.abs(dy)) {
                            this.direction = dx > 0 ? 'right' : 'left';
                        } else {
                            this.direction = dy > 0 ? 'down' : 'up';
                        }
                    } else {
                        this.randomMove();
                    }

                    this.move();
                }

                avoidPlayer(playerHead) {
                    const dx = playerHead.x - this.x;
                    const dy = playerHead.y - this.y;
                    const dist = Math.abs(dx) + Math.abs(dy);

                    // 如果玩家太近，反向移动
                    if (dist < 5) {
                        if (Math.abs(dx) > Math.abs(dy)) {
                            this.direction = dx > 0 ? 'left' : 'right';
                        } else {
                            this.direction = dy > 0 ? 'up' : 'down';
                        }
                    } else {
                        this.randomMove();
                    }

                    this.move();
                }
                
                die() {
                    this.alive = false;
                }
                
                draw(ctx) {
                    if (!this.alive) return;

                    this.body.forEach((segment, index) => {
                        const x = segment.x * CONFIG.BLOCK_SIZE;
                        const y = segment.y * CONFIG.BLOCK_SIZE;
                        const size = CONFIG.BLOCK_SIZE;

                        // 统一使用固定颜色（天蓝色）
                        ctx.fillStyle = '#00BFFF';

                        // 绘制完整的方块，无间隙
                        ctx.fillRect(x, y, size, size);

                        // 头部添加边框
                        if (index === 0) {
                            ctx.strokeStyle = '#000';
                            ctx.lineWidth = 2;
                            ctx.strokeRect(x, y, size, size);
                        }
                    });
                }
            }
            
            // 生成AI蛇
            function generateAISnake() {
                // 根据难度设置最大 AI 蛇数量
                const maxAI = gameState.difficulty === '简单' ? 2 : 3;
                if (gameState.aiSnakes.length >= maxAI) return; // 达到最大数量

                // 随机选择 AI 类型
                const types = ['normal', 'speed', 'defense', 'attack'];
                const typeWeights = gameState.difficulty === '简单' 
                    ? [0.6, 0.2, 0.1, 0.1] // 简单：普通型多
                    : [0.3, 0.2, 0.2, 0.3]; // 中等/困难：各类型均衡

                let random = Math.random();
                let cumulative = 0;
                let selectedType = 'normal';

                for (let i = 0; i < types.length; i++) {
                    cumulative += typeWeights[i];
                    if (random < cumulative) {
                        selectedType = types[i];
                        break;
                    }
                }

                const aiSnake = new AISnake(gameState.level, selectedType);
                gameState.aiSnakes.push(aiSnake);
            }
            
            // 检查是否需要生成Boss
function checkBossSpawn() {
    if (gameState.mode === 'boss' && !gameState.boss && gameState.score >= 20 * (gameState.bossLevel || 1)) {
        gameState.bossLevel = (gameState.bossLevel || 1);
        gameState.boss = new BossSnake(gameState.bossLevel);
        showBossNotification(gameState.bossLevel);
    }
}

// 显示Boss出现通知
function showBossNotification(level) {
    const notification = document.createElement('div');
    notification.className = 'boss-notification';
    notification.innerHTML = `
        <div class="boss-content">
            <span class="boss-icon">👹</span>
            <div class="boss-text">
                <div class="boss-title">Boss出现!</div>
                <div class="boss-level">Lv.${level}</div>
            </div>
        </div>
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// AI蛇死亡变成食物
function turnSnakeToFood(aiSnake) {
    aiSnake.body.forEach((segment, index) => {
        // 每隔一段距离生成一个食物
        if (index % 2 === 0) {
            const food = {
                x: segment.x,
                y: segment.y,
                type: 'normal',
                lifetime: Date.now() + 10000
            };
            foods.push(food);
            
            // 创建爆炸粒子效果
            const centerX = segment.x * CONFIG.BLOCK_SIZE + CONFIG.BLOCK_SIZE / 2;
            const centerY = segment.y * CONFIG.BLOCK_SIZE + CONFIG.BLOCK_SIZE / 2;
            
            // 普通粒子
            createParticles(centerX, centerY, '#00BFFF', 5);
        }
    });
    
    soundManager.play('achievement');
}

// 检查成就
function checkAchievements() {
    const achievements = [];
    
    for (const [key, achievement] of Object.entries(CONFIG.ACHIEVEMENTS)) {
        if (!gameState.achievements[key] && gameState.score >= achievement.condition) {
            gameState.achievements[key] = true;
            achievements.push(achievement);
            soundManager.play('achievement');
            showAchievementNotification(achievement);
        }
    }
    
    return achievements;
}

// 显示成就通知
function showAchievementNotification(achievement) {
    const notification = document.getElementById('achievementNotification');
    const achievementName = document.getElementById('achievementName');
    
    achievementName.textContent = achievement.name;
    notification.classList.remove('hidden');
    
    // 3秒后自动隐藏
    setTimeout(() => {
        notification.classList.add('hidden');
    }, 3000);
}

// 更新游戏状态
function update() {
    // 更新方向
    snake.direction = snake.nextDirection;
    
    // 计算新的头部位置
    const head = { ...snake.body[0] };
    
    switch (snake.direction) {
        case 'up':
            head.y--;
            break;
        case 'down':
            head.y++;
            break;
        case 'left':
            head.x--;
            break;
        case 'right':
            head.x++;
            break;
    }
    
    // 检查传送门
    const enteredPortal = gameState.portals.find(p => p.x === head.x && p.y === head.y);
    if (enteredPortal) {
        const exitPortal = gameState.portals.find(p => p.type !== enteredPortal.type);
        if (exitPortal) {
            head.x = exitPortal.x;
            head.y = exitPortal.y;
            // 根据方向继续移动，避免立即再次进入
            switch (snake.direction) {
                case 'up': head.y--; break;
                case 'down': head.y++; break;
                case 'left': head.x--; break;
                case 'right': head.x++; break;
            }
            soundManager.play('item');
        }
    }

        // 检查弹簧板 - 弹射效果
      const onSpringBoard = gameState.springBoards.find(sb => sb.x === head.x && sb.y === head.y);
      if (onSpringBoard) {
        triggerScreenShake(5, 10); // 触发屏幕震动
        soundManager.play('spring');
        // 根据当前方向弹射多步
        for (let i = 0; i < onSpringBoard.power; i++) {            switch (snake.direction) {
                case 'up': head.y--; break;
                case 'down': head.y++; break;
                case 'left': head.x--; break;
                case 'right': head.x++; break;
            }
            // 边界检查
            if (head.x < 0 || head.x >= CONFIG.CANVAS_WIDTH / CONFIG.BLOCK_SIZE ||
                head.y < 0 || head.y >= CONFIG.CANVAS_HEIGHT / CONFIG.BLOCK_SIZE) {
                break;
            }
        }
    }

    // 检查冰面 - 滑行效果
    let onIce = gameState.iceFloors.some(ice => ice.x === head.x && ice.y === head.y);
    if (onIce) {
        // 冰面滑行 - 自动向前滑行2-3格
        const slideDistance = 2 + Math.floor(Math.random() * 2); // 2-3格
        soundManager.play('ice');
        for (let i = 0; i < slideDistance; i++) {
            // 检查下一个位置是否还是冰面
            const nextX = head.x + (snake.direction === 'right' ? 1 : snake.direction === 'left' ? -1 : 0);
            const nextY = head.y + (snake.direction === 'down' ? 1 : snake.direction === 'up' ? -1 : 0);

            // 边界检查
            if (nextX < 0 || nextX >= CONFIG.CANVAS_WIDTH / CONFIG.BLOCK_SIZE ||
                nextY < 0 || nextY >= CONFIG.CANVAS_HEIGHT / CONFIG.BLOCK_SIZE) {
                break;
            }

            // 检查是否有障碍物（墙壁、传送门、易碎地板）
            const hitWall = gameState.walls.some(w => w.x === nextX && w.y === nextY);
            const hitPortal = gameState.portals.some(p => p.x === nextX && p.y === nextY);
            const hitBrittle = gameState.brittleFloors.some(b => b.x === nextX && b.y === nextY && !b.broken);

            if (hitWall || hitBrittle) {
                break; // 撞到障碍物停止
            }

            // 继续滑行
            if (snake.direction === 'right') head.x++;
            else if (snake.direction === 'left') head.x--;
            else if (snake.direction === 'down') head.y++;
            else if (snake.direction === 'up') head.y--;

            // 如果遇到传送门，传送后停止滑行
            const enteredPortal = gameState.portals.find(p => p.x === head.x && p.y === head.y);
            if (enteredPortal) {
                const exitPortal = gameState.portals.find(p => p.type !== enteredPortal.type);
                if (exitPortal) {
                    head.x = exitPortal.x;
                    head.y = exitPortal.y;
                }
                break;
            }

            // 如果新位置不是冰面，停止滑行
            const stillOnIce = gameState.iceFloors.some(ice => ice.x === head.x && ice.y === head.y);
            if (!stillOnIce) {
                break;
            }
        }
        soundManager.play('item'); // 播放滑行音效
    }

    // 检查碰撞（无敌状态下边界穿墙）
    if (gameState.activeEffects.invincible || gameState.activeEffects.ghost) {
        if (head.x < 0) head.x = CONFIG.CANVAS_WIDTH / CONFIG.BLOCK_SIZE - 1;
        if (head.x >= CONFIG.CANVAS_WIDTH / CONFIG.BLOCK_SIZE) head.x = 0;
        if (head.y < 0) head.y = CONFIG.CANVAS_HEIGHT / CONFIG.BLOCK_SIZE - 1;
        if (head.y >= CONFIG.CANVAS_HEIGHT / CONFIG.BLOCK_SIZE) head.y = 0;
    }
    
    // 检查碰撞
    if (checkCollision(head)) {
        gameOver();
        return;
    }
    
    // 添加新头部
    snake.body.unshift(head);

    // 检查是否在易碎地板上
    const onBrittleFloor = gameState.brittleFloors.find(floor => floor.x === head.x && floor.y === head.y);
    if (onBrittleFloor && !onBrittleFloor.broken) {
        // 第一次踩上，地板破碎
        onBrittleFloor.broken = true;
        soundManager.play('brittleBreak');
        createParticles(
            head.x * CONFIG.BLOCK_SIZE + CONFIG.BLOCK_SIZE / 2,
            head.y * CONFIG.BLOCK_SIZE + CONFIG.BLOCK_SIZE / 2,
            '#696969',
            8
        );
    } else if (onBrittleFloor && onBrittleFloor.broken) {
        // 踩在已破碎的地板上，掉落（游戏结束）
        if (!gameState.activeEffects.invincible && !gameState.activeEffects.shield) {
            soundManager.play('brittleFall');
            gameOver();
            return;
        }
    }

    // 检查是否吃到食物
    let ateFood = false;
    foods = foods.filter(f => {
        if (head.x === f.x && head.y === f.y) {
            const foodInfo = CONFIG.FOOD_TYPES[f.type];
            let points = foodInfo.points;

            // 先增加连击数（只有正分食物才增加连击）
            if (points > 0) {
                updateCombo();
            }

            // 应用连击加成
            const comboBonus = getComboBonus();

            // 双倍积分效果
            if (gameState.activeEffects.doubleScore && points > 0) {
                points *= 2;
            }

            if (points > 0) {
                points = Math.floor(points * comboBonus);
                gameState.score += points;
            } else if (points < 0 && snake.body.length > 3) {
                // 毒苹果减少蛇身
                snake.body.splice(0, Math.abs(points));
            }

            // 播放音效
            if (f.type === 'golden') {
                soundManager.play('golden');
            } else if (f.type === 'poison') {
                soundManager.play('poison');
            } else {
                soundManager.play('eat');
            }

            // 创建粒子
            createParticles(
                head.x * CONFIG.BLOCK_SIZE + CONFIG.BLOCK_SIZE / 2,
                head.y * CONFIG.BLOCK_SIZE + CONFIG.BLOCK_SIZE / 2,
                foodInfo.color,
                15
            );

            ateFood = true;
            // 创建食物动画效果
            createFoodAnimation(f.x, f.y, f.type === 'golden' ? '#FFD700' : f.type === 'poison' ? '#800080' : '#E74C3C');
            return false; // 移除被吃掉的食物
        }
        return true;
    });
    
    if (ateFood) {
        // 清理过期食物
        const now = Date.now();
        foods = foods.filter(f => f.lifetime > now);
        
        // 确保最少食物数量
        ensureMinFood();
        
        updateDisplay();
        
        // 检查关卡升级
        checkLevelUp();
        
        // 检查成就
        checkAchievements();
    } else {
        // 移除尾部
        snake.body.pop();
    }
    
    // 检查是否吃到道具
    gameState.items = gameState.items.filter(item => {
        if (head.x === item.x && head.y === item.y) {
            activateItem(item.type);
            soundManager.play('item');
            createParticles(
                head.x * CONFIG.BLOCK_SIZE + CONFIG.BLOCK_SIZE / 2,
                head.y * CONFIG.BLOCK_SIZE + CONFIG.BLOCK_SIZE / 2,
                CONFIG.ITEM_TYPES[item.type].color,
                20
            );
            return false;
        }
        return true;
    });
    
    // 清理过期道具
    gameState.items = gameState.items.filter(item => item.lifetime > Date.now());
    
    // 清理过期效果
    updateEffects();
    
    // 更新粒子
    updateParticles();

    // 更新食物动画
    foodAnimations = foodAnimations.filter(anim => {
        anim.update();
        return anim.isAlive();
    });

    // 更新Boss
    if (gameState.boss) {
        // 找最近的食物
        const closestFood = foods.length > 0 ? foods.reduce((closest, f) => {
            const dist1 = Math.abs(gameState.boss.x - f.x) + Math.abs(gameState.boss.y - f.y);
            const dist2 = Math.abs(gameState.boss.x - closest.x) + Math.abs(gameState.boss.y - closest.y);
            return dist1 < dist2 ? f : closest;
        }) : null;
        
        gameState.boss.update(snake.body, snake.body, closestFood || { x: 10, y: 10 });
        
        // 检查玩家是否撞到Boss
        const playerHead = snake.body[0];
        if (gameState.boss.body.some(seg => seg.x === playerHead.x && seg.y === playerHead.y)) {
            if (!gameState.activeEffects.invincible && !gameState.activeEffects.shield) {
                // 玩家撞到Boss，Boss受到伤害，玩家不立即死亡
                gameState.boss.takeDamage();
                if (snake.body.length > 3) {
                    snake.body.splice(0, 1);
                }
                updateDisplay();
                return;
            }
        }
        
        // 检查玩家是否踩到Boss毒液
        if (gameState.boss.trail.some(t => t.x === playerHead.x && t.y === playerHead.y)) {
            if (!gameState.activeEffects.invincible && !gameState.activeEffects.shield) {
                if (snake.body.length > 3) {
                    snake.body.splice(0, 1);
                }
            }
        }
        
        // 检查Boss是否死亡
        if (gameState.boss.health <= 0) {
            gameState.boss = null;
            gameState.bossLevel++;
            gameState.score += 20; // 击败Boss奖励
            soundManager.play('achievement');
        }
    }
    
    // 检查Boss生成
    checkBossSpawn();

    

    // 更新AI蛇
    gameState.aiSnakes = gameState.aiSnakes.filter(ai => ai.alive);
    gameState.aiSnakes.forEach(ai => ai.update(snake.body[0], foods));

    // 自动补充 AI 蛇（如果不是生存模式和Boss模式）
    if (gameState.mode !== 'survival' && gameState.mode !== 'boss') {
        const targetAI = gameState.difficulty === '简单' ? 2 : 3;
        if (gameState.aiSnakes.length < targetAI) {
            // 有一定概率补充 AI 蛇
            if (Math.random() < 0.3) { // 30% 概率每帧检查
                generateAISnake();
            }
        }
    }

    // AI 蛇之间的碰撞检测 - 防止身体重合
    for (let i = 0; i < gameState.aiSnakes.length; i++) {
        const ai1 = gameState.aiSnakes[i];
        if (!ai1.alive) continue;

        // 检查 ai1 是否撞到其他 AI 蛇
        for (let j = i + 1; j < gameState.aiSnakes.length; j++) {
            const ai2 = gameState.aiSnakes[j];
            if (!ai2.alive) continue;

            // 检查 ai1 头部是否撞到 ai2 身体
            if (ai2.body.some(seg => seg.x === ai1.x && seg.y === ai1.y)) {
                ai1.die();
                turnSnakeToFood(ai1);
            }

            // 检查 ai2 头部是否撞到 ai1 身体
            if (ai1.body.some(seg => seg.x === ai2.x && seg.y === ai2.y)) {
                ai2.die();
                turnSnakeToFood(ai2);
            }
        }
    }

    // 检查AI蛇头部是否碰到玩家蛇身体（Boss模式扣血）
    if (gameState.mode === 'boss' && !gameState.activeEffects.invincible) {
        gameState.aiSnakes.forEach(ai => {
            if (!ai.alive) return;

            const aiHead = ai.body[0];
            
            // 检查AI蛇头部是否碰到玩家蛇身体（不包括头部）
            if (snake.body.some((seg, index) => index > 0 && seg.x === aiHead.x && seg.y === aiHead.y)) {
                if (!gameState.activeEffects.shield) {
                    takePlayerDamage();
                }
            }
        });
    }

    // 检查玩家是否撞到AI蛇
    const playerHead = snake.body[0];
    if (!gameState.activeEffects.invincible) {
        gameState.aiSnakes.forEach(ai => {
            if (!ai.alive) return;

            // 检查是否撞到AI蛇头部（index === 0）- AI蛇死亡
            if (ai.body[0].x === playerHead.x && ai.body[0].y === playerHead.y) {
                ai.die();
                turnSnakeToFood(ai);
                gameState.score += 10; // 撞到AI蛇头部奖励更高
                gameState.totalKills++; // 更新击杀统计
                soundManager.play('aiDeath'); // 播放AI死亡音效
                triggerScreenShake(3, 8); // 屏幕震动
                updateDisplay();
                return;
            }
            // 检查是否撞到AI蛇身体（index > 0）
            else if (ai.body.some((seg, index) => index > 0 && seg.x === playerHead.x && seg.y === playerHead.y)) {
                if (!gameState.activeEffects.shield) {
                    if (gameState.mode === 'boss') {
                        // Boss模式：扣血
                        takePlayerDamage();
                    } else {
                        // 其他模式：游戏结束
                        gameOver();
                        return;
                    }
                }
            }
        });
    }
}

// 激活道具效果
function activateItem(itemType) {
    const itemInfo = CONFIG.ITEM_TYPES[itemType];

    // 更新道具使用统计
    gameState.totalItemsUsed++;

    if (itemType === 'shrink') {
        // 立即缩小蛇身
        if (snake.body.length > 3) {
            snake.body.splice(0, 2);
        }
    } else if (itemType === 'timeBonus') {
        // 时间奖励：增加竞速模式倒计时
        if (gameState.mode === 'speed') {
            gameState.raceTime += 10; // 增加10秒
            updateDisplay();
        }
    } else if (itemType === 'heal') {
        // 治疗：恢复1点血量（Boss模式）
        if (gameState.mode === 'boss' && gameState.playerHealth < gameState.maxPlayerHealth) {
            gameState.playerHealth++;
            updateDisplay();
        }
    } else if (itemType === 'freeze') {
        // 冻结效果：降低游戏速度
        // 在实际游戏中可以通过调整gameLoopInterval实现
        gameState.activeEffects[itemType] = {
            endTime: Date.now() + itemInfo.duration
        };
    } else {
        // 持续效果
        gameState.activeEffects[itemType] = {
            endTime: Date.now() + itemInfo.duration
        };
    }
}

// 玩家扣血
function takePlayerDamage() {
    if (gameState.playerHealth > 0) {
        gameState.playerHealth--;
        soundManager.play('brittleBreak'); // 播放受伤音效
        triggerScreenShake(5, 10); // 屏幕震动
        updateDisplay();
        
        // 检查玩家血量
        checkPlayerHealth();
    }
}

// 检查玩家血量
function checkPlayerHealth() {
    if (gameState.playerHealth <= 0) {
        gameOver();
    }
}

// 更新效果状态
function updateEffects() {
    const now = Date.now();
    for (const key in gameState.activeEffects) {
        if (gameState.activeEffects[key].endTime <= now) {
            delete gameState.activeEffects[key];
        }
    }
}

// 检查碰撞
function checkCollision(head) {
    // 检查墙壁碰撞
    if (gameState.walls.some(wall => wall.x === head.x && wall.y === head.y)) {
        // 无敌或护盾状态可以穿过墙壁
        if (gameState.activeEffects.invincible || gameState.activeEffects.ghost) {
            return false;
        }
        // 护盾抵挡一次
        if (gameState.activeEffects.shield) {
            delete gameState.activeEffects.shield;
            // 屏幕震动反馈
            triggerScreenShake(5);
            // 添加碰撞特效
            gameState.collisionEffects.push(new CollisionEffect(
                head.x * CONFIG.BLOCK_SIZE + CONFIG.BLOCK_SIZE / 2,
                head.y * CONFIG.BLOCK_SIZE + CONFIG.BLOCK_SIZE / 2,
                '#32CD32' // 绿色表示护盾抵挡
            ));
            return false;
        }
        // 正常碰撞 - 添加碰撞特效
        gameState.collisionEffects.push(new CollisionEffect(
            head.x * CONFIG.BLOCK_SIZE + CONFIG.BLOCK_SIZE / 2,
            head.y * CONFIG.BLOCK_SIZE + CONFIG.BLOCK_SIZE / 2,
            '#8B4513' // 棕色表示墙壁碰撞
        ));
        return true;
    }

    

    // 检查边界碰撞（无敌状态已在update中处理）
    if (!gameState.activeEffects.invincible && !gameState.activeEffects.ghost) {
        if (head.x < 0 || head.x >= CONFIG.CANVAS_WIDTH / CONFIG.BLOCK_SIZE ||
            head.y < 0 || head.y >= CONFIG.CANVAS_HEIGHT / CONFIG.BLOCK_SIZE) {
            return true;
        }
    }

    // 不检查自身碰撞（玩家蛇撞到自己身体不会死亡）
    
    return false;
}

// 生成食物
function generateFood() {
    const maxX = CONFIG.CANVAS_WIDTH / CONFIG.BLOCK_SIZE - 1;
    const maxY = CONFIG.CANVAS_HEIGHT / CONFIG.BLOCK_SIZE - 1;
    
    let newFood;
    let onSnake, onWall, onPortal, onItem, onAI;
    
    // 随机选择食物类型
    const rand = Math.random();
    let type = 'normal';
    let cumulative = 0;
    
    for (const [key, value] of Object.entries(CONFIG.FOOD_TYPES)) {
        cumulative += value.probability;
        if (rand < cumulative) {
            type = key;
            break;
        }
    }
    
    do {
        newFood = {
            x: Math.floor(Math.random() * maxX),
            y: Math.floor(Math.random() * maxY),
            type: type,
            lifetime: Date.now() + 15000
        };
        
        onSnake = snake.body.some(segment => 
            segment.x === newFood.x && segment.y === newFood.y
        );
        onWall = gameState.walls.some(wall => 
            wall.x === newFood.x && wall.y === newFood.y
        );
        onPortal = gameState.portals.some(portal => 
            portal.x === newFood.x && portal.y === newFood.y
        );
        onItem = gameState.items.some(item => 
            item.x === newFood.x && item.y === newFood.y
        );
        onAI = gameState.aiSnakes.some(ai => 
            ai.body.some(seg => seg.x === newFood.x && seg.y === newFood.y)
        );
            } while (onSnake || onWall || onPortal || onItem || onAI);
    
    foods.push(newFood);
}

// 确保至少有一定数量的食物
function ensureMinFood() {
    const minFood = 3 + gameState.level; // 随关卡增加食物数量
    while (foods.length < minFood) {
        generateFood();
    }
}

// 生成墙壁
function generateWalls() {
    gameState.walls = [];
    const numWalls = 3 + gameState.level * 2;
    const centerMargin = 5;
    
    for (let i = 0; i < numWalls; i++) {
        let wall;
        let valid = false;
        let attempts = 0;
        
        while (!valid && attempts < 100) {
            wall = {
                x: Math.floor(Math.random() * (CONFIG.CANVAS_WIDTH / CONFIG.BLOCK_SIZE - 2)) + 1,
                y: Math.floor(Math.random() * (CONFIG.CANVAS_HEIGHT / CONFIG.BLOCK_SIZE - 2)) + 1
            };
            
            // 避免在中心区域生成
            const centerX = CONFIG.CANVAS_WIDTH / CONFIG.BLOCK_SIZE / 2;
            const centerY = CONFIG.CANVAS_HEIGHT / CONFIG.BLOCK_SIZE / 2;
            
            if (Math.abs(wall.x - centerX) > centerMargin || Math.abs(wall.y - centerY) > centerMargin) {
                valid = true;
                
                // 检查不与蛇重叠
                if (snake.body.some(seg => seg.x === wall.x && seg.y === wall.y)) {
                    valid = false;
                }
            }
            attempts++;
        }
        
        if (valid) {
            gameState.walls.push(wall);
        }
    }
}

// 生成传送门
function generatePortals() {
    gameState.portals = [];
    const portalTypes = ['A', 'B'];
    
    for (const type of portalTypes) {
        let portal;
        let valid = false;
        let attempts = 0;
        
        while (!valid && attempts < 100) {
            portal = {
                x: Math.floor(Math.random() * (CONFIG.CANVAS_WIDTH / CONFIG.BLOCK_SIZE - 4)) + 2,
                y: Math.floor(Math.random() * (CONFIG.CANVAS_HEIGHT / CONFIG.BLOCK_SIZE - 4)) + 2,
                type: type
            };
            
            valid = true;
            
            // 检查不与其他传送门重叠
            if (gameState.portals.some(p => Math.abs(p.x - portal.x) < 8 && Math.abs(p.y - portal.y) < 8)) {
                valid = false;
            }
            
            // 检查不与墙壁重叠
            if (gameState.walls.some(w => w.x === portal.x && w.y === portal.y)) {
                valid = false;
            }
            
            attempts++;
        }
        
        if (valid) {
            gameState.portals.push(portal);
        }
    }
}



// 生成弹簧板
function generateSpringBoards() {
    gameState.springBoards = [];
    const numSpringBoards = 2 + Math.floor(gameState.level / 4);

    for (let i = 0; i < numSpringBoards; i++) {
        let springBoard;
        let valid = false;
        let attempts = 0;

        while (!valid && attempts < 100) {
            springBoard = {
                x: Math.floor(Math.random() * (CONFIG.CANVAS_WIDTH / CONFIG.BLOCK_SIZE - 4)) + 2,
                y: Math.floor(Math.random() * (CONFIG.CANVAS_HEIGHT / CONFIG.BLOCK_SIZE - 4)) + 2,
                power: 2 + Math.floor(Math.random() * 2) // 弹射距离
            };

            // 检查不与蛇、墙壁、传送门重叠
            if (!snake.body.some(seg => seg.x === springBoard.x && seg.y === springBoard.y) &&
                !gameState.walls.some(w => w.x === springBoard.x && w.y === springBoard.y) &&
                !gameState.portals.some(p => p.x === springBoard.x && p.y === springBoard.y)) {
                valid = true;
            }
            attempts++;
        }

        if (valid) {
            gameState.springBoards.push(springBoard);
        }
    }
}

// 生成冰面
function generateIceFloors() {
    gameState.iceFloors = [];
    const numIceFloors = 3 + gameState.level;

    for (let i = 0; i < numIceFloors; i++) {
        let iceFloor;
        let valid = false;
        let attempts = 0;

        while (!valid && attempts < 100) {
            iceFloor = {
                x: Math.floor(Math.random() * (CONFIG.CANVAS_WIDTH / CONFIG.BLOCK_SIZE - 4)) + 2,
                y: Math.floor(Math.random() * (CONFIG.CANVAS_HEIGHT / CONFIG.BLOCK_SIZE - 4)) + 2
            };

            if (!snake.body.some(seg => seg.x === iceFloor.x && seg.y === iceFloor.y) &&
                !gameState.walls.some(w => w.x === iceFloor.x && w.y === iceFloor.y)) {
                valid = true;
            }
            attempts++;
        }

        if (valid) {
            gameState.iceFloors.push(iceFloor);
        }
    }
}

// 生成易碎地板
function generateBrittleFloors() {
    gameState.brittleFloors = [];
    const numBrittleFloors = 4 + Math.floor(gameState.level / 2);

    for (let i = 0; i < numBrittleFloors; i++) {
        let brittleFloor;
        let valid = false;
        let attempts = 0;

        while (!valid && attempts < 100) {
            brittleFloor = {
                x: Math.floor(Math.random() * (CONFIG.CANVAS_WIDTH / CONFIG.BLOCK_SIZE - 4)) + 2,
                y: Math.floor(Math.random() * (CONFIG.CANVAS_HEIGHT / CONFIG.BLOCK_SIZE - 4)) + 2,
                broken: false,
            };

            // 检查不与蛇、墙壁、传送门、冰面重叠
            if (!snake.body.some(seg => seg.x === brittleFloor.x && seg.y === brittleFloor.y) &&
                !gameState.walls.some(w => w.x === brittleFloor.x && w.y === brittleFloor.y) &&
                !gameState.portals.some(p => p.x === brittleFloor.x && p.y === brittleFloor.y) &&
                !gameState.iceFloors.some(ice => ice.x === brittleFloor.x && ice.y === brittleFloor.y)) {
                valid = true;
            }
            attempts++;
        }

        if (valid) {
            gameState.brittleFloors.push(brittleFloor);
        }
    }
}

// 检查关卡升级
function checkLevelUp() {
    const newLevel = Math.floor(gameState.score / 20) + 1;
    if (newLevel > gameState.level) {
        gameState.level = newLevel;
        // 重新生成墙壁
        generateWalls();
        // 增加难度提示
        showLevelUpNotification(gameState.level);
        // 播放升级音效
        soundManager.play('levelUp');
        // 触发屏幕震动
        triggerScreenShake(8, 15);
    }
}

// 显示关卡升级通知
function showLevelUpNotification(level) {
    const notification = document.createElement('div');
    notification.className = 'level-up-notification';
    notification.innerHTML = `
        <div class="level-up-content">
            <span class="level-up-icon">⬆️</span>
            <div class="level-up-text">
                <div class="level-up-title">关卡升级!</div>
                <div class="level-up-number">第 ${level} 关</div>
            </div>
        </div>
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 2000);
}

// 更新连击系统
function updateCombo() {
    if (gameState.comboTimer) {
        clearTimeout(gameState.comboTimer);
    }

    // 连击逻辑：
    // 第一次吃食物：combo=0（不算连击），设置 hasEatenFirstFood = true
    // 第二次吃食物：combo=1（1连击）
    // 第三次吃食物：combo=2（2连击）
    // 以此类推...

    if (!gameState.hasEatenFirstFood) {
        // 第一次吃食物，不算连击，只是标记为已吃过
        gameState.hasEatenFirstFood = true;
    } else {
        // 第二次及以后的吃食物，增加连击数
        gameState.combo++;
    }

    if (gameState.combo > gameState.maxCombo) {
        gameState.maxCombo = gameState.combo;
    }

    // 创建连击动画（只有连击数>=1时才显示）
    if (gameState.combo >= 1) {
        const head = snake.body[0];
        gameState.comboAnimations.push(
            new ComboAnimation(
                head.x * CONFIG.BLOCK_SIZE + CONFIG.BLOCK_SIZE / 2,
                head.y * CONFIG.BLOCK_SIZE - 20,
                gameState.combo
            )
        );
    }

    // 播放连击音效
    if (gameState.combo >= 3) {
        soundManager.play('combo');
    }

    gameState.comboTimer = setTimeout(() => {
        gameState.combo = 0;
        gameState.hasEatenFirstFood = false; // 连击重置时也重置标志
    }, 2000); // 2秒内不吃到食物，连击重置
}

// 获取连击加成
function getComboBonus() {
    if (gameState.combo >= 10) return 2;
    if (gameState.combo >= 5) return 1.5;
    if (gameState.combo >= 2) return 1.2;
    return 1; // combo=0 或 combo=1 都是1倍加成
}

// 生成道具
function generateItem() {
    if (gameState.items.length >= 2) return;
    
    const maxX = CONFIG.CANVAS_WIDTH / CONFIG.BLOCK_SIZE - 1;
    const maxY = CONFIG.CANVAS_HEIGHT / CONFIG.BLOCK_SIZE - 1;
    
    const itemTypes = Object.keys(CONFIG.ITEM_TYPES);
    const randomType = itemTypes[Math.floor(Math.random() * itemTypes.length)];
    
    let newItem;
    let valid = false;
    let attempts = 0;
    
    while (!valid && attempts < 100) {
        newItem = {
            x: Math.floor(Math.random() * maxX),
            y: Math.floor(Math.random() * maxY),
            type: randomType,
            lifetime: Date.now() + 10000
        };
        
        valid = true;
        
        onSnake = snake.body.some(segment => 
            segment.x === newItem.x && segment.y === newItem.y
        );
        onFood = foods.some(f => f.x === newItem.x && f.y === newItem.y);
        onItem = gameState.items.some(item => 
            item.x === newItem.x && item.y === newItem.y
        );
        onWall = gameState.walls.some(wall => 
            wall.x === newItem.x && wall.y === newItem.y
        );
        onPortal = gameState.portals.some(portal => 
            portal.x === newItem.x && portal.y === newItem.y
        );
        onAI = gameState.aiSnakes.some(ai => 
            ai.body.some(seg => seg.x === newItem.x && seg.y === newItem.y)
        );
        
        if (onSnake || onFood || onItem || onWall || onPortal || onAI) {            valid = false;
        }
        attempts++;
    }
    
    if (valid) {
        gameState.items.push(newItem);
    }
}

// 绘制游戏
function draw() {
    // 更新屏幕震动
    updateScreenShake();

    // 保存当前画布状态
    ctx.save();

    // 应用屏幕震动
    applyScreenShake(ctx);

    // 清空画布
    ctx.fillStyle = CONFIG.COLORS.background;
    ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

    // 绘制网格
    drawGrid();

    // 绘制墙壁
    drawWalls();

    // 绘制传送门
    drawPortals();

    

    // 绘制弹簧板
    drawSpringBoards();

    // 绘制冰面
    drawIceFloors();

    // 绘制易碎地板
    drawBrittleFloors();

    // 绘制道具
    drawItems();

    // 绘制食物
    drawFood();
    
    // 绘制蛇
    drawSnake();
    
    // 绘制粒子
    drawParticles();

    // 绘制食物动画
    drawFoodAnimations();

    // 绘制效果状态
    drawEffects();
    
    // 绘制Boss
    if (gameState.boss) {
        gameState.boss.draw(ctx);
    }
    
    // 绘制AI蛇
    gameState.aiSnakes.forEach(ai => ai.draw(ctx));
    
    // 绘制玩家血条（Boss模式且有Boss时）
    if (gameState.mode === 'boss' && gameState.boss) {
        drawPlayerHealthBar();
    }
    
    // 绘制连击
    drawCombo();
    
    // 恢复画布状态（确保屏幕震动不会累积偏移）
    ctx.restore();
}

// 绘制墙壁
function drawWalls() {
    gameState.walls.forEach(wall => {
        const x = wall.x * CONFIG.BLOCK_SIZE;
        const y = wall.y * CONFIG.BLOCK_SIZE;
        const size = CONFIG.BLOCK_SIZE - 2;
        
        // 绘制砖块纹理
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(x, y, size, size);
        
        ctx.fillStyle = '#654321';
        ctx.fillRect(x + 2, y + 2, size / 2 - 2, size / 2 - 2);
        ctx.fillRect(x + size / 2 + 1, y + size / 2 + 1, size / 2 - 3, size / 2 - 3);
        
        ctx.strokeStyle = '#5D4037';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, size, size);
    });
}

// 绘制传送门
function drawPortals() {
    const time = Date.now() / 1000;
    
    gameState.portals.forEach(portal => {
        const x = portal.x * CONFIG.BLOCK_SIZE;
        const y = portal.y * CONFIG.BLOCK_SIZE;
        const size = CONFIG.BLOCK_SIZE - 2;
        
        // 绘制旋转效果
        ctx.save();
        ctx.translate(x + size / 2, y + size / 2);
        ctx.rotate(time * 2);
        
        // 外圈
        ctx.strokeStyle = '#9370DB';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, size / 2 + 3, 0, Math.PI * 2);
        ctx.stroke();
        
        // 内圈
        ctx.fillStyle = 'rgba(147, 112, 219, 0.5)';
        ctx.beginPath();
        ctx.arc(0, 0, size / 2 - 2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
        
        // 标签
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(portal.type, x + size / 2, y + size / 2);
    });
}



// 绘制弹簧板
function drawSpringBoards() {
    gameState.springBoards.forEach(spring => {
        const x = spring.x * CONFIG.BLOCK_SIZE;
        const y = spring.y * CONFIG.BLOCK_SIZE;
        const size = CONFIG.BLOCK_SIZE;

        // 绘制弹簧板 - 绿色背景
        ctx.fillStyle = '#32CD32';
        ctx.fillRect(x, y, size, size);

        // 弹簧图标
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 3; i++) {
            const offset = i * 4;
            ctx.moveTo(x + size / 2, y + 4 + offset);
            ctx.lineTo(x + 4, y + 8 + offset);
            ctx.lineTo(x + size - 4, y + 8 + offset);
            ctx.lineTo(x + size / 2, y + 12 + offset);
        }
        ctx.stroke();
    });
}

// 绘制冰面
function drawIceFloors() {
    gameState.iceFloors.forEach(ice => {
        const x = ice.x * CONFIG.BLOCK_SIZE;
        const y = ice.y * CONFIG.BLOCK_SIZE;
        const size = CONFIG.BLOCK_SIZE;

        // 绘制冰面 - 淡蓝色半透明
        ctx.fillStyle = 'rgba(135, 206, 235, 0.6)';
        ctx.fillRect(x, y, size, size);

        // 冰面纹理
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + 4, y + size - 4);
        ctx.lineTo(x + size / 2, y + 4);
        ctx.lineTo(x + size - 4, y + size - 4);
        ctx.stroke();
    });
}

// 绘制易碎地板
function drawBrittleFloors() {
    gameState.brittleFloors.forEach(floor => {
        const x = floor.x * CONFIG.BLOCK_SIZE;
        const y = floor.y * CONFIG.BLOCK_SIZE;
        const size = CONFIG.BLOCK_SIZE;

        if (floor.broken) {
            // 已破碎的地板 - 灰色背景
            ctx.fillStyle = 'rgba(100, 100, 100, 0.8)';
            ctx.fillRect(x, y, size, size);

            // 绘制裂纹（X形状）
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + size, y + size);
            ctx.moveTo(x + size, y);
            ctx.lineTo(x, y + size);
            ctx.stroke();

            // 中间竖线
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x + size / 2, y);
            ctx.lineTo(x + size / 2, y + size);
            ctx.stroke();
        } else {
            // 未破碎的地板 - 淡灰色背景
            ctx.fillStyle = 'rgba(169, 169, 169, 0.5)';
            ctx.fillRect(x, y, size, size);

            // 边框
            ctx.strokeStyle = '#696969';
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, size, size);
        }
    });
}

// 绘制连击
function drawCombo() {
    // 绘制连击动画
    gameState.comboAnimations.forEach(anim => anim.draw(ctx));

    // 从连击数>=1时开始显示
    if (gameState.combo >= 1) {
        const comboText = `COMBO x${gameState.combo}`;
        const bonus = getComboBonus();
        const bonusText = bonus > 1 ? `(${bonus}x)` : '';

        ctx.fillStyle = 'rgba(255, 215, 0, 0.9)';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(`${comboText} ${bonusText}`, CONFIG.CANVAS_WIDTH - 20, 40);

        // 连击条
        const barWidth = 100;
        const barHeight = 8;
        const barX = CONFIG.CANVAS_WIDTH - barWidth - 20;
        const barY = 50;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(barX, barY, barWidth * (gameState.combo / 10), barHeight);
    }
}

// 绘制粒子
function drawParticles() {
    gameState.particles.forEach(particle => {
        particle.draw(ctx);
    });
    
    // 绘制碰撞特效
    gameState.collisionEffects.forEach(effect => {
        effect.draw(ctx);
    });
}

// 绘制玩家血条
function drawPlayerHealthBar() {
    const barWidth = 200;
    const barHeight = 20;
    const barX = 20;
    const barY = 20;

    // 血条背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(barX, barY, barWidth, barHeight);

    // 血条边框
    ctx.strokeStyle = '#FF4444';
    ctx.lineWidth = 2;
    ctx.strokeRect(barX, barY, barWidth, barHeight);

    // 血条填充
    const healthPercent = gameState.playerHealth / gameState.maxPlayerHealth;
    const healthWidth = barWidth * healthPercent;

    // 根据血量变化颜色
    if (healthPercent > 0.6) {
        ctx.fillStyle = '#00FF00'; // 绿色
    } else if (healthPercent > 0.3) {
        ctx.fillStyle = '#FFFF00'; // 黄色
    } else {
        ctx.fillStyle = '#FF0000'; // 红色
    }

    ctx.fillRect(barX + 2, barY + 2, healthWidth - 4, barHeight - 4);

    // 血量文本
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
        `HP: ${gameState.playerHealth}/${gameState.maxPlayerHealth}`,
        barX + barWidth / 2,
        barY + barHeight / 2
    );
}

// 绘制食物动画
function drawFoodAnimations() {
    foodAnimations.forEach(anim => {
        anim.draw(ctx);
    });
}

// 绘制激活的效果
function drawEffects() {
    const now = Date.now();
    const effects = [];
    
    for (const [key, effect] of Object.entries(gameState.activeEffects)) {
        if (effect.endTime > now) {
            const remaining = Math.ceil((effect.endTime - now) / 1000);
            effects.push(`${key}: ${remaining}s`);
        }
    }
    
    if (effects.length > 0) {
        ctx.fillStyle = '#fff';
        ctx.font = '14px Arial';
        ctx.textAlign = 'left';
        effects.forEach((effect, index) => {
            ctx.fillText(effect, 10, CONFIG.CANVAS_HEIGHT - 20 - index * 20);
        });
    }
}

// 绘制网格
function drawGrid() {
    // 绘制背景星星
    gameState.backgroundStars.forEach(star => star.draw(ctx));
    
    // 绘制网格
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    
    // 网格线从1开始，与游戏元素的1像素边距对齐
    const offset = 1;
    const gridSize = CONFIG.BLOCK_SIZE;
    
    for (let x = offset; x <= CONFIG.CANVAS_WIDTH; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, CONFIG.CANVAS_HEIGHT);
        ctx.stroke();
    }
    
    for (let y = offset; y <= CONFIG.CANVAS_HEIGHT; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CONFIG.CANVAS_WIDTH, y);
        ctx.stroke();
    }
}

// 绘制食物
function drawFood() {
    foods.forEach(food => {
        const foodInfo = CONFIG.FOOD_TYPES[food.type];
        const x = food.x * CONFIG.BLOCK_SIZE;
        const y = food.y * CONFIG.BLOCK_SIZE;
        const size = CONFIG.BLOCK_SIZE - 2;
        
        ctx.fillStyle = foodInfo.color;
        ctx.beginPath();
        ctx.arc(x + CONFIG.BLOCK_SIZE / 2, y + CONFIG.BLOCK_SIZE / 2, size / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // 特殊食物的额外效果
        if (food.type === 'golden') {
            // 金苹果发光效果
            ctx.shadowColor = foodInfo.color;
            ctx.shadowBlur = 15;
            ctx.fill();
            ctx.shadowBlur = 0;
            
            // 外圈光晕
            ctx.strokeStyle = 'rgba(255, 215, 0, 0.5)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(x + CONFIG.BLOCK_SIZE / 2, y + CONFIG.BLOCK_SIZE / 2, size / 2 + 3, 0, Math.PI * 2);
            ctx.stroke();
        } else if (food.type === 'poison') {
            // 毒苹果骷髅标记
            ctx.fillStyle = '#000';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('☠', x + CONFIG.BLOCK_SIZE / 2, y + CONFIG.BLOCK_SIZE / 2);
        }
        
        // 食物即将消失的警告效果
        const timeLeft = food.lifetime - Date.now();
        if (timeLeft < 3000) {
            ctx.strokeStyle = `rgba(255, 0, 0, ${1 - timeLeft / 3000})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(x + CONFIG.BLOCK_SIZE / 2, y + CONFIG.BLOCK_SIZE / 2, size / 2 + 5, 0, Math.PI * 2);
            ctx.stroke();
        }
    });
}

// 绘制道具
function drawItems() {
    gameState.items.forEach(item => {
        const itemInfo = CONFIG.ITEM_TYPES[item.type];
        const x = item.x * CONFIG.BLOCK_SIZE;
        const y = item.y * CONFIG.BLOCK_SIZE;
        const size = CONFIG.BLOCK_SIZE - 2;
        
        // 绘制菱形道具
        ctx.fillStyle = itemInfo.color;
        ctx.beginPath();
        ctx.moveTo(x + CONFIG.BLOCK_SIZE / 2, y);
        ctx.lineTo(x + CONFIG.BLOCK_SIZE, y + CONFIG.BLOCK_SIZE / 2);
        ctx.lineTo(x + CONFIG.BLOCK_SIZE / 2, y + CONFIG.BLOCK_SIZE);
        ctx.lineTo(x, y + CONFIG.BLOCK_SIZE / 2);
        ctx.closePath();
        ctx.fill();
        
        // 边框
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // 发光效果
        ctx.shadowColor = itemInfo.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
    });
}

// 绘制蛇
function drawSnake() {
    const time = Date.now() / 1000;
    
    snake.body.forEach((segment, index) => {
        const x = segment.x * CONFIG.BLOCK_SIZE;
        const y = segment.y * CONFIG.BLOCK_SIZE;
        const size = CONFIG.BLOCK_SIZE - 2;
        
        // 头部使用不同颜色
        if (index === 0) {
            ctx.fillStyle = CONFIG.COLORS.snakeHead;
        } else {
            ctx.fillStyle = CONFIG.COLORS.snake;
        }
        
        // 绘制圆角矩形
        ctx.beginPath();
        ctx.roundRect(x + 1, y + 1, size, size, 4);
        ctx.fill();
        
        // 头部绘制眼睛（带眨眼动画）
        if (index === 0) {
            // 眨眼动画 - 每 3-5 秒眨一次眼
            const blinkPhase = Math.sin(time * 2);
            const eyeScale = blinkPhase > 0.8 ? 0.1 : 1.0; // 眨眼时眼睛变小
            
            // 根据方向调整眼睛位置
            let eyeX1, eyeY1, eyeX2, eyeY2;
            const eyeSize = 3 * eyeScale;
            const eyeOffset = 4;
            
            switch (snake.direction) {
                case 'up':
                    eyeX1 = x + eyeOffset;
                    eyeY1 = y + eyeOffset;
                    eyeX2 = x + size - eyeOffset;
                    eyeY2 = y + eyeOffset;
                    break;
                case 'down':
                    eyeX1 = x + eyeOffset;
                    eyeY1 = y + size - eyeOffset;
                    eyeX2 = x + size - eyeOffset;
                    eyeY2 = y + size - eyeOffset;
                    break;
                case 'left':
                    eyeX1 = x + eyeOffset;
                    eyeY1 = y + eyeOffset;
                    eyeX2 = x + eyeOffset;
                    eyeY2 = y + size - eyeOffset;
                    break;
                case 'right':
                    eyeX1 = x + size - eyeOffset;
                    eyeY1 = y + eyeOffset;
                    eyeX2 = x + size - eyeOffset;
                    eyeY2 = y + size - eyeOffset;
                    break;
            }
            
            // 绘制眼睛
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(eyeX1, eyeY1, eyeSize, 0, Math.PI * 2);
            ctx.arc(eyeX2, eyeY2, eyeSize, 0, Math.PI * 2);
            ctx.fill();
            
            // 绘制眼睛高光
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(eyeX1 - 1, eyeY1 - 1, eyeSize * 0.4, 0, Math.PI * 2);
            ctx.arc(eyeX2 - 1, eyeY2 - 1, eyeSize * 0.4, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // 根据皮肤类型添加纹理
        if (gameState.skin === 'striped' && index > 0 && index % 3 === 0) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.fillRect(x + 1, y + size / 3, size, 2);
            ctx.fillRect(x + 1, y + 2 * size / 3, size, 2);
        } else if (gameState.skin === 'gradient' && index > 0) {
            const gradient = ctx.createLinearGradient(x, y, x + size, y + size);
            gradient.addColorStop(0, CONFIG.COLORS.snake);
            gradient.addColorStop(1, '#50C878');
            ctx.fillStyle = gradient;
            ctx.fill();
        } else if (gameState.skin === 'neon' && index > 0) {
            // 霓虹皮肤 - 发光效果
            ctx.shadowColor = '#00FF00';
            ctx.shadowBlur = 10;
            ctx.strokeStyle = '#00FF00';
            ctx.lineWidth = 2;
            ctx.strokeRect(x + 1, y + 1, size, size);
            ctx.shadowBlur = 0;
        } else if (gameState.skin === 'rainbow' && index > 0) {
            // 彩虹皮肤 - 根据位置变化颜色
            const hue = (index * 30) % 360;
            ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
            ctx.fillRect(x + 1, y + 1, size, size);
        } else if (gameState.skin === 'galaxy' && index > 0) {
            // 星空皮肤 - 星点效果
            ctx.fillStyle = '#1a1a2e';
            ctx.fillRect(x + 1, y + 1, size, size);
            ctx.fillStyle = '#fff';
            if (index % 2 === 0) {
                ctx.fillRect(x + size / 2, y + size / 2, 2, 2);
            }
        }
    });
}

// 处理键盘输入
function handleKeyDown(event) {
    const key = event.key;
    
    // 暂停/继续
    if (key === ' ' || key === 'p' || key === 'P') {
        togglePause();
        return;
    }
    
    // 方向控制
    switch (key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (snake.direction !== 'down') {
                snake.nextDirection = 'up';
            }
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            if (snake.direction !== 'up') {
                snake.nextDirection = 'down';
            }
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (snake.direction !== 'right') {
                snake.nextDirection = 'left';
            }
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (snake.direction !== 'left') {
                snake.nextDirection = 'right';
            }
            break;
    }
}

// 切换暂停
function togglePause() {
    gameState.paused = !gameState.paused;
}

// 游戏结束
function gameOver() {
    gameState.gameOver = true;
    stopGameLoop();
    
    // 保存最高分
    saveHighScore(gameState.score);
    
    // 提交分数到服务器
    if (gameState.online) {
        submitScore();
    }
    
    // 显示游戏结束弹窗
    document.getElementById('finalScore').textContent = gameState.score;
    document.getElementById('gameOverModal').classList.remove('hidden');
}

// 提交分数到服务器
async function submitScore() {
    try {
        const scoreData = {
            username: gameState.username,
            score: gameState.score,
            game_mode: gameState.mode,
            difficulty: gameState.difficulty,
            timestamp: new Date().toISOString()
        };
        
        await fetch(`${API_BASE}/leaderboard`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(scoreData)
        });
    } catch (error) {
        console.error('提交分数失败:', error);
    }
}

// 重新开始游戏
function restartGame() {
    document.getElementById('gameOverModal').classList.add('hidden');
    initGame();
}

// 返回主菜单
function backToMenu() {
    stopGame();
    document.getElementById('gameOverModal').classList.add('hidden');
    showPage('loginPage');
}

// 停止游戏
function stopGame() {
    stopGameLoop();
    gameState.gameOver = true;
}

// 更新显示
function updateDisplay() {
    // 缓存 DOM 元素
    if (!domElements.modeDisplay) {
        domElements.modeDisplay = document.getElementById('modeDisplay');
        domElements.difficultyDisplay = document.getElementById('difficultyDisplay');
        domElements.scoreDisplay = document.getElementById('scoreDisplay');
        domElements.highScoreDisplay = document.getElementById('highScoreDisplay');
        domElements.statsDisplay = document.getElementById('statsDisplay');
    }

    const modeNames = {
        'classic': '经典模式',
        'speed': '竞速模式',
        'survival': '生存模式',
        'boss': 'Boss模式'
    };

    domElements.modeDisplay.textContent = `模式: ${modeNames[gameState.mode]}`;
    domElements.difficultyDisplay.textContent = `难度: ${gameState.difficulty}`;
    domElements.scoreDisplay.textContent = gameState.score;
    domElements.highScoreDisplay.textContent = gameState.highScore;

    // 更新统计数据
    if (gameState.mode === 'speed') {
        // 竞速模式显示剩余时间
        domElements.statsDisplay.textContent =
            `击杀: ${gameState.totalKills} | 道具: ${gameState.totalItemsUsed} | 剩余时间: ${gameState.raceTime}s`;
    } else {
        // 其他模式显示已玩时间
        domElements.statsDisplay.textContent =
            `击杀: ${gameState.totalKills} | 道具: ${gameState.totalItemsUsed} | 时间: ${gameState.playTime}s`;
    }
}

// 确保类在全局作用域中可用（effects.js 需要）
window.Particle = Particle;
window.FoodAnimation = FoodAnimation;
window.BossSnake = BossSnake;
window.AISnake = AISnake;