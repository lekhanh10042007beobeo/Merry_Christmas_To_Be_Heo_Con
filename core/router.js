
class SceneRouter {
    constructor(options = {}) {
        this.scenes = new Map();
        this.currentScene = null;
        this.isUnlocked = Boolean(options.isUnlocked);
        this.isGiftUnlocked = Boolean(options.isGiftUnlocked);
        this.fallbackScene = options.fallbackScene || 'lock';
    }

    setUnlocked(unlocked) {
        this.isUnlocked = Boolean(unlocked);
    }

    setGiftUnlocked(unlocked) {
        this.isGiftUnlocked = Boolean(unlocked);
    }

    register(name, element, controller = null, options = {}) {
        this.scenes.set(name, {
            element,
            controller,
            requiresUnlock: Boolean(options.requiresUnlock),
            requiresGiftUnlock: Boolean(options.requiresGiftUnlock)
        });
    }

    goTo(name) {
        let targetName = name;
        const target = this.scenes.get(targetName);
        if (!target) return false;

        if (target.requiresUnlock && !this.isUnlocked) {
            targetName = this.fallbackScene;
        } else if (target.requiresGiftUnlock && !this.isGiftUnlocked) {
            targetName = 'gift-gate';
        }

        const next = this.scenes.get(targetName);
        if (!next) return false;

        if (this.currentScene && this.currentScene !== targetName) {
            const prev = this.scenes.get(this.currentScene);
            if (prev) {
                if (prev.element) {
                    prev.element.classList.remove('active');
                }
                if (prev.controller && typeof prev.controller.onLeave === 'function') {
                    prev.controller.onLeave();
                }
            }
        }

        this.currentScene = targetName;

        if (next.element) {
            next.element.classList.add('active');
        }
        if (next.controller && typeof next.controller.onEnter === 'function') {
            next.controller.onEnter();
        }

        return true;
    }
}