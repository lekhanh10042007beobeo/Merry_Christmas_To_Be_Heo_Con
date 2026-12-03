



// class ChristmasTreeSceneLayer {
//     constructor(options = {}, onFormed = null) {
//         this.buildDurationMs = options.buildDurationMs ?? 2800;
//         this.heightRatio = options.heightRatio ?? 0.84;
//         this.maxWidthRatio = options.maxWidthRatio ?? 0.78;
//         this.centerXRatio = options.centerXRatio ?? 0.5;
//         this.baseYRatio = options.baseYRatio ?? 0.91;
//         this.foliageParticleCount = options.foliageParticleCount ?? 1650;
//         this.ornamentParticleCount = options.ornamentParticleCount ?? 280;
//         this.starParticleCount = options.starParticleCount ?? 110;
//         this.giftParticleCount = options.giftParticleCount ?? 160;
//         this.ornamentColors = options.ornamentColors ?? ['#ff3b5c', '#ff9f1c', '#ffe66d', '#4cc9f0', '#ff70a6', '#ffffff'];
//         this.onFormed = onFormed;

//         this.viewWidth = window.innerWidth;
//         this.viewHeight = window.innerHeight;
//         this.visible = false;
//         this.progress = 0;
//         this.formedNotified = false;
//         this.startTime = 0;
//         this.time = 0;
//         this.particles = [];
//         this.buildParticles();
//     }

//     resize(width, height) {
//         this.viewWidth = width;
//         this.viewHeight = height;
//     }

//     getBounds() {
//         const treeHeight = Math.min(this.viewHeight * this.heightRatio, this.viewWidth * 1.18);
//         const treeWidth = Math.min(treeHeight * 0.76, this.viewWidth * this.maxWidthRatio);
//         const cx = this.viewWidth * this.centerXRatio;
//         const baseY = this.viewHeight * this.baseYRatio;
//         const topY = baseY - treeHeight;
//         return { cx, baseY, topY, treeWidth, treeHeight };
//     }

//     sampleTreeFoliagePoint() {
//         const tiers = [
//             { y0: 0.68, y1: 0.96, w: 1.0 },
//             { y0: 0.48, y1: 0.75, w: 0.82 },
//             { y0: 0.28, y1: 0.54, w: 0.62 },
//             { y0: 0.10, y1: 0.34, w: 0.42 }
//         ];
//         const tier = tiers[Math.floor(Math.random() * tiers.length)];
//         const v = Math.pow(Math.random(), 0.78);
//         const yNorm = tier.y0 + v * (tier.y1 - tier.y0);
//         const spread = v * tier.w * 0.5;
//         const xNorm = (Math.random() * 2 - 1) * spread * (0.65 + 0.35 * Math.random());

//         const greenPalette = ['#156b39', '#1e8a4a', '#28a85b', '#38c470', '#6ee7a0'];
//         const color = greenPalette[Math.floor(Math.random() * greenPalette.length)];
//         return { xNorm, yNorm, color };
//     }

//     sampleTrunkPoint() {
//         return {
//             xNorm: (Math.random() - 0.5) * 0.16,
//             yNorm: 0.86 + Math.random() * 0.13,
//             color: Math.random() < 0.6 ? '#6b3e22' : '#8c532e'
//         };
//     }

//     sampleOrnamentClusterPoint() {
//         const tiers = [
//             { y0: 0.70, y1: 0.94, w: 0.94 },
//             { y0: 0.50, y1: 0.73, w: 0.76 },
//             { y0: 0.30, y1: 0.52, w: 0.56 },
//             { y0: 0.13, y1: 0.32, w: 0.36 }
//         ];
//         const clusterCount = 18;
//         const cIdx = Math.floor(Math.random() * clusterCount);
//         const tier = tiers[cIdx % tiers.length];
//         const v = 0.22 + ((cIdx * 0.37) % 0.72);
//         const yCenter = tier.y0 + v * (tier.y1 - tier.y0);
//         const angle = cIdx * 2.39996;
//         const xCenter = Math.cos(angle) * v * tier.w * 0.44;
//         const color = this.ornamentColors[cIdx % this.ornamentColors.length];

