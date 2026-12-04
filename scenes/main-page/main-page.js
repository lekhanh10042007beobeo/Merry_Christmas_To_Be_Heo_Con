


// class MainPageScene {
//     constructor(router, canvasId, config = {}) {
//         this.router = router;
//         this.canvas = document.getElementById(canvasId);
//         this.ctx = this.canvas.getContext('2d');
//         this.config = config;

//         this.viewWidth = window.innerWidth;
//         this.viewHeight = window.innerHeight;
//         this.dpr = Math.min(window.devicePixelRatio || 1, 2);

//         this.phase = 'idle';
//         this.isActive = false;
//         this.animationFrameId = null;
//         this.snowFadeStart = 0;
//         this.snowFadeDuration = 700;

//         this.audioBtn = document.getElementById('main-audio-toggle-btn');
//         this.audio = null;
//         this.musicStarted = false;
//         this.setupAudio();

//         this.snowLayer = new SnowRainLayer(config.snow || {});
//         this.wishSequence = new WishTextSequence(config.wish || {}, () => {
//             this.onWishFinished();
//         });
//         this.treeLayer = new ChristmasTreeSceneLayer(config.tree || {}, () => {
//             this.onTreeFormed();
//         });
//         this.pigCharacter = new PigCharacterController(config.pig || {});
//         this.joystick = new MobaJoystickController('moba-joystick-wrap', 'moba-joystick-knob', config.joystick || {});

//         this.bindAudioToggle();
//         this.handleResize();

//         window.addEventListener('resize', () => this.handleResize());
//         window.addEventListener('orientationchange', () => {
//             setTimeout(() => this.handleResize(), 120);
//         });
//     }

//     setupAudio() {
//         const audioCfg = this.config.audio || {};
//         if (!audioCfg.src) return;
//         this.audio = new Audio(audioCfg.src);
//         this.audio.loop = audioCfg.loop !== false;
//         this.audio.volume = typeof audioCfg.volume === 'number' ? audioCfg.volume : 0.55;
//         this.audio.preload = 'auto';
//     }

//     bindAudioToggle() {
//         if (!this.audioBtn) return;
//         this.audioBtn.addEventListener('click', () => {
//             if (!this.audio) return;
//             if (this.audio.paused) {
//                 this.audio.play().catch(() => { });
//                 this.updateAudioButtonIcon(true);
//             } else {
//                 this.audio.pause();
//                 this.updateAudioButtonIcon(false);
//             }
//         });
//     }

//     updateAudioButtonIcon(playing) {
//         if (!this.audioBtn) return;
//         this.audioBtn.textContent = playing ? '♪' : '✕';
//     }

//     startLoopMusic() {
//         if (!this.audio) return;
//         this.musicStarted = true;
//         if (this.audioBtn) {
//             this.audioBtn.classList.add('visible');
//         }
//         this.audio.play().then(() => {
//             this.updateAudioButtonIcon(true);
//         }).catch(() => {
//             this.updateAudioButtonIcon(false);
//         });
//     }

//     stopMusic() {
//         if (!this.audio) return;
//         this.audio.pause();
//         this.audio.currentTime = 0;
//         this.musicStarted = false;
//         if (this.audioBtn) {
//             this.audioBtn.classList.remove('visible');
//         }
//     }

//     handleResize() {
//         this.viewWidth = window.innerWidth;
//         this.viewHeight = window.innerHeight;
//         this.dpr = Math.min(window.devicePixelRatio || 1, 2);

//         this.canvas.width = Math.floor(this.viewWidth * this.dpr);
//         this.canvas.height = Math.floor(this.viewHeight * this.dpr);
//         this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

//         this.snowLayer.resize(this.viewWidth, this.viewHeight);
//         this.wishSequence.resize(this.viewWidth, this.viewHeight);
//         this.treeLayer.resize(this.viewWidth, this.viewHeight);
//         this.pigCharacter.resize(this.viewWidth, this.viewHeight, this.treeLayer.getBounds());
//     }

//     onWishFinished() {
//         if (!this.isActive) return;
//         this.startLoopMusic();
//         this.phase = 'clearing_snow';
//         this.snowFadeStart = performance.now();
//     }

//     startTreePhase(now = performance.now()) {
//         if (!this.isActive) return;
//         this.phase = 'tree_forming';
//         this.snowLayer.setAlpha(0);
//         this.treeLayer.startForming(now);
//     }

//     onTreeFormed() {
//         if (!this.isActive) return;
//         this.phase = 'interactive';
//         this.pigCharacter.show(this.treeLayer.getBounds());
//         this.joystick.setEnabled(true);
//     }

//     onEnter() {
//         this.isActive = true;
//         this.phase = 'wish';
//         this.handleResize();
//         this.snowLayer.setAlpha(1);
//         this.treeLayer.reset();
//         this.pigCharacter.hide();
//         this.joystick.setEnabled(false);
//         this.wishSequence.start();

