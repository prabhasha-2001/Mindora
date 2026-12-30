import Phaser from 'phaser';

export interface SceneCallbacks {
  onStatsChange: (stats: { stars: number; totalStars: number; shapesMatched: number; message: string }) => void;
  onComplete: () => void;
}

interface StarSprite extends Phaser.GameObjects.Container {
  collected?: boolean;
}

export class MindoraPlayScene extends Phaser.Scene {
  private callbacks: SceneCallbacks;
  private mascot!: Phaser.GameObjects.Container;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd?: Record<string, Phaser.Input.Keyboard.Key>;
  private stars: StarSprite[] = [];
  private starCount = 0;
  private totalStars = 5;
  private shapesMatched = 0;
  private targetZone!: Phaser.GameObjects.Arc;
  private gemMatched = false;
  private swipeStart: { x: number; y: number } | null = null;
  private mascotTarget: { x: number; y: number } | null = null;

  constructor(callbacks: SceneCallbacks) {
    super('MindoraPlayScene');
    this.callbacks = callbacks;
  }

  create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.starCount = 0;
    this.shapesMatched = 0;
    this.gemMatched = false;
    this.stars = [];
    this.mascotTarget = null;

    // Pastel sky & rolling hills
    const sky = this.add.graphics();
    sky.fillGradientStyle(0xcfe9ff, 0xcfe9ff, 0xfff8eb, 0xf3eeff, 1);
    sky.fillRect(0, 0, w, h);

    // Soft clouds
    this.drawCloud(w * 0.18, h * 0.18, 1);
    this.drawCloud(w * 0.78, h * 0.14, 0.85);

    // Meadow hills
    const hillBack = this.add.graphics();
    hillBack.fillStyle(0xa7f3d0, 1);
    hillBack.fillEllipse(w * 0.25, h * 0.96, w * 0.9, h * 0.45);
    hillBack.fillStyle(0x6ee7b7, 1);
    hillBack.fillEllipse(w * 0.78, h * 0.98, w * 0.85, h * 0.42);

