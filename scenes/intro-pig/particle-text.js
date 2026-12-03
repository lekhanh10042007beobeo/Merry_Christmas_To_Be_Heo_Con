



class ParticleTextSequence {
    constructor(options = {}, onSequenceComplete = null) {
        this.segments = Array.isArray(options.segments) ? options.segments.slice(0, 3) : [];
        this.charIntervalMs = options.charIntervalMs ?? 55;
        this.holdDurationMs = options.holdDurationMs ?? 1700;
        this.fadeOutDurationMs = options.fadeOutDurationMs ?? 550;
        this.textColor = options.textColor ?? '#ffd6e0';
        this.glowColor = options.glowColor ?? 'rgba(255, 182, 193, 0.45)';
        this.fontFamily = options.fontFamily ?? "system-ui, -apple-system, 'Segoe UI', sans-serif";
        this.onSequenceComplete = onSequenceComplete;

        this.viewWidth = window.innerWidth;
        this.viewHeight = window.innerHeight;
        this.currentIndex = -1;
        this.visibleChars = 0;
        this.alpha = 0;
        this.state = 'idle';
        this.charTimer = null;
        this.phaseTimer = null;
        this.fadeStartTime = 0;
    }

    resize(width, height) {
        this.viewWidth = width;
        this.viewHeight = height;
    }

    wrapLines(ctx, text, maxWidth, fontSize) {
        ctx.font = `italic 600 ${fontSize}px ${this.fontFamily}`;
        const words = text.split(' ');
        const lines = [];
        let currentLine = '';

        for (let i = 0; i < words.length; i++) {
            const testLine = currentLine ? `${currentLine} ${words[i]}` : words[i];
            if (ctx.measureText(testLine).width > maxWidth && currentLine) {
                lines.push(currentLine);
                currentLine = words[i];
            } else {
                currentLine = testLine;
            }
        }
        if (currentLine) {
            lines.push(currentLine);
        }
        return lines;
    }

    start() {
        this.stop();
        if (!this.segments.length) {
            this.finishAll();
            return;
        }
        this.showSegment(0);
    }

    showSegment(index) {
        this.clearTimers();
        if (index >= this.segments.length) {
            this.finishAll();
            return;
        }

        this.currentIndex = index;
        this.visibleChars = 0;
        this.alpha = 1;
        this.state = 'typing';

        const fullText = this.segments[index];

        this.charTimer = setInterval(() => {
            if (this.state !== 'typing') return;
            if (this.visibleChars < fullText.length) {
                this.visibleChars += 1;
            } else {
                clearInterval(this.charTimer);
                this.charTimer = null;
                this.state = 'holding';

                this.phaseTimer = setTimeout(() => {
                    if (this.state !== 'holding') return;
                    this.state = 'fading';
                    this.fadeStartTime = performance.now();
                }, this.holdDurationMs);
            }
        }, this.charIntervalMs);
    }

    update(now = performance.now()) {
        if (this.state === 'fading') {
            const elapsed = now - this.fadeStartTime;
            const progress = Math.min(1, elapsed / this.fadeOutDurationMs);
            this.alpha = 1 - progress;
            if (progress >= 1) {
                this.alpha = 0;
                this.showSegment(this.currentIndex + 1);
            }
        }
    }

    render(ctx) {
        if (this.state === 'idle' || this.state === 'done' || this.currentIndex < 0) return;

        const fullText = this.segments[this.currentIndex] || '';
        const partialText = fullText.slice(0, this.visibleChars);
        if (!partialText) return;

        const fontSize = Math.max(20, Math.min(36, Math.round(this.viewWidth * 0.032)));
        const maxWidth = Math.min(this.viewWidth * 0.82, 740);
        const lines = this.wrapLines(ctx, fullText, maxWidth, fontSize);
        const lineHeight = Math.round(fontSize * 1.45);
        const totalHeight = lines.length * lineHeight;
        const startY = (this.viewHeight - totalHeight) / 2 + lineHeight / 2;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, this.alpha));
        ctx.font = `italic 600 ${fontSize}px ${this.fontFamily}`;
        ctx.fillStyle = this.textColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = this.glowColor;
        ctx.shadowBlur = 12;

        let remainingChars = partialText.length;
        lines.forEach((line, idx) => {
            if (remainingChars <= 0) return;
            const drawStr = line.slice(0, remainingChars);
            remainingChars -= line.length;
            ctx.fillText(drawStr, this.viewWidth / 2, startY + idx * lineHeight);
        });

        ctx.restore();
    }

    finishAll() {
        this.clearTimers();
        this.state = 'done';
        if (typeof this.onSequenceComplete === 'function') {
            this.onSequenceComplete();
        }
    }

    clearTimers() {
        if (this.charTimer) {
            clearInterval(this.charTimer);
            this.charTimer = null;
        }
        if (this.phaseTimer) {
            clearTimeout(this.phaseTimer);
            this.phaseTimer = null;
        }
    }

    stop() {
        this.clearTimers();
        this.state = 'idle';
        this.currentIndex = -1;
        this.visibleChars = 0;
        this.alpha = 0;
    }
}