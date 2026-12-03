

const MainPageConfig = {
    snow: {
        count: 110,
        minRadius: 1.5,
        maxRadius: 4.2,
        minSpeedY: 0.6,
        maxSpeedY: 1.8,
        windAmp: 0.65,
        color: 'rgba(255, 255, 255, 0.9)'
    },
    wish: {
        segments: [
            'giỏi đấy nếu vào được tận trong này...',
            'thì chắc bạn là bé heo con hoặc là 1 người bạn nào đó đã chơi rất thân với mình từ cấp 2 rùi...',
            'nhưng mà dù sao thì đây cũng là...',
            'an early Merry Christmas to you hihihi'
        ],
        charIntervalMs: 55,
        holdDurationMs: 1750,
        fadeOutDurationMs: 600,
        textColor: '#ffe6ee',
        glowColor: 'rgba(255, 182, 193, 0.45)'
    },
    audio: {
        src: 'assets/audio/main-theme.mp3',
        volume: 0.55,
        loop: true
    },
    tree: {
        buildDurationMs: 3200,
        heightRatio: 0.74,
        maxWidthRatio: 0.68,
        centerXRatio: 0.5,
        baseYRatio: 0.82,
        rotationSpeed: 0.0042,
        fov: 760,
        foliageParticleCount: 9500,
        ornamentParticleCount: 1650,
        starParticleCount: 650,
        ambientParticleCount: 950,
        foliageColors: ['#0d4d2a', '#146b3a', '#1b8a4b', '#199e76', '#26b88b'],
        accentColors: ['#ffd166', '#ffe99e', '#ffffff', '#ffbe3b']
    },
    pig: {
        headLabel: 'Giáng Sinh này cậu chở mình đi chơi đựt hăm',
        labelColor: '#fff0f5',
        labelBgColor: 'rgba(18, 18, 24, 0.78)',
        labelBorderColor: 'rgba(255, 182, 193, 0.48)',
        scratchFrameInterval: 8,
        moveFrameInterval: 5,
        moveSpeed: 3.6,
        baseScaleRatio: 0.15,
        minDepthScale: 0.76,
        maxDepthScale: 1.12,
        scratchImages: [
            'assets/images/pig-scratch-1.jpg',
            'assets/images/pig-scratch-2.jpg',
            'assets/images/pig-scratch-3.jpg'
        ],
        moveRightImages: [
            'assets/images/pig-move-right-1.png',
            'assets/images/pig-move-right-2.png'
        ],
        moveLeftImages: [
            'assets/images/pig-move-left-1.png',
            'assets/images/pig-move-left-2.png'
        ]
    },
    joystick: {
        baseRadius: 41,
        knobRadius: 16,
        maxPull: 23
    }
};