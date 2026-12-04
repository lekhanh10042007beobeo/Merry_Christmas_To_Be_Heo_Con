// class GiftGateScene {
//     constructor(router, config = {}) {
//         this.router = router;
//         this.accessCode = String(config.accessCode ?? '').slice(0, 4);
//         this.passwordHint = config.passwordHint ?? '';
//         this.unlockedScene = config.unlockedScene ?? 'main';
//         this.storageKey = config.storageKey ?? 'gift_unlocked_session';
//         this.persistUnlock = Boolean(config.persistUnlockInSession);
//         this.wrongMessage = config.wrongPasswordMessage ?? 'Mật mã quà chưa đúng';
//         this.pinLength = 4;
//         this.currentPin = '';

//         this.dotsContainer = document.getElementById('gift-pin-dots');
//         this.dots = Array.from(document.querySelectorAll('.gift-pin-dot'));
//         this.hintEl = document.getElementById('gift-gate-hint-msg');
//         this.errorEl = document.getElementById('gift-gate-error-msg');
//         this.keypadEl = document.getElementById('gift-keypad-grid');

//         this.applyHint();
//         this.bindEvents();
//         this.renderDots();
//     }

//     applyHint() {
//         if (!this.hintEl) return;
//         this.hintEl.textContent = this.passwordHint;
//         this.hintEl.style.display = this.passwordHint ? '' : 'none';
//     }

//     bindEvents() {
//         if (this.keypadEl) {
//             this.keypadEl.addEventListener('click', (event) => {
//                 const btn = event.target.closest('[data-gift-key]');
//                 if (!btn) return;
//                 const action = btn.dataset.giftKey;
//                 if (action === 'clear') {
//                     this.deleteDigit();
//                 } else if (/^\d$/.test(action)) {
//                     this.appendDigit(action);
//                 }
//             });
//         }

//         window.addEventListener('keydown', (event) => {
//             if (!this.router || this.router.currentScene !== 'gift-gate') return;
//             if (/^\d$/.test(event.key)) {
//                 this.appendDigit(event.key);
//             } else if (event.key === 'Backspace') {
//                 this.deleteDigit();
//             } else if (event.key === 'Escape') {
//                 this.resetPin();
//             }
//         });
//     }

//     appendDigit(digit) {
//         if (this.currentPin.length >= this.pinLength) return;
//         if (this.errorEl) {
//             this.errorEl.textContent = '';
//         }
//         this.currentPin += digit;
//         this.renderDots();

//         if (this.currentPin.length === this.pinLength) {
//             setTimeout(() => this.verify(), 110);
//         }
//     }

//     deleteDigit() {
//         if (this.currentPin.length === 0) return;
//         this.currentPin = this.currentPin.slice(0, -1);
//         if (this.errorEl) {
//             this.errorEl.textContent = '';
//         }
//         this.renderDots();
//     }

//     resetPin() {
//         this.currentPin = '';
//         this.renderDots();
//     }

//     renderDots() {
//         this.dots.forEach((dot, idx) => {
//             dot.classList.toggle('filled', idx < this.currentPin.length);
//         });
//     }

//     verify() {
//         if (this.currentPin === this.accessCode) {
//             if (this.persistUnlock && this.storageKey) {
//                 sessionStorage.setItem(this.storageKey, '1');
//             }
//             this.resetPin();
//             if (this.errorEl) {
//                 this.errorEl.textContent = '';
//             }
//             if (this.router && typeof this.router.setGiftUnlocked === 'function') {
//                 this.router.setGiftUnlocked(true);
//             }
//             this.router.goTo(this.unlockedScene);
//         } else {
//             this.showError();
//         }
//     }

//     showError() {
//         if (this.errorEl) {
//             this.errorEl.textContent = this.wrongMessage;
//         }
//         if (this.dotsContainer) {
//             this.dotsContainer.classList.remove('shake');
//             void this.dotsContainer.offsetWidth;
//             this.dotsContainer.classList.add('shake');
//         }
//         setTimeout(() => {
//             this.resetPin();
//         }, 260);
//     }

//     onEnter() {
//         this.resetPin();
//         this.applyHint();
//         if (this.errorEl) {
//             this.errorEl.textContent = '';
//         }
//     }

//     onLeave() {
//         this.resetPin();
//     }
// }



