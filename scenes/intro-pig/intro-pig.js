// Le Nam Khanh siuu cutieee s1 tg

class IntroPigScene {
    constructor(router, canvasId, frameSources, config = {}) {
        this.router = router;
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.config = config;

        this.viewWidth = window.innerWidth;
        this.viewHeight = window.innerHeight;
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);

        this.phase = 'idle';
        this.isActive = false;
        this.animationFrameId = null;

        this.giftWrap = document.getElementById('gift-trigger-wrap');
        this.giftButton = document.getElementById('gift-open-btn');
        this.giftCaption = document.getElementById('gift-caption-text');

        this.heartRain = new HeartRainLayer(config.heartRain || {});
        this.pigRunner = new PigRunner(frameSources, config.pig || {}, () => {
            this.enterMessagePhase();
        });
        this.particleText = new ParticleTextSequence(
            config.message || {},
            () => {
                this.enterGiftPhase();
            }
        );

        this.applyGiftConfig();
        this.bindGiftEvents();
        this.handleResize();

        window.addEventListener('resize', () => this.handleResize());
        window.addEventListener('orientationchange', () => {
            setTimeout(() => this.handleResize(), 120);
        });
    }

    applyGiftConfig() {
        const giftCfg = this.config.gift || {};
        if (this.giftCaption && typeof giftCfg.caption === 'string') {
            this.giftCaption.textContent = giftCfg.caption;
        }
    }

    bindGiftEvents() {
        if (!this.giftButton) return;
        this.giftButton.addEventListener('click', () => {
            const targetScene = (this.config.gift && this.config.gift.targetScene) || 'main';
            if (this.router) {
                this.router.goTo(targetScene);
            }
        });
    }

    setGiftVisible(visible) {
        if (!this.giftWrap) return;
        this.giftWrap.classList.toggle('visible', Boolean(visible));
    }

    handleResize() {
        this.viewWidth = window.innerWidth;
        this.viewHeight = window.innerHeight;
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);

        this.canvas.width = Math.floor(this.viewWidth * this.dpr);
        this.canvas.height = Math.floor(this.viewHeight * this.dpr);
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

        this.heartRain.resize(this.viewWidth, this.viewHeight, this.dpr);
        this.pigRunner.applyResponsiveMetrics(false);
        this.particleText.resize(this.viewWidth, this.viewHeight);
    }

    enterRunningPhase() {
        this.phase = 'running';
        this.setGiftVisible(false);
        this.particleText.stop();
        this.pigRunner.resetRun();
    }

    enterMessagePhase() {
        if (!this.isActive) return;
        this.phase = 'messaging';
        this.setGiftVisible(false);
        this.particleText.start();
    }

    enterGiftPhase() {
        if (!this.isActive) return;
        this.phase = 'gift';
        this.setGiftVisible(true);
    }

    onEnter() {
        this.isActive = true;
        this.handleResize();
        this.enterRunningPhase();
        if (!this.animationFrameId) {
            this.loop();
        }
    }

    onLeave() {
        this.isActive = false;
        this.phase = 'idle';
        this.setGiftVisible(false);
        this.particleText.stop();
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
    }

    loop(now = performance.now()) {
        if (!this.isActive) {
            this.animationFrameId = null;
            return;
        }

        this.ctx.clearRect(0, 0, this.viewWidth, this.viewHeight);

        this.heartRain.update();
        this.heartRain.render(this.ctx);

        if (this.phase === 'running') {
            this.pigRunner.update();
            this.pigRunner.render(this.ctx);
        } else if (this.phase === 'messaging') {
            this.particleText.update(now);
            this.particleText.render(this.ctx);
        }

        this.animationFrameId = requestAnimationFrame((t) => this.loop(t));
    }
}