//         const r = Math.random() * 0.022;
//         const theta = Math.random() * Math.PI * 2;
//         return {
//             xNorm: xCenter + Math.cos(theta) * r,
//             yNorm: yCenter + Math.sin(theta) * r * 1.15,
//             color
//         };
//     }

//     sampleStarPoint() {
//         const spike = Math.floor(Math.random() * 5);
//         const baseAngle = -Math.PI / 2 + (spike * Math.PI * 2) / 5;
//         const t = Math.random();
//         const rNorm = t * 0.065;
//         const spreadAngle = (Math.random() - 0.5) * (0.45 * (1 - t * 0.75));
//         const a = baseAngle + spreadAngle;
//         return {
//             xNorm: Math.cos(a) * rNorm,
//             yNorm: -0.025 + Math.sin(a) * rNorm,
//             color: Math.random() < 0.35 ? '#ffffff' : '#ffe066'
//         };
//     }

//     sampleGiftPoint() {
//         const isLeft = Math.random() < 0.5;
//         const centerX = isLeft ? -0.24 : 0.24;
//         const u = Math.random() - 0.5;
//         const v = Math.random();
//         const boxW = 0.11;
//         const boxH = 0.095;
//         const onRibbon = Math.abs(u) < 0.08 || Math.abs(v - 0.5) < 0.1;
//         const baseCol = isLeft ? '#ff3b5c' : '#3a86ff';
//         const ribbonCol = isLeft ? '#ffd166' : '#ffffff';
//         return {
//             xNorm: centerX + u * boxW,
//             yNorm: 0.985 - v * boxH,
//             color: onRibbon ? ribbonCol : baseCol
//         };
//     }

//     buildParticles() {
//         this.particles = [];

//         for (let i = 0; i < this.foliageParticleCount; i++) {
//             const pt = i < this.foliageParticleCount * 0.08 ? this.sampleTrunkPoint() : this.sampleTreeFoliagePoint();
//             this.particles.push({
//                 kind: 'foliage',
//                 xNorm: pt.xNorm,
//                 yNorm: pt.yNorm,
//                 color: pt.color,
//                 size: 1.5 + Math.random() * 2.2,
//                 delay: 0.05 + Math.random() * 0.52,
//                 phase: Math.random() * Math.PI * 2,
//                 scatterX: (Math.random() - 0.5) * 1.4,
//                 scatterY: -0.2 - Math.random() * 1.1
//             });
//         }

//         for (let i = 0; i < this.ornamentParticleCount; i++) {
//             const pt = this.sampleOrnamentClusterPoint();
//             this.particles.push({
//                 kind: 'ornament',
//                 xNorm: pt.xNorm,
//                 yNorm: pt.yNorm,
//                 color: pt.color,
//                 size: 1.8 + Math.random() * 2.5,
//                 delay: 0.42 + Math.random() * 0.38,
//                 phase: Math.random() * Math.PI * 2,
//                 scatterX: (Math.random() - 0.5) * 1.5,
//                 scatterY: -0.3 - Math.random() * 1.1
//             });
//         }

//         for (let i = 0; i < this.starParticleCount; i++) {
//             const pt = this.sampleStarPoint();
//             this.particles.push({
//                 kind: 'star',
//                 xNorm: pt.xNorm,
//                 yNorm: pt.yNorm,
//                 color: pt.color,
//                 size: 1.6 + Math.random() * 2.2,
//                 delay: 0.68 + Math.random() * 0.25,
//                 phase: Math.random() * Math.PI * 2,
//                 scatterX: (Math.random() - 0.5) * 1.2,
//                 scatterY: -0.4 - Math.random() * 1.0
//             });
//         }

//         for (let i = 0; i < this.giftParticleCount; i++) {
//             const pt = this.sampleGiftPoint();
//             this.particles.push({
//                 kind: 'gift',
//                 xNorm: pt.xNorm,
//                 yNorm: pt.yNorm,
//                 color: pt.color,
//                 size: 1.7 + Math.random() * 2.0,
//                 delay: 0.55 + Math.random() * 0.32,
//                 phase: Math.random() * Math.PI * 2,
//                 scatterX: (Math.random() - 0.5) * 1.3,
//                 scatterY: -0.2 - Math.random() * 0.9
//             });
//         }
//     }

