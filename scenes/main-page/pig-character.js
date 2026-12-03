

class PigCharacterController {
    constructor(options = {}) {
        this.headLabel = options.headLabel ?? '';
        this.labelColor = options.labelColor ?? '#fff0f5';
        this.labelBgColor = options.labelBgColor ?? 'rgba(18, 18, 24, 0.78)';
        this.labelBorderColor = options.labelBorderColor ?? 'rgba(255, 182, 193, 0.48)';
        this.scratchFrameInterval = options.scratchFrameInterval ?? 8;
        this.moveFrameInterval = options.moveFrameInterval ?? 5;
        this.moveSpeed = options.moveSpeed ?? 3.6;
        this.baseScaleRatio = options.baseScaleRatio ?? 0.15;
        this.minDepthScale = options.minDepthScale ?? 0.76;
        this.maxDepthScale = options.maxDepthScale ?? 1.12;

        this.viewWidth = window.innerWidth;
        this.viewHeight = window.innerHeight;
        this.visible = false;
        this.x = 0;
        this.y = 0;
        this.facing = 'right';
        this.isMoving = false;
        this.moveAngleTilt = 0;
        this.walkCycle = 0;
        this.frameTick = 0;
        this.frameIndex = 0;

        this.scratchFrames = this.loadFrames(options.scratchImages || []);
        this.moveRightFrames = this.loadFrames(options.moveRightImages || []);
        this.moveLeftFrames = this.loadFrames(options.moveLeftImages || []);
    }

    loadFrames(sources) {
        return sources.map((src) => {
            const img = new Image();
            img.src = src;
            return {
                raw: img,
                cleaned: null,
                ready: false,
                processing: false
            };
        });
    }

    cleanWhiteBgCanvas(img) {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        const octx = off.getContext('2d', { willReadFrequently: true });
        octx.drawImage(img, 0, 0);

        try {
            const imgData = octx.getImageData(0, 0, w, h);
            const data = imgData.data;

            const corners = [
                [0, 0],
                [w - 1, 0],
                [0, h - 1],
                [w - 1, h - 1]
            ];
            let bgR = 255;
            let bgG = 255;
            let bgB = 255;
            let count = 0;
            corners.forEach(([cx, cy]) => {
                const idx = (cy * w + cx) * 4;
                if (data[idx + 3] > 200) {
                    bgR += data[idx];
                    bgG += data[idx + 1];
                    bgB += data[idx + 2];
                    count += 1;
                }
            });
            if (count > 0) {
                bgR /= count;
                bgG /= count;
                bgB /= count;
            }

            const visited = new Uint8Array(w * h);
            const queue = new Int32Array(w * h);
            let head = 0;
            let tail = 0;

            const isBgLike = (pIdx) => {
                const i = pIdx * 4;
                const a = data[i + 3];
                if (a === 0) return true;
                const r = data[i];
                const g = data[i + 1];
                const b = data[i + 2];
                const distBg = Math.hypot(r - bgR, g - bgG, b - bgB);
                const minCh = Math.min(r, g, b);
                const maxCh = Math.max(r, g, b);
                return distBg < 44 || (minCh > 212 && maxCh - minCh < 28);
            };

            const pushIfBg = (x, y) => {
                if (x < 0 || x >= w || y < 0 || y >= h) return;
                const pIdx = y * w + x;
                if (visited[pIdx]) return;
                if (isBgLike(pIdx)) {
                    visited[pIdx] = 1;
                    queue[tail++] = pIdx;
                }
            };

            for (let x = 0; x < w; x++) {
                pushIfBg(x, 0);
                pushIfBg(x, h - 1);
            }
            for (let y = 0; y < h; y++) {
                pushIfBg(0, y);
                pushIfBg(w - 1, y);
            }

            while (head < tail) {
                const cur = queue[head++];
                const cx = cur % w;
                const cy = (cur - cx) / w;
                pushIfBg(cx + 1, cy);
                pushIfBg(cx - 1, cy);
                pushIfBg(cx, cy + 1);
                pushIfBg(cx, cy - 1);
            }

            for (let pIdx = 0; pIdx < w * h; pIdx++) {
                const i = pIdx * 4;
                if (visited[pIdx]) {
                    data[i + 3] = 0;
                } else {
                    const r = data[i];
                    const g = data[i + 1];
                    const b = data[i + 2];
                    const minCh = Math.min(r, g, b);
                    const maxCh = Math.max(r, g, b);
                    if (minCh > 224 && maxCh - minCh < 18) {
                        data[i + 3] = 0;
                    } else if (minCh > 198 && maxCh - minCh < 24) {
                        const factor = (224 - minCh) / 26;
                        data[i + 3] = Math.max(0, Math.min(255, Math.round(data[i + 3] * factor)));
                    }
                }
            }

            octx.putImageData(imgData, 0, 0);
        } catch (err) {
            if (typeof BackgroundRemover !== 'undefined' && typeof BackgroundRemover.removeWhiteBackground === 'function') {
                let resultCanvas = null;
                BackgroundRemover.removeWhiteBackground(img, (c) => {
                    resultCanvas = c;
                });
                if (resultCanvas) return resultCanvas;
            }
        }

        return off;
    }

