// 游戏循环系统 - 优化性能

import { CONFIG } from '../config/config.js';
import { particlePool } from './particles.js';

/**
 * 游戏循环优化器
 * 使用更新频率控制来减少不必要的计算
 */
export class GameLoopOptimizer {
    constructor() {
        this.counters = {
            ai: 0,
            particles: 0,
            items: 0,
            effects: 0
        };
        
        this.thresholds = {
            ai: 3,           // AI每3帧更新一次
            particles: 1,    // 粒子每帧更新
            items: 30,       // 道具每30帧检查一次
            effects: 1       // 效果每帧更新
        };
    }
    
    /**
     * 更新计数器
     */
    update() {
        for (const key in this.counters) {
            this.counters[key]++;
        }
    }
    
    /**
     * 检查是否应该更新AI
     */
    shouldUpdateAI() {
        if (this.counters.ai >= this.thresholds.ai) {
            this.counters.ai = 0;
            return true;
        }
        return false;
    }
    
    /**
     * 检查是否应该更新粒子
     */
    shouldUpdateParticles() {
        if (this.counters.particles >= this.thresholds.particles) {
            this.counters.particles = 0;
            return true;
        }
        return false;
    }
    
    /**
     * 检查是否应该生成道具
     */
    shouldGenerateItems() {
        if (this.counters.items >= this.thresholds.items) {
            this.counters.items = 0;
            return true;
        }
        return false;
    }
    
    /**
     * 检查是否应该更新效果
     */
    shouldUpdateEffects() {
        if (this.counters.effects >= this.thresholds.effects) {
            this.counters.effects = 0;
            return true;
        }
        return false;
    }
    
    /**
     * 设置更新阈值
     */
    setThreshold(type, value) {
        if (this.thresholds[type] !== undefined) {
            this.thresholds[type] = value;
        }
    }
}

/**
 * 帧率控制器
 */
export class FrameRateController {
    constructor(targetFPS = 60) {
        this.targetFPS = targetFPS;
        this.frameTime = 1000 / targetFPS;
        this.lastTime = 0;
        this.delta = 0;
        this.fps = 0;
        this.frameCount = 0;
        this.fpsUpdateTime = 0;
    }
    
    /**
     * 开始新的一帧
     */
    begin(timestamp) {
        if (this.lastTime === 0) {
            this.lastTime = timestamp;
            return true;
        }
        
        this.delta = timestamp - this.lastTime;
        
        // 计算FPS
        this.frameCount++;
        if (timestamp - this.fpsUpdateTime >= 1000) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.fpsUpdateTime = timestamp;
        }
        
        // 控制帧率
        if (this.delta >= this.frameTime) {
            this.lastTime = timestamp - (this.delta % this.frameTime);
            return true;
        }
        
        return false;
    }
    
    /**
     * 获取当前FPS
     */
    getFPS() {
        return this.fps;
    }
    
    /**
     * 获取帧时间
     */
    getDelta() {
        return this.delta;
    }
    
    /**
     * 设置目标帧率
     */
    setTargetFPS(fps) {
        this.targetFPS = fps;
        this.frameTime = 1000 / fps;
    }
}

/**
 * 性能监视器
 */
export class PerformanceMonitor {
    constructor() {
        this.metrics = {
            frameTime: [],
            fps: 0,
            particleCount: 0,
            entityCount: 0,
            drawCalls: 0
        };
        
        this.maxSamples = 60;
    }
    
    /**
     * 记录帧时间
     */
    recordFrameTime(time) {
        this.metrics.frameTime.push(time);
        if (this.metrics.frameTime.length > this.maxSamples) {
            this.metrics.frameTime.shift();
        }
    }
    
    /**
     * 获取平均帧时间
     */
    getAverageFrameTime() {
        if (this.metrics.frameTime.length === 0) return 0;
        const sum = this.metrics.frameTime.reduce((a, b) => a + b, 0);
        return sum / this.metrics.frameTime.length;
    }
    
    /**
     * 更新FPS
     */
    updateFPS(fps) {
        this.metrics.fps = fps;
    }
    
    /**
     * 更新粒子数量
     */
    updateParticleCount(count) {
        this.metrics.particleCount = count;
    }
    
    /**
     * 更新实体数量
     */
    updateEntityCount(count) {
        this.metrics.entityCount = count;
    }
    
    /**
     * 更新绘制调用次数
     */
    updateDrawCalls(count) {
        this.metrics.drawCalls = count;
    }
    
    /**
     * 重置绘制调用计数
     */
    resetDrawCalls() {
        this.metrics.drawCalls = 0;
    }
    
    /**
     * 获取性能报告
     */
    getReport() {
        return {
            fps: this.metrics.fps,
            avgFrameTime: this.getAverageFrameTime(),
            particleCount: this.metrics.particleCount,
            entityCount: this.metrics.entityCount,
            drawCalls: this.metrics.drawCalls
        };
    }
    
    /**
     * 在控制台输出性能信息
     */
    log() {
        const report = this.getReport();
        console.log(`[性能] FPS: ${report.fps.toFixed(1)}, 帧时间: ${report.avgFrameTime.toFixed(2)}ms, 粒子: ${report.particleCount}, 实体: ${report.entityCount}, 绘制: ${report.drawCalls}`);
    }
}

// 导出单例
export const gameLoopOptimizer = new GameLoopOptimizer();
export const frameRateController = new FrameRateController();
export const performanceMonitor = new PerformanceMonitor();

export default {
    GameLoopOptimizer,
    FrameRateController,
    PerformanceMonitor,
    gameLoopOptimizer,
    frameRateController,
    performanceMonitor
};