//         if (!this.animationFrameId) {
//             this.loop();
//         }
//     }

//     onLeave() {
//         this.isActive = false;
//         this.phase = 'idle';
//         this.wishSequence.stop();
//         this.treeLayer.reset();
//         this.pigCharacter.hide();
//         this.joystick.setEnabled(false);
//         this.stopMusic();

//         if (this.animationFrameId) {
//             cancelAnimationFrame(this.animationFrameId);
//             this.animationFrameId = null;
//         }
//     }

//     loop(now = performance.now()) {
//         if (!this.isActive) {
//             this.animationFrameId = null;
//             return;
//         }

//         if (this.phase === 'clearing_snow') {
//             const elapsed = now - this.snowFadeStart;
//             const p = Math.min(1, elapsed / this.snowFadeDuration);
//             this.snowLayer.setAlpha(1 - p);
//             if (p >= 1) {
//                 this.startTreePhase(now);
//             }
//         }

//         this.snowLayer.update();
//         this.wishSequence.update(now);
//         this.treeLayer.update(now);

//         const treeBounds = this.treeLayer.getBounds();
//         const inputVec = this.phase === 'interactive' ? this.joystick.getVector() : { x: 0, y: 0 };
//         this.pigCharacter.update(inputVec, treeBounds);

//         this.ctx.clearRect(0, 0, this.viewWidth, this.viewHeight);
//         this.snowLayer.render(this.ctx);

//         if (this.phase === 'wish') {
//             this.wishSequence.render(this.ctx);
//         } else {
//             const pigBehind = this.pigCharacter.visible && this.pigCharacter.isBehindTree(treeBounds);
//             if (pigBehind) {
//                 this.pigCharacter.render(this.ctx, treeBounds);
//                 this.treeLayer.render(this.ctx);
//             } else {
//                 this.treeLayer.render(this.ctx);
//                 this.pigCharacter.render(this.ctx, treeBounds);
//             }
//         }

//         this.animationFrameId = requestAnimationFrame((t) => this.loop(t));
//     }
// }







class MainPageScene {
    constructor(router, canvasId, config = {}) {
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
        this.snowFadeStart = 0;
        this.snowFadeDuration = 700;

        this.audioBtn = document.getElementById('main-audio-toggle-btn');
        this.audio = null;
        this.musicStarted = false;
        this.musicUnlockedByGesture = false;
        this.setupAudio();

        this.snowLayer = new SnowRainLayer(config.snow || {});
        this.wishSequence = new WishTextSequence(config.wish || {}, () => {
            this.onWishFinished();
        });
        this.treeLayer = new ChristmasTreeSceneLayer(config.tree || {}, () => {
            this.onTreeFormed();
        });
        this.pigCharacter = new PigCharacterController(config.pig || {});
        this.joystick = new MobaJoystickController('moba-joystick-wrap', 'moba-joystick-knob', config.joystick || {});

        this.bindAudioToggle();
        this.bindGestureAudioFallback();
        this.handleResize();

        window.addEventListener('resize', () => this.handleResize());
        window.addEventListener('orientationchange', () => {
            setTimeout(() => this.handleResize(), 120);
        });
    }

    setupAudio() {
        const audioCfg = this.config.audio || {};
        if (!audioCfg.src) return;
        this.audio = new Audio(audioCfg.src);
        this.audio.loop = audioCfg.loop !== false;
        this.audio.volume = typeof audioCfg.volume === 'number' ? audioCfg.volume : 0.55;
        this.audio.preload = 'auto';
        this.audio.muted = false;
    }

