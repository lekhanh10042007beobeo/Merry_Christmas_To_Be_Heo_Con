
class BackgroundRemover {
    constructor(thresholdMin = 195, maxSaturation = 18) {
        this.thresholdMin = thresholdMin;
        this.maxSaturation = maxSaturation;
    }

    removeCheckerboard(img) {
        const offscreen = document.createElement('canvas');
        offscreen.width = img.width;
        offscreen.height = img.height;
        const ctx = offscreen.getContext('2d');

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, offscreen.width, offscreen.height);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            const max = Math.max(r, g, b);
            const min = Math.min(r, g, b);
            const saturation = max - min;

            if (min > this.thresholdMin && saturation < this.maxSaturation) {
                data[i + 3] = 0;
            }
        }

        ctx.putImageData(imageData, 0, 0);
        return offscreen;
    }
}