    // Matching portal ring (drag target)
    const targetX = w * 0.78;
    const targetY = h * 0.64;
    this.targetZone = this.add.circle(targetX, targetY, 44, 0x7c5cfa, 0.16);
    this.targetZone.setStrokeStyle(4, 0x7c5cfa, 0.9);
    this.add
      .text(targetX, targetY + 60, 'Drop Star Gem', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#2d225a',
      })
      .setOrigin(0.5);

    // Draggable star gem
    this.createDraggableGem(w * 0.24, h * 0.68, targetX, targetY);

    // Collectible floating stars
    const positions = [
      { x: w * 0.26, y: h * 0.34 },
      { x: w * 0.42, y: h * 0.24 },
      { x: w * 0.56, y: h * 0.38 },
      { x: w * 0.72, y: h * 0.30 },
      { x: w * 0.52, y: h * 0.64 },
    ];
    positions.forEach((pos, idx) => this.spawnStar(pos.x, pos.y, idx));

    // Cute mascot explorer
    this.mascot = this.createMascot(w * 0.48, h * 0.74);

    // Input: keyboard (Arrows + WASD + Space)
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = this.input.keyboard.addKeys('W,A,S,D') as Record<string, Phaser.Input.Keyboard.Key>;
      this.input.keyboard.on('keydown-SPACE', () => this.mascotHop());
      this.input.keyboard.on('keydown-ENTER', () => this.mascotHop());
    }

    // Input: tap/click ground or swipe gesture
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
      if (currentlyOver.length > 0) return;
      this.swipeStart = { x: pointer.x, y: pointer.y };
      this.mascotTarget = { x: Phaser.Math.Clamp(pointer.x, 42, w - 42), y: Phaser.Math.Clamp(pointer.y, 60, h - 46) };
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.swipeStart) return;
      const dx = pointer.x - this.swipeStart.x;
      const dy = pointer.y - this.swipeStart.y;
      if (Math.hypot(dx, dy) > 36) {
        this.mascotTarget = {
          x: Phaser.Math.Clamp(this.mascot.x + dx * 0.9, 42, w - 42),
          y: Phaser.Math.Clamp(this.mascot.y + dy * 0.9, 60, h - 46),
        };
      }
      this.swipeStart = null;
    });

    this.emitStats('Tap stars, drag the gem, or use Arrow / WASD keys!');
  }

  update(_time: number, delta: number): void {
    const dt = delta / 1000;
    const speed = 250;
    let vx = 0;
    let vy = 0;

    if (this.cursors?.left?.isDown || this.wasd?.A?.isDown) vx -= 1;
    if (this.cursors?.right?.isDown || this.wasd?.D?.isDown) vx += 1;
    if (this.cursors?.up?.isDown || this.wasd?.W?.isDown) vy -= 1;
    if (this.cursors?.down?.isDown || this.wasd?.S?.isDown) vy += 1;

    if (vx !== 0 || vy !== 0) {
      this.mascotTarget = null;
      const mag = Math.hypot(vx, vy);
      this.mascot.x = Phaser.Math.Clamp(this.mascot.x + (vx / mag) * speed * dt, 42, this.scale.width - 42);
      this.mascot.y = Phaser.Math.Clamp(this.mascot.y + (vy / mag) * speed * dt, 60, this.scale.height - 46);
    } else if (this.mascotTarget) {
      const dx = this.mascotTarget.x - this.mascot.x;
      const dy = this.mascotTarget.y - this.mascot.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        const step = Math.min(dist, speed * dt);
        this.mascot.x += (dx / dist) * step;
        this.mascot.y += (dy / dist) * step;
      } else {
        this.mascotTarget = null;
      }
    }

    // Collect stars when mascot touches them
    for (const star of this.stars) {
      if (star.collected) continue;
      if (Phaser.Math.Distance.Between(this.mascot.x, this.mascot.y, star.x, star.y) < 52) {
        this.collectStar(star);
      }
    }
  }

  private drawCloud(x: number, y: number, scale: number): void {
    const cloud = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 0.88);
    g.fillCircle(-24, 6, 20);
    g.fillCircle(0, -4, 26);
    g.fillCircle(26, 6, 19);
    cloud.add(g);
    cloud.setScale(scale);
    this.tweens.add({
      targets: cloud,
      x: x + 28,
      duration: 5000 + Math.random() * 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private createMascot(x: number, y: number): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    // Shadow
    g.fillStyle(0x2d225a, 0.12);
    g.fillEllipse(0, 32, 48, 12);
    // Ears
    g.fillStyle(0xff8a5b, 1);
    g.fillTriangle(-24, -8, -28, -36, -6, -18);
    g.fillTriangle(24, -8, 28, -36, 6, -18);
    g.fillStyle(0xffe0cc, 1);
    g.fillTriangle(-20, -10, -23, -29, -10, -18);
    g.fillTriangle(20, -10, 23, -29, 10, -18);
    // Head
    g.fillStyle(0xff9f68, 1);
    g.fillEllipse(0, 0, 56, 48);
    // Muzzle
    g.fillStyle(0xfff5eb, 1);
    g.fillEllipse(0, 9, 46, 26);
    // Eyes
    g.fillStyle(0x2d225a, 1);
    g.fillCircle(-11, -2, 5.2);
    g.fillCircle(11, -2, 5.2);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(-12.5, -4, 1.8);
    g.fillCircle(9.5, -4, 1.8);
    // Nose & blush
    g.fillStyle(0x2d225a, 1);
    g.fillEllipse(0, 6, 6.5, 4.5);
    g.fillStyle(0xf472b6, 0.45);
    g.fillEllipse(-19, 8, 9, 5);
    g.fillEllipse(19, 8, 9, 5);
    c.add(g);
    c.setSize(60, 60);
    return c;
  }

  private spawnStar(x: number, y: number, idx: number): void {
    const star = this.add.container(x, y) as StarSprite;
    const g = this.add.graphics();
    g.fillStyle(0xfbbf24, 1);
    g.lineStyle(2.5, 0xffffff, 1);
    const pts: Phaser.Math.Vector2[] = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 22 : 10;
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      pts.push(new Phaser.Math.Vector2(Math.cos(angle) * r, Math.sin(angle) * r));
    }
    g.fillPoints(pts, true);
    g.strokePoints(pts, true);
    star.add(g);
    star.setSize(52, 52);
    star.setInteractive({ useHandCursor: true });
    star.on('pointerdown', () => this.collectStar(star));

    this.tweens.add({
      targets: star,
      y: y - 10,
      duration: 1400 + idx * 140,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.stars.push(star);
  }

  private collectStar(star: StarSprite): void {
    if (star.collected) return;
    star.collected = true;
    this.starCount += 1;
    this.spawnBurst(star.x, star.y, 0xfbbf24);
    this.tweens.add({
      targets: star,
      scale: 1.5,
      alpha: 0,
      duration: 280,
      onComplete: () => star.destroy(),
    });
    this.mascotHop();
    this.emitStats(`Awesome! You collected ${this.starCount} of ${this.totalStars} stars.`);
    this.checkWin();
  }

  private createDraggableGem(startX: number, startY: number, targetX: number, targetY: number): Phaser.GameObjects.Container {
    const gem = this.add.container(startX, startY);
    const g = this.add.graphics();
    g.fillStyle(0x7c5cfa, 1);
    g.lineStyle(3, 0xffffff, 1);
    g.fillRoundedRect(-26, -26, 52, 52, 16);
    g.strokeRoundedRect(-26, -26, 52, 52, 16);
    g.fillStyle(0xfde047, 1);
    g.fillCircle(0, 0, 11);
    gem.add(g);
    gem.setSize(62, 62);
    gem.setInteractive({ draggable: true, useHandCursor: true });
    this.input.setDraggable(gem);

    gem.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      if (this.gemMatched) return;
      gem.x = Phaser.Math.Clamp(dragX, 34, this.scale.width - 34);
      gem.y = Phaser.Math.Clamp(dragY, 34, this.scale.height - 34);
    });

    gem.on('dragend', () => {
      if (this.gemMatched) return;
      if (Phaser.Math.Distance.Between(gem.x, gem.y, targetX, targetY) < 62) {
        this.gemMatched = true;
        this.shapesMatched = 1;
        this.tweens.add({ targets: gem, x: targetX, y: targetY, scale: 1.05, duration: 220, ease: 'Back.easeOut' });
        this.targetZone.setFillStyle(0x34d399, 0.3);
        this.targetZone.setStrokeStyle(4, 0x059669, 1);
        this.spawnBurst(targetX, targetY, 0x34d399);
        this.emitStats('Nice match! The Star Gem snapped into the portal!');
        this.checkWin();
      } else {
        this.tweens.add({ targets: gem, x: startX, y: startY, duration: 260, ease: 'Sine.easeOut' });
      }
    });

    return gem;
  }

  private mascotHop(): void {
    this.tweens.add({
      targets: this.mascot,
      scaleY: 1.15,
      scaleX: 0.9,
      duration: 120,
      yoyo: true,
    });
  }

  private spawnBurst(x: number, y: number, color: number): void {
    for (let i = 0; i < 8; i++) {
      const dot = this.add.circle(x, y, 5, color, 1);
      const angle = (Math.PI * 2 * i) / 8;
      this.tweens.add({
        targets: dot,
        x: x + Math.cos(angle) * 44,
        y: y + Math.sin(angle) * 44,
        alpha: 0,
        scale: 0.4,
        duration: 420,
        onComplete: () => dot.destroy(),
      });
    }
  }

  private emitStats(message: string): void {
    this.callbacks.onStatsChange({
      stars: this.starCount,
      totalStars: this.totalStars,
      shapesMatched: this.shapesMatched,
      message,
    });
  }

  private checkWin(): void {
    if (this.starCount >= this.totalStars && this.gemMatched) {
      this.emitStats('Woohoo! You cleared the Happy Forest Playground!');
      this.callbacks.onComplete();
    }
  }
}
