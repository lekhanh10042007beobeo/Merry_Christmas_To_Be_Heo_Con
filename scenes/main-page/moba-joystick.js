class MobaJoystickController {
    constructor(wrapId, knobId, options = {}) {
        this.wrapEl = document.getElementById(wrapId);
        this.knobEl = document.getElementById(knobId);
        this.maxPull = options.maxPull ?? 34;

        this.activePointerId = null;
        this.centerX = 0;
        this.centerY = 0;
        this.vector = { x: 0, y: 0 };
        this.keys = new Set();

        this.bindEvents();
    }

    setEnabled(enabled) {
        if (!this.wrapEl) return;
        this.wrapEl.classList.toggle('active', Boolean(enabled));
        if (!enabled) {
            this.resetStick();
        }
    }

    resetStick() {
        this.activePointerId = null;
        this.vector.x = 0;
        this.vector.y = 0;
        if (this.knobEl) {
            this.knobEl.style.transform = 'translate(0px, 0px)';
        }
    }

    updateFromPointer(clientX, clientY) {
        const dx = clientX - this.centerX;
        const dy = clientY - this.centerY;
        const dist = Math.hypot(dx, dy);
        const clampedDist = Math.min(dist, this.maxPull);
        const angle = Math.atan2(dy, dx);

        const knobX = dist > 0.001 ? Math.cos(angle) * clampedDist : 0;
        const knobY = dist > 0.001 ? Math.sin(angle) * clampedDist : 0;

        if (this.knobEl) {
            this.knobEl.style.transform = `translate(${knobX.toFixed(1)}px, ${knobY.toFixed(1)}px)`;
        }

        if (dist < 4) {
            this.vector.x = 0;
            this.vector.y = 0;
        } else {
            this.vector.x = knobX / this.maxPull;
            this.vector.y = knobY / this.maxPull;
        }
    }

    bindEvents() {
        if (this.wrapEl) {
            this.wrapEl.addEventListener('pointerdown', (e) => {
                if (!this.wrapEl.classList.contains('active')) return;
                e.preventDefault();
                const rect = this.wrapEl.getBoundingClientRect();
                this.activePointerId = e.pointerId;
                this.centerX = rect.left + rect.width / 2;
                this.centerY = rect.top + rect.height / 2;
                this.wrapEl.setPointerCapture(e.pointerId);
                this.updateFromPointer(e.clientX, e.clientY);
            });

            this.wrapEl.addEventListener('pointermove', (e) => {
                if (e.pointerId !== this.activePointerId) return;
                e.preventDefault();
                this.updateFromPointer(e.clientX, e.clientY);
            });

            const release = (e) => {
                if (e.pointerId !== this.activePointerId) return;
                this.resetStick();
            };

            this.wrapEl.addEventListener('pointerup', release);
            this.wrapEl.addEventListener('pointercancel', release);
        }

        window.addEventListener('keydown', (e) => {
            if (!this.wrapEl || !this.wrapEl.classList.contains('active')) return;
            const k = e.key.toLowerCase();
            if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
                this.keys.add(k);
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys.delete(e.key.toLowerCase());
        });
    }

    getVector() {
        if (this.activePointerId !== null) {
            return this.vector;
        }

        let kx = 0;
        let ky = 0;
        if (this.keys.has('arrowleft') || this.keys.has('a')) kx -= 1;
        if (this.keys.has('arrowright') || this.keys.has('d')) kx += 1;
        if (this.keys.has('arrowup') || this.keys.has('w')) ky -= 1;
        if (this.keys.has('arrowdown') || this.keys.has('s')) ky += 1;

        if (kx === 0 && ky === 0) {
            return { x: 0, y: 0 };
        }
        const len = Math.hypot(kx, ky);
        return { x: kx / len, y: ky / len };
    }
}