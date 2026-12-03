class SnowRainLayer {
    constructor(options = {}) {
        this.count = options.count ?? 95;
        this.minRadius = options.minRadius ?? 1.5;
        this.maxRadius = options.maxRadius ?? 4.2;
        this.minSpeedY = options.minSpeedY ?? 0.6;
        this.maxSpeedY = options.maxSpeedY ?? 1.8;
        this.windAmp = options.windAmp ?? 0.65;
        this.color = options.color ?? 'rgba(255, 255, 255, 0.88)';
        this.alpha = 1;

        this.viewWidth = window.innerWidth;
        this.viewHeight = window.innerHeight;
        this.flakes = [];
        this.tick = 0;
        this.initFlakes();
    }

    initFlakes() {
        this.flakes = [];
        for (let i = 0; i < this.count; i++) {
            this.flakes.push(this.createFlake(true));
        }
    }

    createFlake(randomY = false) {
        const radius = this.minRadius + Math.random() * (this.maxRadius - this.minRadius);
        const speedRatio = (radius - this.minRadius) / Math.max(0.1, this.maxRadius - this.minRadius);
        const speedY = this.minSpeedY + speedRatio * (this.maxSpeedY - this.minSpeedY) + Math.random() * 0.25;
        return {
            x: Math.random() * Math.max(1, this.viewWidth),
            y: randomY ? Math.random() * Math.max(1, this.viewHeight) : -radius * 2 - Math.random() * 60,
            radius,
            speedY,
            phase: Math.random() * Math.PI * 2,
            opacity: 0.45 + speedRatio * 0.5
        };
    }

    resize(width, height) {
        this.viewWidth = width;
        this.viewHeight = height;
        this.flakes.forEach((flake) => {
            if (flake.x > this.viewWidth) {
                flake.x = Math.random() * this.viewWidth;
            }
            if (flake.y > this.viewHeight + 20) {
                flake.y = Math.random() * this.viewHeight;
            }
        });
    }

    setAlpha(alpha) {
        this.alpha = Math.max(0, Math.min(1, alpha));
    }

    update() {
        if (this.alpha <= 0.005) return;
        this.tick += 0.02;
        for (let i = 0; i < this.flakes.length; i++) {
            const f = this.flakes[i];
            f.y += f.speedY;
            f.x += Math.sin(this.tick + f.phase) * this.windAmp;

            if (f.x < -12) f.x = this.viewWidth + 12;
            if (f.x > this.viewWidth + 12) f.x = -12;

            if (f.y > this.viewHeight + f.radius * 2) {
                this.flakes[i] = this.createFlake(false);
            }
        }
    }

    render(ctx) {
        if (this.alpha <= 0.005) return;
        ctx.save();
        for (let i = 0; i < this.flakes.length; i++) {
            const f = this.flakes[i];
            ctx.globalAlpha = f.opacity * this.alpha;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}