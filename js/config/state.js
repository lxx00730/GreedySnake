// 游戏状态管理
export const DEFAULT_STATE = {
    // 玩家信息
    username: '',
    online: false,
    
    // 游戏设置
    mode: 'classic',
    difficulty: '简单',
    skin: 'classic',
    
    // 游戏状态
    score: 0,
    highScore: 0,
    paused: false,
    gameOver: false,
    gameStarted: false,
    
    // 食物和道具
    food: null,
    foodType: 'normal',
    items: [],
    
    // 粒子效果
    particles: [],
    
    // 环境元素
    walls: [],
    portals: [],
    brittleFloors: [],
    springBoards: [],
    iceFloors: [],
    lava: [],
    traps: [],
    
    // 游戏进度
    level: 1,
    combo: 0,
    comboTimer: null,
    hasEatenFirstFood: false,
    
    // Boss系统
    boss: null,
    
    // 时间管理
    gameStartTime: null,
    timeRemaining: 60, // 竞速模式剩余时间
    
    // AI蛇
    aiSnakes: [],
    
    // 玩家蛇
    snake: [],
    direction: 'right',
    nextDirection: 'right',
    
    // 玩家血量（Boss模式）
    playerHealth: 3,
    maxPlayerHealth: 3,
    
    // 道具效果
    activeEffects: {},
    
    // 成就
    achievements: {},
    
    // 统计
    itemsUsed: 0,
    aiKills: 0,
    maxCombo: 0,
    timeSurvived: 0,
    
    // 服务器状态
    serverUrl: 'http://localhost:8000'
};

class GameState {
    constructor() {
        this.state = { ...DEFAULT_STATE };
        this.listeners = [];
    }
    
    /**
     * 获取游戏状态
     */
    get() {
        return this.state;
    }
    
    /**
     * 更新游戏状态
     */
    set(updates) {
        this.state = { ...this.state, ...updates };
        this.notify();
    }
    
    /**
     * 重置游戏状态
     */
    reset() {
        const prevState = this.state;
        this.state = { 
            ...DEFAULT_STATE,
            username: prevState.username,
            online: prevState.online,
            highScore: prevState.highScore,
            serverUrl: prevState.serverUrl
        };
        this.notify();
    }
    
    /**
     * 订阅状态变化
     */
    subscribe(listener) {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }
    
    /**
     * 通知所有监听器
     */
    notify() {
        this.listeners.forEach(listener => listener(this.state));
    }
}

// 导出单例
export const gameState = new GameState();
export default gameState;