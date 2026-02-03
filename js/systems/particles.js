// 粒子系统 - 使用对象池优化性能

import { CONFIG } from '../config/config.js';

/**
 * 粒子类
 */
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = Math.random() * 5 + 2;
        this.speedX = (Math.random() - 0.5) * 4;
        this.speedY = (Math.random() - 0.5) * 4;
        this.life = 1.0;
        this.decay = Math.random() * 0.02 + 0.02;
        this.active = false;
    }
    
    reset(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = Math.random() * 5 + 2;
        this.speedX = (Math.random() - 0.5) * 4;
        this.speedY = (Math.random() - 0.5) * 4;
        this.life = 1.0;
        this.decay = Math.random() * 0.02 + 0.02;
        this.active = true;
    }
    
    update() {
        if (!this.active) return false;
        
        this.x += this.speedX;
        this.y += this.speedY;
        this.life -= this.decay;
        
        if (this.life <= 0) {
            this.active = false;
            return false;
        }
        return true;
    }
    
    draw(ctx) {
        if (!this.active) return;
        
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
    }
    
    isAlive() {
        return this.active && this.life > 0;
    }
}

/**
 * 粒子对象池 - 减少GC压力
 */
export class ParticlePool {
    constructor(maxSize = CONFIG.MAX_PARTICLES) {
        this.pool = [];
        this.active = [];
        this.maxSize = maxSize;
        
        // 预创建粒子对象
        for (let i = 0; i < maxSize; i++) {
            this.pool.push(new Particle(0, 0, '#000'));
        }
    }
    
    /**
     * 获取一个粒子
     */
    acquire(x, y, color) {
        let particle;
        
        if (this.pool.length > 0) {
            particle = this.pool.pop();
            particle.reset(x, y, color);
        } else {
            // 池为空时，复用最早激活的粒子
            particle = this.active.shift();
            particle.reset(x, y, color);
        }
        
        this.active.push(particle);
        return particle;
    }
    
    /**
     * 释放粒子回池中
     */
    release(particle) {
        const index = this.active.indexOf(particle);
        if (index !== -1) {
            this.active.splice(index, 1);
            particle.active = false;
            this.pool.push(particle);
        }
    }
    
    /**
     * 更新所有活跃粒子
     */
    update() {
        // 使用倒序遍历，方便删除
        for (let i = this.active.length - 1; i >= 0; i--) {
            const particle = this.active[i];
            if (!particle.update()) {
                this.release(particle);
            }
        }
    }
    
    /**
     * 绘制所有活跃粒子
     */
    draw(ctx) {
        for (const particle of this.active) {
            particle.draw(ctx);
        }
    }
    
    /**
     * 创建多个粒子
     */
    createExplosion(x, y, color, count = 10) {
        for (let i = 0; i < count; i++) {
            this.acquire(x, y, color);
        }
    }
    
    /**
     * 获取活跃粒子数量
     */
    getActiveCount() {
        return this.active.length;
    }
    
    /**
     * 清空所有粒子
     */
    clear() {
        for (const particle of this.active) {
            particle.active = false;
            this.pool.push(particle);
        }
        this.active = [];
    }
}

// 导出单例
export const particlePool = new ParticlePool();
export default particlePool;