class GeometricArtCreator {
    constructor() {
        this.canvas = document.getElementById('artCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.isDrawing = false;
        this.isViewMode = false;
        this.lastX = 0;
        this.lastY = 0;
        this.hue = 0;
        this.animationId = null;
        this.particles = [];
        
        this.setupCanvas();
        this.setupControls();
        this.setupEventListeners();
    }
    
    setupCanvas() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
    }
    
    resizeCanvas() {
        const container = this.canvas.parentElement;
        // キャンバスの内容を保存
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.canvas.width;
        tempCanvas.height = this.canvas.height;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.drawImage(this.canvas, 0, 0);
        
        // リサイズ
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;
        
        // 内容を復元（サイズが変わった場合でも可能な限り保持）
        if (tempCanvas.width > 0 && tempCanvas.height > 0) {
            this.ctx.drawImage(tempCanvas, 0, 0);
        }
    }
    
    setupControls() {
        this.patternType = document.getElementById('patternType');
        this.colorScheme = document.getElementById('colorScheme');
        this.brushSize = document.getElementById('brushSize');
        this.brushSizeValue = document.getElementById('brushSizeValue');
        this.symmetry = document.getElementById('symmetry');
        this.symmetryValue = document.getElementById('symmetryValue');
        this.modeToggle = document.getElementById('modeToggle');
        this.clearBtn = document.getElementById('clearCanvas');
        this.saveBtn = document.getElementById('saveImage');
        this.viewModeDiv = document.getElementById('viewMode');
        this.modeInfo = document.getElementById('modeInfo');
        this.randomMode = document.getElementById('randomMode');
        
        // ランダムモード用の配列
        this.patterns = ['spiral', 'mandala', 'waves', 'fractal', 'constellation'];
        this.colorSchemes = ['rainbow', 'ocean', 'sunset', 'forest', 'monochrome'];
        
        this.brushSize.addEventListener('input', (e) => {
            this.brushSizeValue.textContent = e.target.value;
        });
        
        this.symmetry.addEventListener('input', (e) => {
            this.symmetryValue.textContent = e.target.value;
        });
        
        this.modeToggle.addEventListener('click', () => this.toggleMode());
        this.clearBtn.addEventListener('click', () => this.clearCanvas());
        this.saveBtn.addEventListener('click', () => this.saveImage());
        
        this.randomMode.addEventListener('change', (e) => {
            this.toggleRandomMode(e.target.checked);
        });
    }
    
    setupEventListeners() {
        this.canvas.addEventListener('mousedown', (e) => this.startDrawing(e));
        this.canvas.addEventListener('mousemove', (e) => this.draw(e));
        this.canvas.addEventListener('mouseup', () => this.stopDrawing());
        this.canvas.addEventListener('mouseout', () => this.stopDrawing());
        
        this.canvas.addEventListener('touchstart', (e) => this.handleTouch(e, 'start'));
        this.canvas.addEventListener('touchmove', (e) => this.handleTouch(e, 'move'));
        this.canvas.addEventListener('touchend', () => this.stopDrawing());
    }
    
    handleTouch(e, type) {
        e.preventDefault();
        const touch = e.touches[0];
        const rect = this.canvas.getBoundingClientRect();
        const mouseEvent = {
            offsetX: touch.clientX - rect.left,
            offsetY: touch.clientY - rect.top
        };
        
        if (type === 'start') {
            this.startDrawing(mouseEvent);
        } else if (type === 'move') {
            this.draw(mouseEvent);
        }
    }
    
    startDrawing(e) {
        if (this.isViewMode) return;
        
        // ランダムモードの場合、クリックごとにパターンとカラーを変更
        if (this.randomMode.checked) {
            this.randomizeSettings();
        }
        
        this.isDrawing = true;
        [this.lastX, this.lastY] = [e.offsetX, e.offsetY];
    }
    
    draw(e) {
        if (this.isViewMode) {
            this.updateViewMode(e.offsetX, e.offsetY);
            return;
        }
        
        if (!this.isDrawing) return;
        
        const currentX = e.offsetX;
        const currentY = e.offsetY;
        
        switch (this.patternType.value) {
            case 'spiral':
                this.drawSpiral(currentX, currentY);
                break;
            case 'mandala':
                this.drawMandala(currentX, currentY);
                break;
            case 'waves':
                this.drawWaves(currentX, currentY);
                break;
            case 'fractal':
                this.drawFractal(currentX, currentY);
                break;
            case 'constellation':
                this.drawConstellation(currentX, currentY);
                break;
        }
        
        [this.lastX, this.lastY] = [currentX, currentY];
    }
    