//     startForming(now = performance.now()) {
//         this.visible = true;
//         this.progress = 0;
//         this.formedNotified = false;
//         this.startTime = now;
//     }

//     reset() {
//         this.visible = false;
//         this.progress = 0;
//         this.formedNotified = false;
//     }

//     update(now = performance.now()) {
//         this.time = now * 0.004;
//         if (!this.visible) return;

//         if (this.progress < 1) {
//             const elapsed = now - this.startTime;
//             this.progress = Math.min(1, elapsed / this.buildDurationMs);
//             if (this.progress >= 1 && !this.formedNotified) {
//                 this.formedNotified = true;
//                 if (typeof this.onFormed === 'function') {
//                     this.onFormed();
//                 }
//             }
//         }
//     }

//     easeOutCubic(t) {
//         return 1 - Math.pow(1 - t, 3);
//     }

//     render(ctx) {
//         if (!this.visible) return;
//         const { cx, baseY, topY, treeWidth, treeHeight } = this.getBounds();

//         ctx.save();

//         for (let i = 0; i < this.particles.length; i++) {
//             const p = this.particles[i];
//             const localRaw = (this.progress - p.delay) / 0.24;
//             if (localRaw <= 0) continue;

//             const t = this.easeOutCubic(Math.min(1, localRaw));
//             const targetX = cx + p.xNorm * treeWidth;
//             const targetY = topY + p.yNorm * treeHeight;

//             const startX = targetX + p.scatterX * treeWidth;
//             const startY = targetY + p.scatterY * treeHeight;

//             const shimmer = p.kind === 'foliage'
//                 ? 0.75 + 0.25 * Math.sin(this.time * 1.1 + p.phase)
//                 : 0.55 + 0.45 * Math.sin(this.time * 2.2 + p.phase);

//             const drawX = startX + (targetX - startX) * t + (t >= 1 ? Math.sin(this.time * 0.9 + p.phase) * 0.9 : 0);
//             const drawY = startY + (targetY - startY) * t + (t >= 1 ? Math.cos(this.time * 0.8 + p.phase) * 0.9 : 0);

//             ctx.globalAlpha = Math.min(1, t * 1.2) * shimmer;
//             ctx.fillStyle = p.color;

//             if (p.kind === 'ornament' || p.kind === 'star') {
//                 ctx.shadowColor = p.color;
//                 ctx.shadowBlur = 7;
//             } else {
//                 ctx.shadowBlur = 0;
//             }

//             ctx.beginPath();
//             ctx.arc(drawX, drawY, p.size, 0, Math.PI * 2);
//             ctx.fill();
//         }

//         ctx.restore();
//     }
// }






class CameraController {
    constructor(fov = 760, rotationSpeed = 0.0042) {
        this.fov = fov;
        this.rotationSpeed = rotationSpeed;
        this.yaw = 0;
    }

    reset() {
        this.yaw = 0;
    }

    update() {
        this.yaw += this.rotationSpeed;
    }

    project(x3d, y3d, z3d, cx, cy, scaleUnit) {
        const cosY = Math.cos(this.yaw);
        const sinY = Math.sin(this.yaw);
        const rx = x3d * cosY + z3d * sinY;
        const rz = -x3d * sinY + z3d * cosY;

        const worldX = cx + rx * scaleUnit;
        const worldY = cy + y3d * scaleUnit;
        const depthZ = rz * scaleUnit;
        const perspective = this.fov / Math.max(180, this.fov + depthZ);

        return {
            sx: cx + (worldX - cx) * perspective,
            sy: cy + (worldY - cy) * perspective,
            scale: perspective,
            depth: rz
        };
    }
}

class TreeParticleSystem {
    constructor(count, foliageColors, accentColors) {
        this.count = count;
        this.foliageColors = foliageColors;
        this.accentColors = accentColors;
        this.particles = [];
        this.init();
    }