    processFrame(entry) {
        if (!entry || entry.ready || entry.processing) return;
        const img = entry.raw;
        if (!img.complete || !img.naturalWidth || !img.naturalHeight) return;

        entry.processing = true;
        entry.cleaned = this.cleanWhiteBgCanvas(img);
        entry.ready = true;
        entry.processing = false;
    }

    resize(width, height, treeBounds = null) {
        const prevW = Math.max(1, this.viewWidth);
        const prevH = Math.max(1, this.viewHeight);
        this.viewWidth = width;
        this.viewHeight = height;

        if (!this.visible) {
            this.resetPosition(treeBounds);
        } else {
            this.x = (this.x / prevW) * this.viewWidth;
            this.y = (this.y / prevH) * this.viewHeight;
            this.clampToBounds(treeBounds);
        }
    }

    resetPosition(treeBounds = null) {
        if (treeBounds) {
            this.x = Math.min(this.viewWidth * 0.82, Math.max(this.viewWidth * 0.18, treeBounds.cx + treeBounds.treeWidth * 0.56));
            this.y = Math.min(this.viewHeight * 0.78, treeBounds.baseY + 14);
        } else {
            this.x = this.viewWidth * 0.76;
            this.y = this.viewHeight * 0.76;
        }
        this.facing = 'right';
        this.isMoving = false;
        this.moveAngleTilt = 0;
        this.walkCycle = 0;
        this.frameTick = 0;
        this.frameIndex = 0;
    }

    show(treeBounds = null) {
        this.visible = true;
        this.resetPosition(treeBounds);
    }

    hide() {
        this.visible = false;
        this.isMoving = false;
    }

    clampToBounds(treeBounds = null) {
        const minY = treeBounds ? Math.max(this.viewHeight * 0.45, treeBounds.topY + treeBounds.treeHeight * 0.46) : this.viewHeight * 0.46;
        const maxY = this.viewHeight * 0.82;
        const padX = Math.max(46, this.viewWidth * 0.08);
        this.x = Math.max(padX, Math.min(this.viewWidth - padX, this.x));
        this.y = Math.max(minY, Math.min(maxY, this.y));
    }

    isBehindTree(treeBounds) {
        if (!treeBounds) return false;
        const depthThreshold = treeBounds.baseY - treeBounds.treeHeight * 0.04;
        const withinHorizontal = Math.abs(this.x - treeBounds.cx) < treeBounds.treeWidth * 0.46;
        return withinHorizontal && this.y < depthThreshold;
    }

    getDepthScale(treeBounds) {
        const minY = treeBounds ? Math.max(this.viewHeight * 0.45, treeBounds.topY + treeBounds.treeHeight * 0.46) : this.viewHeight * 0.46;
        const maxY = this.viewHeight * 0.82;
        const ratio = Math.max(0, Math.min(1, (this.y - minY) / Math.max(1, maxY - minY)));
        return this.minDepthScale + ratio * (this.maxDepthScale - this.minDepthScale);
    }