    stopDrawing() {
        this.isDrawing = false;
    }
    
    drawSpiral(x, y) {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const angle = Math.atan2(y - centerY, x - centerX);
        const distance = Math.sqrt(Math.pow(x - centerX, 2) + Math.pow(y - centerY, 2));
        
        this.ctx.save();
        this.ctx.translate(centerX, centerY);
        
        const symmetryCount = parseInt(this.symmetry.value);
        for (let i = 0; i < symmetryCount; i++) {
            this.ctx.rotate((Math.PI * 2) / symmetryCount);
            
            this.ctx.beginPath();
            this.ctx.strokeStyle = this.getColor(distance);
            this.ctx.lineWidth = parseInt(this.brushSize.value);
            this.ctx.lineCap = 'round';
            this.ctx.globalAlpha = 0.8;
            
            const spiralX = distance * Math.cos(angle + distance * 0.02);
            const spiralY = distance * Math.sin(angle + distance * 0.02);
            
            this.ctx.moveTo(this.lastX - centerX, this.lastY - centerY);
            this.ctx.quadraticCurveTo(
                spiralX * 0.5,
                spiralY * 0.5,
                x - centerX,
                y - centerY
            );
            this.ctx.stroke();
        }
        
        this.ctx.restore();
    }
    
    drawMandala(x, y) {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const symmetryCount = parseInt(this.symmetry.value);
        
        this.ctx.save();
        this.ctx.translate(centerX, centerY);
        
        for (let i = 0; i < symmetryCount; i++) {
            this.ctx.rotate((Math.PI * 2) / symmetryCount);
            
            this.ctx.beginPath();
            this.ctx.strokeStyle = this.getColor(i * 30);
            this.ctx.lineWidth = parseInt(this.brushSize.value);
            this.ctx.lineCap = 'round';
            this.ctx.globalAlpha = 0.6;
            
            this.ctx.moveTo(this.lastX - centerX, this.lastY - centerY);
            this.ctx.lineTo(x - centerX, y - centerY);
            this.ctx.stroke();
            
            this.ctx.beginPath();
            this.ctx.moveTo(-(this.lastX - centerX), this.lastY - centerY);
            this.ctx.lineTo(-(x - centerX), y - centerY);
            this.ctx.stroke();
        }
        
        this.ctx.restore();
    }
    
    drawWaves(x, y) {
        const amplitude = parseInt(this.brushSize.value) * 2;
        const frequency = 0.05;
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        
        this.ctx.save();
        this.ctx.translate(centerX, centerY);
        
        const symmetryCount = parseInt(this.symmetry.value);
        for (let i = 0; i < symmetryCount; i++) {
            this.ctx.rotate((Math.PI * 2) / symmetryCount);
            
            this.ctx.beginPath();
            this.ctx.strokeStyle = this.getColor(x + y);
            this.ctx.lineWidth = parseInt(this.brushSize.value);
            this.ctx.lineCap = 'round';
            this.ctx.globalAlpha = 0.5;
            
            const waveX = x - centerX + Math.sin(y * frequency) * amplitude;
            const waveY = y - centerY + Math.cos(x * frequency) * amplitude;
            
            this.ctx.moveTo(this.lastX - centerX, this.lastY - centerY);
            this.ctx.bezierCurveTo(
                waveX * 0.5, waveY * 0.5,
                waveX * 0.8, waveY * 0.8,
                waveX, waveY
            );
            this.ctx.stroke();
        }
        
        this.ctx.restore();
    }
    
    drawFractal(x, y) {
        const depth = 3;
        const scale = parseInt(this.brushSize.value) / 10;
        
        this.drawFractalBranch(x, y, this.lastX, this.lastY, depth, scale);
    }
    