    init() {
        this.particles = [];
        const tiers = [
            { yStart: 0.68, yEnd: 0.96, rStart: 0.14, rEnd: 0.50 },
            { yStart: 0.47, yEnd: 0.74, rStart: 0.10, rEnd: 0.40 },
            { yStart: 0.27, yEnd: 0.53, rStart: 0.06, rEnd: 0.30 },
            { yStart: 0.09, yEnd: 0.33, rStart: 0.015, rEnd: 0.20 }
        ];

        for (let i = 0; i < this.count; i++) {
            const isTrunk = i < this.count * 0.05;
            let x3d = 0;
            let y3d = 0;
            let z3d = 0;
            let color = this.foliageColors[0];

            if (isTrunk) {
                const hNorm = Math.random();
                y3d = 0.36 + hNorm * 0.14;
                const r = Math.sqrt(Math.random()) * 0.075;
                const theta = Math.random() * Math.PI * 2;
                x3d = Math.cos(theta) * r;
                z3d = Math.sin(theta) * r;
                color = Math.random() < 0.5 ? '#5c361d' : '#7a4928';
            } else {
                const tier = tiers[i % tiers.length];
                const t = Math.pow(Math.random(), 0.82);
                const yNorm = tier.yStart + t * (tier.yEnd - tier.yStart);
                y3d = -0.5 + yNorm;

                const maxRadius = tier.rStart + t * (tier.rEnd - tier.rStart);
                const shellBias = 0.35 + 0.65 * Math.pow(Math.random(), 0.55);
                const radius = maxRadius * shellBias;
                const theta = Math.random() * Math.PI * 2;
                const droop = Math.sin(shellBias * Math.PI * 0.5) * 0.022;

                x3d = Math.cos(theta) * radius;
                z3d = Math.sin(theta) * radius;
                y3d += droop;

                if (Math.random() < 0.065) {
                    color = this.accentColors[Math.floor(Math.random() * this.accentColors.length)];
                } else {
                    color = this.foliageColors[Math.floor(Math.random() * this.foliageColors.length)];
                }
            }

            const angleOut = Math.random() * Math.PI * 2;
            const spreadR = 0.45 + Math.random() * 0.95;

            this.particles.push({
                x3d,
                y3d,
                z3d,
                sx3d: Math.cos(angleOut) * spreadR,
                sy3d: -0.9 + Math.random() * 1.4,
                sz3d: Math.sin(angleOut) * spreadR,
                color,
                baseSize: 1.05 + Math.random() * 1.55,
                alpha: 0.45 + Math.random() * 0.5,
                phase: Math.random() * Math.PI * 2,
                twinkleSpeed: 0.8 + Math.random() * 1.8,
                delay: 0.04 + Math.random() * 0.55
            });
        }
    }
}

class DecorationParticleSystem {
    constructor(count, colors) {
        this.count = count;
        this.colors = colors;
        this.particles = [];
        this.init();
    }

    init() {
        this.particles = [];
        const clusterCount = 26;
        const clusters = [];

        for (let c = 0; c < clusterCount; c++) {
            const v = 0.14 + (c / clusterCount) * 0.82;
            const yNorm = 0.12 + v * 0.82;
            const y3d = -0.5 + yNorm;
            const radius = (0.04 + v * 0.44) * (0.88 + 0.12 * Math.cos(c * 2.1));
            const angle = c * 2.39996;
            clusters.push({
                x: Math.cos(angle) * radius,
                y: y3d,
                z: Math.sin(angle) * radius,
                color: this.colors[c % this.colors.length],
                isBulb: c % 2 === 0
            });
        }

        for (let i = 0; i < this.count; i++) {
            let x3d = 0;
            let y3d = 0;
            let z3d = 0;
            let color = this.colors[0];
            let isBulb = false;

            if (i < this.count * 0.55) {
                const garlandT = i / (this.count * 0.55);
                const turns = 5.5;
                const theta = garlandT * Math.PI * 2 * turns;
                const yNorm = 0.14 + garlandT * 0.8;
                const r = (0.04 + garlandT * 0.45) * 1.03;
                x3d = Math.cos(theta) * r;
                y3d = -0.5 + yNorm + Math.sin(theta * 2) * 0.012;
                z3d = Math.sin(theta) * r;
                color = i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#ffd166' : '#ffe99e';
            } else {
                const cl = clusters[i % clusters.length];
                const jitter = cl.isBulb ? 0.018 : 0.01;
                x3d = cl.x + (Math.random() - 0.5) * jitter;
                y3d = cl.y + (Math.random() - 0.5) * jitter;
                z3d = cl.z + (Math.random() - 0.5) * jitter;
                color = cl.color;
                isBulb = cl.isBulb;
            }

            const aOut = Math.random() * Math.PI * 2;
            const rOut = 0.5 + Math.random() * 0.9;

            this.particles.push({
                x3d,
                y3d,
                z3d,
                sx3d: Math.cos(aOut) * rOut,
                sy3d: -1.0 + Math.random() * 1.5,
                sz3d: Math.sin(aOut) * rOut,
                color,
                baseSize: isBulb ? 1.8 + Math.random() * 1.7 : 1.1 + Math.random() * 1.2,
                alpha: 0.65 + Math.random() * 0.35,
                phase: Math.random() * Math.PI * 2,
                twinkleSpeed: 1.4 + Math.random() * 2.8,
                isBulb,
                delay: 0.38 + Math.random() * 0.42
            });
        }
    }
}

