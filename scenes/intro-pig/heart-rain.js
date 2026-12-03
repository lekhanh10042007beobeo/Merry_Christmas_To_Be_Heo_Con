class HeartRainLayer {
    constructor(options = {}) {
        this.count = options.count ?? 68;
        this.minSize = options.minSize ?? 12;
        this.maxSize = options.maxSize ?? 22;
        this.minSpeedY = options.minSpeedY ?? 0.35;
        this.maxSpeedY = options.maxSpeedY ?? 0.95;
        this.colors = options.colors ?? ['#ffb6c1', '#ff85a2', '#ffd6e0', '#ffffff'];

        this.viewWidth = window.innerWidth;
        this.viewHeight = window.innerHeight;
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.sprites = [];
        this.drops = [];

        this.buildSprites();
        this.initDrops();
    }

    buildSprites() {
        this.sprites = this.colors.map((color) => {
            const size = 48;
            const off = document.createElement('canvas');
            off.width = size;
            off.height = size;
            const octx = off.getContext('2d');

            const cx = size / 2;
            const cy = size / 2 + 2;
            const scale = size * 0.026;
            const steps = 64;

            for (let i = 0; i < steps; i++) {
                const t = (i / steps) * Math.PI * 2;
                const hx = 16 * Math.pow(Math.sin(t), 3);
                const hy = -(
                    13 * Math.cos(t) -
                    5 * Math.cos(2 * t) -
                    2 * Math.cos(3 * t) -
                    Math.cos(4 * t)
                );
                octx.fillStyle = color;
                octx.beginPath();
                octx.arc(cx + hx * scale, cy + hy * scale, 1.35, 0, Math.PI * 2);
                octx.fill();
            }

            const innerSteps = 22;
            for (let j = 0; j < innerSteps; j++) {
                const t = (j / innerSteps) * Math.PI * 2;
                const r = 0.52;
                const hx = 16 * Math.pow(Math.sin(t), 3) * r;
                const hy = -(
                    13 * Math.cos(t) -
                    5 * Math.cos(2 * t) -
                    2 * Math.cos(3 * t) -
                    Math.cos(4 * t)
                ) * r;
                octx.fillStyle = color;
                octx.beginPath();
                octx.arc(cx + hx * scale, cy + hy * scale, 1.05, 0, Math.PI * 2);
                octx.fill();
            }

            return off;
        });
    }

    createDrop(randomY = true) {
        const size = this.minSize + Math.random() * (this.maxSize - this.minSize);
        return {
            x: Math.random() * this.viewWidth,
            y: randomY ? Math.random() * this.viewHeight : -size - Math.random() * 80,
            size,
            speedY: this.minSpeedY + Math.random() * (this.maxSpeedY - this.minSpeedY),
            swayAmp: 6 + Math.random() * 14,
            swaySpeed: 0.01 + Math.random() * 0.018,
            phase: Math.random() * Math.PI * 2,
            rotation: (Math.random() - 0.5) * 0.45,
            rotSpeed: (Math.random() - 0.5) * 0.008,
            alpha: 0.35 + Math.random() * 0.5,
            spriteIndex: Math.floor(Math.random() * this.sprites.length)
        };
    }

    initDrops() {
        this.drops = [];
        for (let i = 0; i < this.count; i++) {
            this.drops.push(this.createDrop(true));
        }
    }

    resize(width, height, dpr) {
        this.viewWidth = width;
        this.viewHeight = height;
        this.dpr = dpr;
    }

    update() {
        for (let i = 0; i < this.drops.length; i++) {
            const d = this.drops[i];
            d.y += d.speedY;
            d.phase += d.swaySpeed;
            d.rotation += d.rotSpeed;

            if (d.y > this.viewHeight + d.size + 16) {
                this.drops[i] = this.createDrop(false);
            }
        }
    }

    render(ctx) {
        ctx.save();
        for (let i = 0; i < this.drops.length; i++) {
            const d = this.drops[i];
            const drawX = d.x + Math.sin(d.phase) * d.swayAmp;
            const sprite = this.sprites[d.spriteIndex];
            if (!sprite) continue;

            ctx.save();
            ctx.globalAlpha = d.alpha;
            ctx.translate(drawX, d.y);
            ctx.rotate(d.rotation);
            ctx.drawImage(sprite, -d.size / 2, -d.size / 2, d.size, d.size);
            ctx.restore();
        }
        ctx.restore();
    }
}