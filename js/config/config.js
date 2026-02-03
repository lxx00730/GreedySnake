// 游戏配置
export const CONFIG = {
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
        penetrate: { name: '穿透', color: '#FF1493', duration: 8000 },
        slowAI: { name: '减速', color: '#4169E1', duration: 10000 },
        bomb: { name: '炸弹', color: '#DC143C', duration: 0 },
        timeBonus: { name: '时间奖励', color: '#98FB98', duration: 0 },
        heal: { name: '治疗', color: '#FF69B4', duration: 0 }
    },
    ACHIEVEMENTS: {
        first_10: { name: '初次尝鲜', desc: '首次吃掉10个食物', condition: 10, type: 'score' },
        first_50: { name: '小有成就', desc: '首次吃掉50个食物', condition: 50, type: 'score' },
        first_100: { name: '贪吃蛇大师', desc: '首次吃掉100个食物', condition: 100, type: 'score' },
        first_200: { name: '传说级', desc: '首次吃掉200个食物', condition: 200, type: 'score' },
        first_kill: { name: '初露锋芒', desc: '首次击杀AI蛇', condition: 1, type: 'kill' },
        killer_10: { name: '猎手', desc: '击杀10条AI蛇', condition: 10, type: 'kill' },
        killer_50: { name: '屠夫', desc: '击杀50条AI蛇', condition: 50, type: 'kill' },
        boss_hunter: { name: 'Boss猎人', desc: '首次击败Boss', condition: 1, type: 'boss' },
        boss_master: { name: 'Boss克星', desc: '击败5个Boss', condition: 5, type: 'boss' },
        combo_5: { name: '连击新手', desc: '达到5连击', condition: 5, type: 'combo' },
        combo_10: { name: '连击高手', desc: '达到10连击', condition: 10, type: 'combo' },
        item_user: { name: '道具新手', desc: '首次使用道具', condition: 1, type: 'item' },
        item_master: { name: '道具大师', desc: '使用20个道具', condition: 20, type: 'item' },
        survivor_60: { name: '生存一分钟', desc: '存活60秒', condition: 60, type: 'survive' },
        survivor_180: { name: '生存三分钟', desc: '存活180秒', condition: 180, type: 'survive' }
    },
    SKIN_TYPES: {
        classic: { name: '经典', style: 'solid' },
        striped: { name: '条纹', style: 'striped' },
        gradient: { name: '渐变', style: 'gradient' },
        neon: { name: '霓虹', style: 'neon' },
        rainbow: { name: '彩虹', style: 'rainbow' },
        starry: { name: '星空', style: 'starry' }
    },
    AI_TYPES: {
        normal: { name: '平衡型', speed: 1.0, behavior: 'balanced' },
        speed: { name: '速度型', speed: 1.5, behavior: 'aggressive' },
        defense: { name: '防御型', speed: 0.8, behavior: 'cautious' },
        attack: { name: '攻击型', speed: 1.2, behavior: 'hunting' }
    },
    MAX_AI_SNAKES: {
        '简单': 2,
        '中等': 3,
        '困难': 3
    },
    BOSS_SPAWN_INTERVAL: 20, // 每20分出现Boss
    MAX_PARTICLES: 100, // 最大粒子数量
    COMBO_TIMEOUT: 3000, // 连击超时时间（毫秒）
    LEADERBOARD_LIMIT: 100 // 排行榜最大记录数
};

export default CONFIG;