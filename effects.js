// 视觉效果增强 - 新增粒子类型

// 爆炸粒子（用于 AI 蛇死亡）
class ExplosionParticle extends Particle {
    constructor(x, y, color) {
        super(x, y, color);
        this.size = Math.random() * 8 + 4;
        this.speedX = (Math.random() - 0.5) * 12;
        this.speedY = (Math.random() - 0.5) * 12;
        this.decay = Math.random() * 0.03 + 0.02;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.3;
    }

    update() {
        super.update();
        this.rotation += this.rotationSpeed;
    }

    draw(ctx) {
        if (this.life <= 0) return;
        
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        ctx.restore();
        ctx.globalAlpha = 1.0;
    }
}

// 星星粒子（用于背景）
class StarParticle {
    constructor(canvasWidth, canvasHeight) {
        this.x = Math.random() * canvasWidth;
        this.y = Math.random() * canvasHeight;
        this.size = Math.random() * 2 + 1;
        this.baseAlpha = Math.random() * 0.5 + 0.3;
        this.twinkleSpeed = Math.random() * 0.05 + 0.02;
        this.twinkleOffset = Math.random() * Math.PI * 2;
    }

    update() {
        this.twinkleOffset += this.twinkleSpeed;
    }

    draw(ctx) {
        const alpha = this.baseAlpha + Math.sin(this.twinkleOffset) * 0.2;
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

// 连击数字动画
class ComboAnimation {
    constructor(x, y, combo) {
        this.x = x;
        this.y = y;
        this.combo = combo;
        this.life = 1.0;
        this.decay = 0.03;
        this.scale = 1.0;
        this.scaleSpeed = 0.1;
    }

    update() {
        this.life -= this.decay;
        this.scale += this.scaleSpeed;
        this.y -= 2;
    }

    draw(ctx) {
        if (this.life <= 0) return;
        
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.translate(this.x, this.y);
        ctx.scale(this.scale, this.scale);
        
        // 连击数字
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`x${this.combo}`, 0, 0);
        
        // 连击文字
        ctx.font = '14px Arial';
        ctx.fillStyle = '#FFF';
        ctx.fillText('连击!', 0, 20);
        
        ctx.restore();
        ctx.globalAlpha = 1.0;
    }

    isAlive() {
        return this.life > 0;
    }
}

// 缩放动画粒子
class ScaleAnimation {
    constructor(x, y, color, maxScale = 1.5) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.scale = 1.0;
        this.maxScale = maxScale;
        this.life = 1.0;
        this.decay = 0.08;
        this.growing = true;
    }

    update() {
        if (this.growing) {
            this.scale += 0.15;
            if (this.scale >= this.maxScale) {
                this.growing = false;
            }
        } else {
            this.life -= this.decay;
        }
    }

    draw(ctx, drawFunction) {
        if (this.life <= 0) return;
        
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.translate(this.x, this.y);
        ctx.scale(this.scale, this.scale);
        ctx.translate(-this.x, -this.y);
        drawFunction();
        ctx.restore();
        ctx.globalAlpha = 1.0;
    }

    isAlive() {
        return this.life > 0;
    }
}

// 碰撞特效（用于撞击墙壁、移动墙壁）
class CollisionEffect {
    constructor(x, y, color = '#FF8C00') {
        this.x = x;
        this.y = y;
        this.color = color;
        this.particles = [];
        this.life = 1.0;
        
        // 创建冲击波粒子
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 / 8) * i;
            this.particles.push({
                x: 0,
                y: 0,
                speedX: Math.cos(angle) * 3,
                speedY: Math.sin(angle) * 3,
                size: 4,
                life: 1.0
            });
        }
        
        // 创建火花粒子
        for (let i = 0; i < 12; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 4 + 2;
            this.particles.push({
                x: 0,
                y: 0,
                speedX: Math.cos(angle) * speed,
                speedY: Math.sin(angle) * speed,
                size: Math.random() * 3 + 1,
                life: 1.0,
                decay: Math.random() * 0.05 + 0.03
            });
        }
    }

    update() {
        this.life -= 0.05;
        
        this.particles.forEach(p => {
            p.x += p.speedX;
            p.y += p.speedY;
            p.speedX *= 0.9;
            p.speedY *= 0.9;
            if (p.decay) {
                p.life -= p.decay;
            } else {
                p.life -= 0.08;
            }
            p.size *= 0.95;
        });
    }

    draw(ctx) {
        if (this.life <= 0) return;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // 绘制所有粒子
        this.particles.forEach(p => {
            if (p.life > 0) {
                ctx.globalAlpha = p.life * this.life;
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }
        });
        
        // 绘制冲击波圆环
        ctx.globalAlpha = this.life * 0.5;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 20 * (1 - this.life), 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.restore();
        ctx.globalAlpha = 1.0;
    }

    isAlive() {
        return this.life > 0;
    }
}