    drawFractalBranch(x1, y1, x2, y2, depth, scale) {
        if (depth <= 0) return;
        
        this.ctx.beginPath();
        this.ctx.strokeStyle = this.getColor(depth * 60);
        this.ctx.lineWidth = depth * 2;
        this.ctx.globalAlpha = 0.6;
        this.ctx.moveTo(x1, y1);
        this.ctx.lineTo(x2, y2);
        this.ctx.stroke();
        
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const length = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2)) * 0.7;
        
        const leftAngle = angle - Math.PI / 6;
        const rightAngle = angle + Math.PI / 6;
        
        const leftX = x2 + Math.cos(leftAngle) * length * scale;
        const leftY = y2 + Math.sin(leftAngle) * length * scale;
        const rightX = x2 + Math.cos(rightAngle) * length * scale;
        const rightY = y2 + Math.sin(rightAngle) * length * scale;
        
        this.drawFractalBranch(x2, y2, leftX, leftY, depth - 1, scale * 0.8);
        this.drawFractalBranch(x2, y2, rightX, rightY, depth - 1, scale * 0.8);
    }
    
    drawConstellation(x, y) {
        const radius = parseInt(this.brushSize.value);
        
        this.ctx.beginPath();
        this.ctx.fillStyle = this.getColor(x + y);
        this.ctx.globalAlpha = 0.9;
        this.ctx.arc(x, y, radius / 2, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.beginPath();
        this.ctx.strokeStyle = this.getColor(x + y);
        this.ctx.lineWidth = 1;
        this.ctx.globalAlpha = 0.3;
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(x, y);
        this.ctx.stroke();
        
        const starPoints = 5;
        const outerRadius = radius;
        const innerRadius = radius / 2;
        
        this.ctx.beginPath();
        this.ctx.fillStyle = this.getColor(x + y + 180);
        this.ctx.globalAlpha = 0.6;
        
        for (let i = 0; i < starPoints * 2; i++) {
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            const angle = (i * Math.PI) / starPoints;
            const starX = x + Math.cos(angle) * radius;
            const starY = y + Math.sin(angle) * radius;
            
            if (i === 0) {
                this.ctx.moveTo(starX, starY);
            } else {
                this.ctx.lineTo(starX, starY);
            }
        }
        
        this.ctx.closePath();
        this.ctx.fill();
    }
    
    getColor(offset = 0) {
        const scheme = this.colorScheme.value;
        const hueOffset = offset || 0;
        
        switch (scheme) {
            case 'rainbow':
                this.hue = (this.hue + 2) % 360;
                return `hsl(${this.hue + hueOffset}, 70%, 50%)`;
            case 'ocean':
                const blueHue = 180 + (hueOffset % 60);
                return `hsl(${blueHue}, 70%, 50%)`;
            case 'sunset':
                const sunsetHue = (hueOffset % 60);
                return `hsl(${sunsetHue}, 80%, 60%)`;
            case 'forest':
                const greenHue = 120 + (hueOffset % 40);
                return `hsl(${greenHue}, 60%, 40%)`;
            case 'monochrome':
                const brightness = 20 + (hueOffset % 60);
                return `hsl(0, 0%, ${brightness}%)`;
            default:
                return '#000000';
        }
    }
    
    toggleMode() {
        this.isViewMode = !this.isViewMode;
        
        if (this.isViewMode) {
            // 鑑賞モードに入る前に、現在の絵を保存（既に保存済みの場合は更新）
            if (!this.savedCanvas) {
                this.savedCanvas = document.createElement('canvas');
            }
            this.savedCanvas.width = this.canvas.width;
            this.savedCanvas.height = this.canvas.height;
            const savedCtx = this.savedCanvas.getContext('2d');
            savedCtx.clearRect(0, 0, this.savedCanvas.width, this.savedCanvas.height);
            savedCtx.drawImage(this.canvas, 0, 0);
            
            this.modeToggle.textContent = '作成モードへ';
            this.viewModeDiv.classList.remove('hidden');
            this.modeInfo.textContent = '鑑賞モード: マウスを動かすとアニメーション効果';
            this.canvas.style.cursor = 'move';
            this.startViewModeAnimation();
            
            this.patternType.disabled = true;
            this.colorScheme.disabled = true;
            this.brushSize.disabled = true;
            this.symmetry.disabled = true;
            this.clearBtn.disabled = true;
            this.randomMode.disabled = true;
        } else {
            this.modeToggle.textContent = '鑑賞モードへ';
            this.viewModeDiv.classList.add('hidden');
            this.modeInfo.textContent = '作成モード: マウスをドラッグして描画';
            this.canvas.style.cursor = 'crosshair';
            this.stopViewModeAnimation();
            
            this.patternType.disabled = false;
            this.colorScheme.disabled = false;
            this.brushSize.disabled = false;
            this.symmetry.disabled = false;
            this.clearBtn.disabled = false;
            this.randomMode.disabled = false;
            
            // ランダムモードの状態を確認して再適用
            if (this.randomMode.checked) {
                this.toggleRandomMode(true);
            }
        }
    }
    
    startViewModeAnimation() {
        // パーティクル用の別レイヤーを作成（毎回新しく作成）
        this.particleCanvas = document.createElement('canvas');
        this.particleCanvas.width = this.canvas.width;
        this.particleCanvas.height = this.canvas.height;
        this.particleCtx = this.particleCanvas.getContext('2d');
        // 初期状態を透明にする
        this.particleCtx.clearRect(0, 0, this.particleCanvas.width, this.particleCanvas.height);
        
        const animate = () => {
            if (!this.isViewMode) return;
            
            // パーティクルレイヤーを徐々にフェード（透明度を上げてフェード）
            this.particleCtx.globalCompositeOperation = 'destination-out';
            this.particleCtx.fillStyle = 'rgba(0, 0, 0, 0.05)';
            this.particleCtx.fillRect(0, 0, this.particleCanvas.width, this.particleCanvas.height);
            this.particleCtx.globalCompositeOperation = 'source-over';
            
            // パーティクルを描画
            this.particles.forEach((particle, index) => {
                particle.x += particle.vx;
                particle.y += particle.vy;
                particle.life -= 0.02;
                
                if (particle.life <= 0 || 
                    particle.x < 0 || particle.x > this.canvas.width ||
                    particle.y < 0 || particle.y > this.canvas.height) {
                    this.particles.splice(index, 1);
                }
                
                this.particleCtx.beginPath();
                this.particleCtx.fillStyle = `hsla(${particle.hue}, 80%, 60%, ${particle.life})`;
                this.particleCtx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                this.particleCtx.fill();
            });
            
            // メインキャンバスをクリアして元の絵を描画
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.drawImage(this.savedCanvas, 0, 0);
            
            // パーティクルレイヤーを重ねる（加算合成で明るく）
            this.ctx.globalCompositeOperation = 'lighter';
            this.ctx.drawImage(this.particleCanvas, 0, 0);
            this.ctx.globalCompositeOperation = 'source-over';
            
            this.animationId = requestAnimationFrame(animate);
        };
        
        animate();
    }
    
    stopViewModeAnimation() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        this.particles = [];
        
        // 保存していた元の絵を復元
        if (this.savedCanvas) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.drawImage(this.savedCanvas, 0, 0);
            // キャンバスは保持しておく（削除しない）
        }
        
        // パーティクルキャンバスのみクリア
        this.particleCanvas = null;
        this.particleCtx = null;
    }
    
    updateViewMode(x, y) {
        for (let i = 0; i < 3; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                size: Math.random() * 5 + 2,
                hue: Math.random() * 360,
                life: 1
            });
        }
    }
    
    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.particles = [];
        this.hue = 0;
        // 保存されたキャンバスもクリア
        if (this.savedCanvas) {
            const savedCtx = this.savedCanvas.getContext('2d');
            savedCtx.clearRect(0, 0, this.savedCanvas.width, this.savedCanvas.height);
        }
    }
    
    saveImage() {
        const link = document.createElement('a');
        link.download = `geometric-art-${Date.now()}.png`;
        link.href = this.canvas.toDataURL();
        link.click();
    }
    
    toggleRandomMode(enabled) {
        // パターンとカラーの選択を無効化/有効化
        const patternGroup = this.patternType.parentElement;
        const colorGroup = this.colorScheme.parentElement;
        
        if (enabled) {
            patternGroup.classList.add('disabled');
            colorGroup.classList.add('disabled');
            this.modeInfo.textContent = '作成モード: クリックごとにランダムなパターンで描画';
        } else {
            patternGroup.classList.remove('disabled');
            colorGroup.classList.remove('disabled');
            this.modeInfo.textContent = '作成モード: マウスをドラッグして描画';
        }
    }
    
    randomizeSettings() {
        // ランダムにパターンを選択
        const randomPattern = this.patterns[Math.floor(Math.random() * this.patterns.length)];
        const randomColor = this.colorSchemes[Math.floor(Math.random() * this.colorSchemes.length)];
        
        // セレクトボックスの値を更新
        this.patternType.value = randomPattern;
        this.colorScheme.value = randomColor;
        
        // ブラシサイズと対称性もランダムに変更（オプション）
        const randomBrushSize = Math.floor(Math.random() * 30) + 5; // 5-35
        const randomSymmetry = Math.floor(Math.random() * 8) + 3; // 3-10
        
        this.brushSize.value = randomBrushSize;
        this.brushSizeValue.textContent = randomBrushSize;
        this.symmetry.value = randomSymmetry;
        this.symmetryValue.textContent = randomSymmetry;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new GeometricArtCreator();
});