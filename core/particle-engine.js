class ParticleEngine {
    constructor(canvas, options = {}) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.viewWidth = window.innerWidth;
        this.viewHeight = window.innerHeight;
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.particles = [];
        this.maxParticles = options.maxParticles || 1600;
    }

    resize(width, height, dpr) {
        this.viewWidth = width;
        this.viewHeight = height;
        this.dpr = dpr;
    }

    initPool(count, colors) {
        const total = Math.min(count, this.maxParticles);
        this.particles = [];
        for (let i = 0; i < total; i++) {
            this.particles.push({
                x: Math.random() * this.viewWidth,
                y: Math.random() * this.viewHeight,
                tx: Math.random() * this.viewWidth,
                ty: Math.random() * this.viewHeight,
                vx: 0,
                vy: 0,
                size: 1.2 + Math.random() * 1.4,
                alpha: 0,
                targetAlpha: 0.75 + Math.random() * 0.25,
                color: colors[i % colors.length],
                phase: Math.random() * Math.PI * 2,
                active: false,
                mode: 'idle'
            });
        }
    }

    assignTargets(points, colors) {
        if (!points.length) return;
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            const pt = points[i % points.length];
            p.tx = pt.x;
            p.ty = pt.y;
            p.color = colors[i % colors.length];
            p.active = true;
            p.mode = 'assemble';
            p.targetAlpha = 0.8 + Math.random() * 0.2;
            if (p.alpha <= 0.02) {
                const angle = Math.random() * Math.PI * 2;
                const dist = 60 + Math.random() * 220;
                p.x = pt.x + Math.cos(angle) * dist;
                p.y = pt.y + Math.sin(angle) * dist;
            }
        }
    }

    scatterAll() {
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            if (!p.active) continue;
            p.mode = 'scatter';
            const angle = Math.random() * Math.PI * 2;
            const force = 1.4 + Math.random() * 3.2;
            p.vx = Math.cos(angle) * force;
            p.vy = Math.sin(angle) * force;
        }
    }

    clearAll() {
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            p.active = false;
            p.alpha = 0;
            p.mode = 'idle';
        }
    }

    update() {
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            if (!p.active && p.alpha <= 0.01) continue;

            p.phase += 0.06;

            if (p.mode === 'assemble') {
                const dx = p.tx - p.x;
                const dy = p.ty - p.y;
                p.vx = (p.vx + dx * 0.045) * 0.82;
                p.vy = (p.vy + dy * 0.045) * 0.82;
                p.x += p.vx + Math.cos(p.phase) * 0.16;
                p.y += p.vy + Math.sin(p.phase) * 0.16;
                p.alpha += (p.targetAlpha - p.alpha) * 0.08;
            } else if (p.mode === 'scatter') {
                p.x += p.vx;
                p.y += p.vy;
                p.vx *= 0.96;
                p.vy *= 0.96;
                p.alpha -= 0.028;
                if (p.alpha <= 0) {
                    p.alpha = 0;
                    p.active = false;
                    p.mode = 'idle';
                }
            }
        }
    }

    render() {
        this.ctx.save();
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            if (p.alpha <= 0.01) continue;
            this.ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
            this.ctx.fillStyle = p.color;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
        }
        this.ctx.restore();
    }
}