class StarParticleSystem {
    constructor(count) {
        this.count = count;
        this.particles = [];
        this.init();
    }

    init() {
        this.particles = [];
        const topY3d = -0.55;
        const points = 5;

        for (let i = 0; i < this.count; i++) {
            let x3d = 0;
            let y3d = 0;
            let z3d = 0;
            let color = '#ffd166';

            if (i < this.count * 0.28) {
                const r = Math.pow(Math.random(), 0.7) * 0.026;
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.acos(2 * Math.random() - 1);
                x3d = r * Math.sin(phi) * Math.cos(theta);
                y3d = topY3d + r * Math.cos(phi);
                z3d = r * Math.sin(phi) * Math.sin(theta);
                color = Math.random() < 0.55 ? '#ffffff' : '#ffe99e';
            } else {
                const arm = i % points;
                const armAngle = -Math.PI / 2 + (arm * Math.PI * 2) / points;
                const dist = Math.pow(Math.random(), 0.75) * 0.095;
                const spread = (1 - dist / 0.1) * 0.022;
                const perpX = -Math.sin(armAngle);
                const perpY = Math.cos(armAngle);
                const offsetPerp = (Math.random() - 0.5) * 2 * spread;

                x3d = Math.cos(armAngle) * dist + perpX * offsetPerp;
                y3d = topY3d + Math.sin(armAngle) * dist + perpY * offsetPerp;
                z3d = (Math.random() - 0.5) * 0.024 * (1 - dist / 0.11);
                color = dist < 0.03 ? '#ffffff' : Math.random() < 0.7 ? '#ffd166' : '#ffe99e';
            }

            const aOut = Math.random() * Math.PI * 2;
            const rOut = 0.35 + Math.random() * 0.75;

            this.particles.push({
                x3d,
                y3d,
                z3d,
                sx3d: Math.cos(aOut) * rOut,
                sy3d: -1.1 + Math.random() * 1.1,
                sz3d: Math.sin(aOut) * rOut,
                color,
                baseSize: 1.2 + Math.random() * 1.6,
                alpha: 0.75 + Math.random() * 0.25,
                phase: Math.random() * Math.PI * 2,
                twinkleSpeed: 1.8 + Math.random() * 2.5,
                delay: 0.64 + Math.random() * 0.26
            });
        }
    }
}

class AmbientParticleSystem {
    constructor(count) {
        this.count = count;
        this.palette = ['#ffe99e', '#ffffff', '#9ef0f0', '#ffd166'];
        this.particles = [];
        this.init();
    }

    init() {
        this.particles = [];
        for (let i = 0; i < this.count; i++) {
            this.particles.push(this.createParticle(true));
        }
    }

    createParticle(randomY = false) {
        const radius = 0.12 + Math.random() * 0.78;
        const angle = Math.random() * Math.PI * 2;
        return {
            x3d: Math.cos(angle) * radius,
            y3d: randomY ? -0.75 + Math.random() * 1.3 : 0.45 + Math.random() * 0.2,
            z3d: Math.sin(angle) * radius,
            driftX: (Math.random() - 0.5) * 0.0006,
            driftY: -(0.00035 + Math.random() * 0.00085),
            driftZ: (Math.random() - 0.5) * 0.0006,
            color: this.palette[Math.floor(Math.random() * this.palette.length)],
            baseSize: 0.8 + Math.random() * 1.65,
            maxAlpha: 0.25 + Math.random() * 0.55,
            phase: Math.random() * Math.PI * 2,
            pulseSpeed: 0.9 + Math.random() * 1.6
        };
    }