    update(inputVec = { x: 0, y: 0 }, treeBounds = null) {
        [...this.scratchFrames, ...this.moveRightFrames, ...this.moveLeftFrames].forEach((f) => this.processFrame(f));
        if (!this.visible) return;

        const vx = inputVec.x || 0;
        const vy = inputVec.y || 0;
        const mag = Math.hypot(vx, vy);

        if (mag > 0.08) {
            this.isMoving = true;
            if (Math.abs(vx) > 0.05) {
                this.facing = vx >= 0 ? 'right' : 'left';
            }
            const speedScale = Math.min(1, mag);
            this.x += (vx / mag) * this.moveSpeed * speedScale;
            this.y += (vy / mag) * this.moveSpeed * 0.72 * speedScale;
            this.clampToBounds(treeBounds);

            this.walkCycle += 0.24 * speedScale;
            const targetTilt = (vx / Math.max(0.001, mag)) * 0.11;
            this.moveAngleTilt += (targetTilt - this.moveAngleTilt) * 0.25;

            this.frameTick += 1;
            if (this.frameTick >= this.moveFrameInterval) {
                this.frameTick = 0;
                const pool = this.facing === 'left' ? this.moveLeftFrames : this.moveRightFrames;
                if (pool.length > 0) {
                    this.frameIndex = (this.frameIndex + 1) % pool.length;
                }
            }
        } else {
            this.isMoving = false;
            this.moveAngleTilt += (0 - this.moveAngleTilt) * 0.2;
            this.frameTick += 1;
            if (this.frameTick >= this.scratchFrameInterval) {
                this.frameTick = 0;
                if (this.scratchFrames.length > 0) {
                    this.frameIndex = (this.frameIndex + 1) % this.scratchFrames.length;
                }
            }
        }
    }

    getActiveDrawable() {
        let pool = this.scratchFrames;
        if (this.isMoving) {
            pool = this.facing === 'left' ? this.moveLeftFrames : this.moveRightFrames;
        }
        if (!pool.length) pool = this.scratchFrames;
        if (!pool.length) return null;

        const entry = pool[this.frameIndex % pool.length];
        if (entry.ready && entry.cleaned) return entry.cleaned;
        if (entry.raw && entry.raw.complete && entry.raw.naturalWidth) return entry.raw;
        return null;
    }

    render(ctx, treeBounds = null) {
        if (!this.visible) return;
        const drawable = this.getActiveDrawable();
        const baseSize = Math.max(76, Math.min(156, Math.min(this.viewWidth, this.viewHeight) * this.baseScaleRatio));
        const depthScale = this.getDepthScale(treeBounds);
        const size = baseSize * depthScale;

        const hopY = this.isMoving ? -Math.abs(Math.sin(this.walkCycle)) * 7 : 0;
        const squashX = this.isMoving ? 1 + Math.sin(this.walkCycle * 2) * 0.035 : 1;
        const squashY = this.isMoving ? 1 - Math.sin(this.walkCycle * 2) * 0.035 : 1;
        const shadowScale = this.isMoving ? 1 - Math.abs(Math.sin(this.walkCycle)) * 0.16 : 1;

        ctx.save();

        const shadowGrad = ctx.createRadialGradient(
            this.x,
            this.y,
            size * 0.04,
            this.x,
            this.y,
            size * 0.36 * shadowScale
        );
        shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
        shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = shadowGrad;
        ctx.beginPath();
        ctx.ellipse(this.x, this.y, size * 0.36 * shadowScale, Math.max(6, size * 0.085 * shadowScale), 0, 0, Math.PI * 2);
        ctx.fill();

        if (drawable) {
            ctx.save();
            ctx.translate(this.x, this.y + hopY);
            ctx.rotate(this.moveAngleTilt);
            ctx.scale(squashX, squashY);
            ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
            ctx.shadowBlur = 10;
            ctx.shadowOffsetY = 5;
            ctx.drawImage(drawable, -size / 2, -size, size, size);
            ctx.restore();
        }

        if (this.headLabel) {
            const topOfPigY = this.y + hopY - size;
            const fontSize = Math.max(11, Math.min(15, Math.round(size * 0.125)));
            ctx.font = `italic 600 ${fontSize}px system-ui, -apple-system, 'Segoe UI', sans-serif`;
            const textW = ctx.measureText(this.headLabel).width;
            const padX = 11;
            const boxW = textW + padX * 2;
            const boxH = fontSize + 9;
            const boxX = this.x - boxW / 2;
            const boxY = topOfPigY - boxH - 8;

            ctx.fillStyle = this.labelBgColor;
            ctx.strokeStyle = this.labelBorderColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(boxX, boxY, boxW, boxH, boxH / 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = this.labelColor;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(this.headLabel, this.x, boxY + boxH / 2 + 0.5);
        }

        ctx.restore();
    }
}