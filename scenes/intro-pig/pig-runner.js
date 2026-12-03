class PigRunner {
    constructor(frameSources, options = {}, onComplete = null) {
        this.frameSources = frameSources;
        this.remover = new BackgroundRemover();
        this.onComplete = onComplete;

        this.frames = [];
        this.loadedCount = 0;
        this.isReady = false;
        this.completed = false;

        this.aspectRatio = 1;
        this.pigWidth = 140;
        this.pigHeight = 140;

        this.viewWidth = window.innerWidth;
        this.viewHeight = window.innerHeight;

        this.yRatio = options.yRatio ?? 0.42;
        this.baseY = this.viewHeight * this.yRatio;
        this.baseSpeed = options.speed ?? 2.4;
        this.speed = this.baseSpeed;

        this.bannerText = options.bannerText ?? '';
        this.textColor = options.textColor ?? '#ffb6c1';
        this.textGlowColor = options.textGlowColor ?? 'rgba(255, 182, 193, 0.45)';
        this.fontFamily = options.fontFamily ?? "system-ui, -apple-system, 'Segoe UI', sans-serif";
        this.fontSize = 24;
        this.textGap = 24;
        this.textWidth = 0;
        this.totalGroupWidth = this.pigWidth;

        this.x = -this.totalGroupWidth;
        this.currentFrameIndex = 0;
        this.frameTimer = 0;
        this.frameInterval = options.frameInterval ?? 7;
        this.stepPhase = 0;

        this.measureCanvas = document.createElement('canvas');
        this.measureCtx = this.measureCanvas.getContext('2d');

        this.applyResponsiveMetrics(true);
        this.loadFrames();
    }

    loadFrames() {
        this.frameSources.forEach((src, index) => {
            const img = new Image();
            img.src = src;

            img.onload = () => {
                if (index === 0) {
                    this.aspectRatio = img.height / img.width;
                    this.pigHeight = this.pigWidth * this.aspectRatio;
                }

                this.frames[index] = this.remover.removeCheckerboard(img);
                this.loadedCount += 1;

                if (this.loadedCount === this.frameSources.length) {
                    this.isReady = true;
                    this.applyResponsiveMetrics(false);
                }
            };
        });
    }

    measureBannerText() {
        this.measureCtx.save();
        this.measureCtx.font = `700 ${this.fontSize}px ${this.fontFamily}`;
        this.textWidth = this.bannerText ? this.measureCtx.measureText(this.bannerText).width : 0;
        this.measureCtx.restore();

        this.totalGroupWidth = this.bannerText
            ? this.pigWidth + this.textGap + this.textWidth
            : this.pigWidth;
    }

    applyResponsiveMetrics(isInitial = false) {
        const prevTotalWidth = this.totalGroupWidth || 140;
        this.viewWidth = window.innerWidth;
        this.viewHeight = window.innerHeight;

        const targetWidth = Math.max(85, Math.min(200, this.viewWidth * 0.14));
        this.pigWidth = targetWidth;
        this.pigHeight = this.pigWidth * this.aspectRatio;

        this.fontSize = Math.max(16, Math.min(34, Math.round(this.pigWidth * 0.22)));
        this.textGap = Math.max(14, Math.round(this.pigWidth * 0.18));
        this.measureBannerText();

        if (isInitial) {
            this.x = -this.totalGroupWidth;
        } else {
            const progressRatio = (this.x + prevTotalWidth) / (this.viewWidth + prevTotalWidth);
            this.x = progressRatio * (this.viewWidth + this.totalGroupWidth) - this.totalGroupWidth;
        }

        this.baseY = this.viewHeight * this.yRatio;

        const widthScale = Math.max(0.7, Math.min(1.5, this.viewWidth / 1280));
        this.speed = this.baseSpeed * widthScale;
    }

    resetRun() {
        this.completed = false;
        this.currentFrameIndex = 0;
        this.frameTimer = 0;
        this.stepPhase = 0;
        this.applyResponsiveMetrics(true);
    }

    updateFrame() {
        this.frameTimer += 1;
        if (this.frameTimer >= this.frameInterval) {
            this.frameTimer = 0;
            this.currentFrameIndex = (this.currentFrameIndex + 1) % this.frames.length;
        }
    }

    update() {
        if (!this.isReady || this.completed) return;

        this.x += this.speed;
        this.updateFrame();

        const bounceAmplitude = this.pigHeight * 0.08;
        this.stepPhase += 0.14;

        if (this.x > this.viewWidth + 24) {
            this.completed = true;
            if (typeof this.onComplete === 'function') {
                this.onComplete();
            }
        }
    }

    render(ctx) {
        if (!this.isReady || this.completed) return;

        const bounceAmplitude = this.pigHeight * 0.08;
        const bounceY = Math.abs(Math.sin(this.stepPhase)) * -bounceAmplitude;

        const activeFrame = this.frames[this.currentFrameIndex];
        const centerX = this.x + this.pigWidth / 2;
        const centerY = this.baseY + bounceY + this.pigHeight / 2;

        ctx.save();
        ctx.translate(centerX, centerY);

        ctx.fillStyle = 'rgba(255, 182, 193, 0.12)';
        ctx.beginPath();
        ctx.ellipse(
            0,
            this.pigHeight / 2 - bounceY * 0.4,
            this.pigWidth * 0.32,
            Math.max(4, this.pigHeight * 0.055),
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();

        ctx.drawImage(
            activeFrame,
            -this.pigWidth / 2,
            -this.pigHeight / 2,
            this.pigWidth,
            this.pigHeight
        );

        ctx.restore();

        if (this.bannerText) {
            const textX = this.x + this.pigWidth + this.textGap;
            const textY = this.baseY + this.pigHeight * 0.56 + bounceY * 0.45;

            ctx.save();
            ctx.font = `700 ${this.fontSize}px ${this.fontFamily}`;
            ctx.fillStyle = this.textColor;
            ctx.textBaseline = 'middle';
            ctx.shadowColor = this.textGlowColor;
            ctx.shadowBlur = 12;
            ctx.fillText(this.bannerText, textX, textY);
            ctx.restore();
        }
    }
}