class GiftGateScene {
    constructor(router, config = {}) {
        this.router = router;
        this.accessCode = String(config.accessCode ?? '').slice(0, 4);
        this.passwordHint = config.passwordHint ?? '';
        this.unlockedScene = config.unlockedScene ?? 'main';
        this.storageKey = config.storageKey ?? 'gift_unlocked_session';
        this.persistUnlock = Boolean(config.persistUnlockInSession);
        this.wrongMessage = config.wrongPasswordMessage ?? 'Mật mã quà chưa đúng';
        this.pinLength = 4;
        this.currentPin = '';

        this.dotsContainer = document.getElementById('gift-pin-dots');
        this.dots = Array.from(document.querySelectorAll('.gift-pin-dot'));
        this.hintEl = document.getElementById('gift-gate-hint-msg');
        this.errorEl = document.getElementById('gift-gate-error-msg');
        this.keypadEl = document.getElementById('gift-keypad-grid');

        this.applyHint();
        this.bindEvents();
        this.renderDots();
    }

    applyHint() {
        if (!this.hintEl) return;
        this.hintEl.textContent = this.passwordHint;
        this.hintEl.style.display = this.passwordHint ? '' : 'none';
    }

    bindEvents() {
        if (this.keypadEl) {
            this.keypadEl.addEventListener('click', (event) => {
                const btn = event.target.closest('[data-gift-key]');
                if (!btn) return;
                const action = btn.dataset.giftKey;
                if (action === 'clear') {
                    this.deleteDigit();
                } else if (/^\d$/.test(action)) {
                    this.appendDigit(action);
                }
            });
        }

        window.addEventListener('keydown', (event) => {
            if (!this.router || this.router.currentScene !== 'gift-gate') return;
            if (/^\d$/.test(event.key)) {
                this.appendDigit(event.key);
            } else if (event.key === 'Backspace') {
                this.deleteDigit();
            } else if (event.key === 'Escape') {
                this.resetPin();
            }
        });
    }

    appendDigit(digit) {
        if (this.currentPin.length >= this.pinLength) return;
        if (this.errorEl) {
            this.errorEl.textContent = '';
        }
        this.currentPin += digit;
        this.renderDots();

        if (this.currentPin.length === this.pinLength) {
            setTimeout(() => this.verify(), 110);
        }
    }

    deleteDigit() {
        if (this.currentPin.length === 0) return;
        this.currentPin = this.currentPin.slice(0, -1);
        if (this.errorEl) {
            this.errorEl.textContent = '';
        }
        this.renderDots();
    }

    resetPin() {
        this.currentPin = '';
        this.renderDots();
    }

    renderDots() {
        this.dots.forEach((dot, idx) => {
            dot.classList.toggle('filled', idx < this.currentPin.length);
        });
    }

    triggerTargetSceneMusic() {
        if (!this.router || !this.router.scenes) return;
        const targetEntry = this.router.scenes.get(this.unlockedScene);
        const targetController = targetEntry && targetEntry.controller;
        if (targetController && typeof targetController.unlockAndPlayMusicFromGiftGate === 'function') {
            targetController.unlockAndPlayMusicFromGiftGate();
        }
    }

    verify() {
        if (this.currentPin === this.accessCode) {
            this.triggerTargetSceneMusic();
            if (this.persistUnlock && this.storageKey) {
                sessionStorage.setItem(this.storageKey, '1');
            }
            this.resetPin();
            if (this.errorEl) {
                this.errorEl.textContent = '';
            }
            if (this.router && typeof this.router.setGiftUnlocked === 'function') {
                this.router.setGiftUnlocked(true);
            }
            this.router.goTo(this.unlockedScene);
        } else {
            this.showError();
        }
    }

    showError() {
        if (this.errorEl) {
            this.errorEl.textContent = this.wrongMessage;
        }
        if (this.dotsContainer) {
            this.dotsContainer.classList.remove('shake');
            void this.dotsContainer.offsetWidth;
            this.dotsContainer.classList.add('shake');
        }
        setTimeout(() => {
            this.resetPin();
        }, 260);
    }

    onEnter() {
        this.resetPin();
        this.applyHint();
        if (this.errorEl) {
            this.errorEl.textContent = '';
        }
    }

    onLeave() {
        this.resetPin();
    }
}