    bindAudioToggle() {
        if (!this.audioBtn) return;
        this.audioBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            if (!this.audio) return;
            this.audio.muted = false;
            if (this.audio.paused) {
                this.audio.play().then(() => {
                    this.musicStarted = true;
                    this.musicUnlockedByGesture = true;
                    this.updateAudioButtonIcon(true);
                }).catch(() => {
                    this.updateAudioButtonIcon(false);
                });
            } else {
                this.audio.pause();
                this.updateAudioButtonIcon(false);
            }
        });
    }

    bindGestureAudioFallback() {
        const tryResumeOnGesture = () => {
            if (!this.isActive || !this.audio) return;
            if (!this.audio.paused && !this.audio.muted) return;
            this.audio.muted = false;
            this.audio.play().then(() => {
                this.musicStarted = true;
                this.musicUnlockedByGesture = true;
                this.updateAudioButtonIcon(true);
            }).catch(() => { });
        };

        if (this.canvas) {
            this.canvas.addEventListener('pointerdown', tryResumeOnGesture, { passive: true });
        }
        if (this.joystick && this.joystick.wrap) {
            this.joystick.wrap.addEventListener('pointerdown', tryResumeOnGesture, { passive: true });
        }
    }

    updateAudioButtonIcon(playing) {
        if (!this.audioBtn) return;
        this.audioBtn.textContent = playing ? '♪' : '✕';
    }

    unlockAndPlayMusicFromGiftGate() {
        if (!this.audio) return;
        this.audio.muted = false;
        if (this.audioBtn) {
            this.audioBtn.classList.add('visible');
        }
        this.audio.play().then(() => {
            this.musicStarted = true;
            this.musicUnlockedByGesture = true;
            this.updateAudioButtonIcon(true);
        }).catch(() => {
            this.musicStarted = true;
            this.updateAudioButtonIcon(false);
        });
    }

    startLoopMusic() {
        if (!this.audio) return;
        this.musicStarted = true;
        if (this.audioBtn) {
            this.audioBtn.classList.add('visible');
        }
        this.audio.muted = false;
        if (!this.audio.paused) {
            this.updateAudioButtonIcon(true);
            return;
        }
        this.audio.play().then(() => {
            this.musicUnlockedByGesture = true;
            this.updateAudioButtonIcon(true);
        }).catch(() => {
            this.updateAudioButtonIcon(false);
        });
    }

    stopMusic() {
        if (!this.audio) return;
        this.audio.pause();
        this.audio.currentTime = 0;
        this.musicStarted = false;
        this.musicUnlockedByGesture = false;
        if (this.audioBtn) {
            this.audioBtn.classList.remove('visible');
        }
    }

    handleResize() {
        this.viewWidth = window.innerWidth;
        this.viewHeight = window.innerHeight;
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);

        this.canvas.width = Math.floor(this.viewWidth * this.dpr);
        this.canvas.height = Math.floor(this.viewHeight * this.dpr);
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

        this.snowLayer.resize(this.viewWidth, this.viewHeight);
        this.wishSequence.resize(this.viewWidth, this.viewHeight);
        this.treeLayer.resize(this.viewWidth, this.viewHeight);
        this.pigCharacter.resize(this.viewWidth, this.viewHeight, this.treeLayer.getBounds());
    }

    onWishFinished() {
        if (!this.isActive) return;
        this.startLoopMusic();
        this.phase = 'clearing_snow';
        this.snowFadeStart = performance.now();
    }

    startTreePhase(now = performance.now()) {
        if (!this.isActive) return;
        this.phase = 'tree_forming';
        this.snowLayer.setAlpha(0);
        this.treeLayer.startForming(now);
    }

    onTreeFormed() {
        if (!this.isActive) return;
        this.phase = 'interactive';
        this.pigCharacter.show(this.treeLayer.getBounds());
        this.joystick.setEnabled(true);
    }

    onEnter() {
        this.isActive = true;
        this.phase = 'wish';
        this.handleResize();
        this.snowLayer.setAlpha(1);
        this.treeLayer.reset();
        this.pigCharacter.hide();
        this.joystick.setEnabled(false);
        if (this.audio && !this.audio.paused) {
            this.musicStarted = true;
            if (this.audioBtn) {
                this.audioBtn.classList.add('visible');
            }
            this.updateAudioButtonIcon(true);
        }
        this.wishSequence.start();

        if (!this.animationFrameId) {
            this.loop();
        }
    }

    onLeave() {
        this.isActive = false;
        this.phase = 'idle';
        this.wishSequence.stop();
        this.treeLayer.reset();
        this.pigCharacter.hide();
        this.joystick.setEnabled(false);
        this.stopMusic();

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

        if (this.phase === 'clearing_snow') {
            const elapsed = now - this.snowFadeStart;
            const p = Math.min(1, elapsed / this.snowFadeDuration);
            this.snowLayer.setAlpha(1 - p);
            if (p >= 1) {
                this.startTreePhase(now);
            }
        }

        this.snowLayer.update();
        this.wishSequence.update(now);
        this.treeLayer.update(now);

        const treeBounds = this.treeLayer.getBounds();
        const inputVec = this.phase === 'interactive' ? this.joystick.getVector() : { x: 0, y: 0 };
        this.pigCharacter.update(inputVec, treeBounds);

        this.ctx.clearRect(0, 0, this.viewWidth, this.viewHeight);
        this.snowLayer.render(this.ctx);

        if (this.phase === 'wish') {
            this.wishSequence.render(this.ctx);
        } else {
            const pigBehind = this.pigCharacter.visible && this.pigCharacter.isBehindTree(treeBounds);
            if (pigBehind) {
                this.pigCharacter.render(this.ctx, treeBounds);
                this.treeLayer.render(this.ctx);
            } else {
                this.treeLayer.render(this.ctx);
                this.pigCharacter.render(this.ctx, treeBounds);
            }
        }

        this.animationFrameId = requestAnimationFrame((t) => this.loop(t));
    }
}