    update() {
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            p.x3d += p.driftX;
            p.y3d += p.driftY;
            p.z3d += p.driftZ;
            if (p.y3d < -0.82) {
                this.particles[i] = this.createParticle(false);
            }
        }
    }
}

class ChristmasTreeSceneLayer {
    constructor(options = {}, onFormed = null) {
        this.buildDurationMs = options.buildDurationMs ?? 3200;
        this.heightRatio = options.heightRatio ?? 0.8;
        this.maxWidthRatio = options.maxWidthRatio ?? 0.72;
        this.centerXRatio = options.centerXRatio ?? 0.5;
        this.baseYRatio = options.baseYRatio ?? 0.89;
        this.onFormed = onFormed;

        const foliageColors = options.foliageColors ?? ['#0d4d2a', '#146b3a', '#1b8a4b', '#199e76', '#26b88b'];
        const accentColors = options.accentColors ?? ['#ffd166', '#ffe99e', '#ffffff', '#ffbe3b'];

        const perfScale = this.detectPerformanceScale();
        const foliageCount = Math.round((options.foliageParticleCount ?? 9500) * perfScale);
        const ornamentCount = Math.round((options.ornamentParticleCount ?? 1650) * perfScale);
        const starCount = Math.round((options.starParticleCount ?? 650) * perfScale);
        const ambientCount = Math.round((options.ambientParticleCount ?? 950) * perfScale);

        this.viewWidth = window.innerWidth;
        this.viewHeight = window.innerHeight;
        this.visible = false;
        this.progress = 0;
        this.formedNotified = false;
        this.startTime = 0;
        this.elapsedSec = 0;

        this.camera = new CameraController(options.fov ?? 760, options.rotationSpeed ?? 0.0042);
        this.foliageSystem = new TreeParticleSystem(foliageCount, foliageColors, accentColors);
        this.decorationSystem = new DecorationParticleSystem(ornamentCount, accentColors);
        this.starSystem = new StarParticleSystem(starCount);
        this.ambientSystem = new AmbientParticleSystem(ambientCount);
    }

    detectPerformanceScale() {
        const cores = navigator.hardwareConcurrency || 4;
        const area = window.innerWidth * window.innerHeight;
        let scale = 1;
        if (cores <= 4 || area < 900000) scale = 0.65;
        if (cores <= 2) scale = 0.45;
        return scale;
    }

    resize(width, height) {
        this.viewWidth = width;
        this.viewHeight = height;
    }

    getBounds() {
        const treeHeight = Math.min(this.viewHeight * this.heightRatio, this.viewWidth * 1.15);
        const treeWidth = Math.min(treeHeight * 0.74, this.viewWidth * this.maxWidthRatio);
        const cx = this.viewWidth * this.centerXRatio;
        const baseY = this.viewHeight * this.baseYRatio;
        const topY = baseY - treeHeight;
        return { cx, baseY, topY, treeWidth, treeHeight };
    }

    startForming(now = performance.now()) {
        this.visible = true;
        this.progress = 0;
        this.formedNotified = false;
        this.startTime = now;
        this.camera.reset();
    }

    reset() {
        this.visible = false;
        this.progress = 0;
        this.formedNotified = false;
        this.camera.reset();
    }

    update(now = performance.now()) {
        this.elapsedSec = now * 0.001;
        if (!this.visible) return;

        this.camera.update();
        this.ambientSystem.update();

        if (this.progress < 1) {
            const elapsed = now - this.startTime;
            this.progress = Math.min(1, elapsed / this.buildDurationMs);
            if (this.progress >= 1 && !this.formedNotified) {
                this.formedNotified = true;
                if (typeof this.onFormed === 'function') {
                    this.onFormed();
                }
            }
        }
    }

    easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    collectProjectedList(bounds) {
        const scaleUnit = bounds.treeHeight * 0.92;
        const centerY = bounds.topY + bounds.treeHeight * 0.54;
        const drawList = [];

        const pushAssembled = (list, assembleSpan) => {
            for (let i = 0; i < list.length; i++) {
                const p = list[i];
                const rawT = (this.progress - p.delay) / assembleSpan;
                if (rawT <= 0) continue;
                const t = this.easeOutCubic(Math.min(1, rawT));

                const x3 = p.sx3d + (p.x3d - p.sx3d) * t;
                const y3 = p.sy3d + (p.y3d - p.sy3d) * t;
                const z3 = p.sz3d + (p.z3d - p.sz3d) * t;

                const proj = this.camera.project(x3, y3, z3, bounds.cx, centerY, scaleUnit);
                const twinkle = 0.68 + 0.32 * Math.sin(this.elapsedSec * p.twinkleSpeed + p.phase);
                const depthBoost = Math.max(0.45, Math.min(1.25, 0.85 - proj.depth * 0.45));

                drawList.push({
                    sx: proj.sx,
                    sy: proj.sy,
                    radius: Math.max(0.65, p.baseSize * proj.scale),
                    alpha: Math.min(1, t * 1.35) * p.alpha * twinkle * depthBoost,
                    color: p.color,
                    depth: proj.depth,
                    glow: p.isBulb ? 6 : 0
                });
            }
        };

        pushAssembled(this.foliageSystem.particles, 0.26);
        pushAssembled(this.decorationSystem.particles, 0.22);
        pushAssembled(this.starSystem.particles, 0.2);

        const starProj = this.camera.project(0, -0.55, 0, bounds.cx, centerY, scaleUnit);
        const starReveal = Math.max(0, Math.min(1, (this.progress - 0.72) / 0.28));

        drawList.sort((a, b) => b.depth - a.depth);
        return { drawList, starProj, starReveal };
    }

    render(ctx) {
        if (!this.visible) return;
        const bounds = this.getBounds();
        const scaleUnit = bounds.treeHeight * 0.92;
        const centerY = bounds.topY + bounds.treeHeight * 0.54;
        const { drawList, starProj, starReveal } = this.collectProjectedList(bounds);

        ctx.save();

        for (let i = 0; i < this.ambientSystem.particles.length; i++) {
            const ap = this.ambientSystem.particles[i];
            const proj = this.camera.project(ap.x3d, ap.y3d, ap.z3d, bounds.cx, centerY, scaleUnit);
            const pulse = 0.5 + 0.5 * Math.sin(this.elapsedSec * ap.pulseSpeed + ap.phase);
            ctx.globalAlpha = ap.maxAlpha * pulse * Math.min(1, this.progress * 1.6);
            ctx.fillStyle = ap.color;
            ctx.beginPath();
            ctx.arc(proj.sx, proj.sy, Math.max(0.6, ap.baseSize * proj.scale), 0, Math.PI * 2);
            ctx.fill();
        }

        if (starReveal > 0.01) {
            const haloRadius = Math.max(24, bounds.treeWidth * 0.14) * starReveal;
            const haloGrad = ctx.createRadialGradient(starProj.sx, starProj.sy, 1, starProj.sx, starProj.sy, haloRadius);
            haloGrad.addColorStop(0, `rgba(255, 240, 175, ${0.42 * starReveal})`);
            haloGrad.addColorStop(0.45, `rgba(255, 209, 102, ${0.14 * starReveal})`);
            haloGrad.addColorStop(1, 'rgba(255, 209, 102, 0)');
            ctx.globalAlpha = 1;
            ctx.fillStyle = haloGrad;
            ctx.beginPath();
            ctx.arc(starProj.sx, starProj.sy, haloRadius, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.globalCompositeOperation = 'lighter';

        for (let i = 0; i < drawList.length; i++) {
            const item = drawList[i];
            if (item.alpha <= 0.01) continue;
            ctx.globalAlpha = item.alpha;
            ctx.fillStyle = item.color;
            ctx.beginPath();
            ctx.arc(item.sx, item.sy, item.radius, 0, Math.PI * 2);
            ctx.fill();

            if (item.glow > 0 && item.alpha > 0.45) {
                ctx.globalAlpha = item.alpha * 0.26;
                ctx.beginPath();
                ctx.arc(item.sx, item.sy, item.radius * 2.3, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        ctx.restore();
    }
}