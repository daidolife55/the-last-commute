import Phaser from 'phaser';
import { formatThaiSafeHtml, getLocale, onLocaleChange, t, toggleLocale } from '../i18n/i18n';

interface PlatformBlock {
  x: number;
  y: number;
  tiles: number;
  tileFrame: number;
  thin: boolean;
}

export class M1TestScene extends Phaser.Scene {
  private hero!: Phaser.Physics.Arcade.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyJump!: Phaser.Input.Keyboard.Key;
  private bgCity!: Phaser.GameObjects.TileSprite;
  private bgSoi!: Phaser.GameObjects.TileSprite;

  private coyoteTimerMs = 0;
  private jumpBufferMs = 0;
  private dropThroughTimerMs = 0;
  private unsubscribeLocale?: () => void;

  constructor() {
    super('M1TestScene');
  }

  preload(): void {
    this.load.spritesheet('hero_m1', 'assets/hero_m1.png', {
      frameWidth: 32,
      frameHeight: 40
    });
    this.load.spritesheet('tiles_m1', 'assets/tiles_m1.png', {
      frameWidth: 16,
      frameHeight: 16
    });
    this.load.image('bg_m1_sky', 'assets/bg_m1_sky.png');
    this.load.image('bg_m1_city', 'assets/bg_m1_city.png');
    this.load.image('bg_m1_soi', 'assets/bg_m1_soi.png');
  }

  create(): void {
    const worldWidth = 1440;
    const worldHeight = 270;
    this.physics.world.setBounds(0, 0, worldWidth, worldHeight);

    // 3 parallax layers
    this.add.image(0, 0, 'bg_m1_sky').setOrigin(0, 0).setScrollFactor(0);
    this.bgCity = this.add.tileSprite(0, 0, 480, 270, 'bg_m1_city').setOrigin(0, 0).setScrollFactor(0);
    this.bgSoi = this.add.tileSprite(0, 0, 480, 270, 'bg_m1_soi').setOrigin(0, 0).setScrollFactor(0);

    const solids = this.physics.add.staticGroup();
    const thinPlatforms = this.physics.add.staticGroup();

    // Ground street pavement + deep roadbed
    for (let tx = 0; tx < worldWidth; tx += 16) {
      const topTile = solids.create(tx + 8, 246, 'tiles_m1', 1) as Phaser.Physics.Arcade.Sprite;
      topTile.refreshBody();
      this.add.image(tx + 8, 262, 'tiles_m1', 2);
    }

    // Multi-layer Bangkok awnings, crates & overpass platforms
    const layout: PlatformBlock[] = [
      { x: 112, y: 202, tiles: 6, tileFrame: 3, thin: true },
      { x: 240, y: 166, tiles: 5, tileFrame: 4, thin: true },
      { x: 368, y: 132, tiles: 7, tileFrame: 7, thin: true },
      { x: 528, y: 186, tiles: 6, tileFrame: 3, thin: true },
      { x: 672, y: 148, tiles: 6, tileFrame: 4, thin: true },
      { x: 832, y: 116, tiles: 8, tileFrame: 7, thin: true },
      { x: 1024, y: 174, tiles: 6, tileFrame: 3, thin: true },
      { x: 1168, y: 138, tiles: 7, tileFrame: 4, thin: true },
      { x: 192, y: 230, tiles: 2, tileFrame: 6, thin: false },
      { x: 624, y: 230, tiles: 2, tileFrame: 6, thin: false }
    ];

    for (const block of layout) {
      for (let i = 0; i < block.tiles; i++) {
        const px = block.x + i * 16 + 8;
        if (block.thin) {
          const plat = thinPlatforms.create(px, block.y, 'tiles_m1', block.tileFrame) as Phaser.Physics.Arcade.Sprite;
          const body = plat.body as Phaser.Physics.Arcade.StaticBody;
          body.setSize(16, 6);
          body.setOffset(0, 0);
          body.checkCollision.down = false;
          body.checkCollision.left = false;
          body.checkCollision.right = false;
        } else {
          const crate = solids.create(px, block.y, 'tiles_m1', block.tileFrame) as Phaser.Physics.Arcade.Sprite;
          crate.refreshBody();
        }
      }
    }

    // Hero animations
    this.anims.create({
      key: 'hero_idle',
      frames: this.anims.generateFrameNumbers('hero_m1', { frames: [0, 1] }),
      frameRate: 3,
      repeat: -1
    });
    this.anims.create({
      key: 'hero_walk',
      frames: this.anims.generateFrameNumbers('hero_m1', { frames: [2, 3, 4, 3] }),
      frameRate: 9,
      repeat: -1
    });
    this.anims.create({
      key: 'hero_jump',
      frames: [{ key: 'hero_m1', frame: 5 }],
      frameRate: 1
    });

    this.hero = this.physics.add.sprite(64, 210, 'hero_m1', 0);
    this.hero.setCollideWorldBounds(true);
    const heroBody = this.hero.body as Phaser.Physics.Arcade.Body;
    heroBody.setSize(14, 34);
    heroBody.setOffset(9, 5);
    heroBody.setGravityY(680);

    this.physics.add.collider(this.hero, solids);
    this.physics.add.collider(
      this.hero,
      thinPlatforms,
      undefined,
      () => this.dropThroughTimerMs <= 0 && heroBody.velocity.y >= 0,
      this
    );

    this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);
    this.cameras.main.startFollow(this.hero, true, 0.14, 0.14);

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keyJump = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X);
    }

    this.mountOverlay();
  }

  private mountOverlay(): void {
    const root = document.getElementById('ui-overlay');
    if (!root) return;

    const render = (): void => {
      const locale = getLocale();
      root.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;padding:10px 14px;width:100%;">
          <div class="pixel-panel thai-safe" style="padding:6px 12px;max-width:74%;">
            <div style="font-family:var(--font-display);font-weight:700;color:var(--border-gold);font-size:clamp(13px,1.7vw,18px);">
              ${formatThaiSafeHtml(t('game.title'), locale)} <span style="color:var(--border-cyan);font-weight:500;">(${formatThaiSafeHtml(t('game.subtitle'), locale)})</span>
            </div>
            <div style="font-size:clamp(11px,1.3vw,14px);color:var(--text-main);">
              ${formatThaiSafeHtml(t('game.m1Banner'), locale)}
            </div>
            <div style="font-size:clamp(10px,1.15vw,13px);color:var(--text-muted);">
              ${formatThaiSafeHtml(t('game.m1Hint'), locale)}
            </div>
          </div>
          <button id="btn-lang-toggle" class="pixel-btn thai-safe" type="button">
            ${formatThaiSafeHtml(t('game.langToggle'), locale)}
          </button>
        </div>
      `;
      const btn = document.getElementById('btn-lang-toggle');
      btn?.addEventListener('click', () => {
        toggleLocale();
      });
    };

    render();
    this.unsubscribeLocale = onLocaleChange(() => render());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubscribeLocale?.();
    });
  }

  update(_time: number, delta: number): void {
    const body = this.hero.body as Phaser.Physics.Arcade.Body;
    const grounded = body.blocked.down || body.touching.down;

    if (grounded) {
      this.coyoteTimerMs = 100;
    } else {
      this.coyoteTimerMs = Math.max(0, this.coyoteTimerMs - delta);
    }

    if (this.dropThroughTimerMs > 0) {
      this.dropThroughTimerMs = Math.max(0, this.dropThroughTimerMs - delta);
    }

    const left = this.cursors?.left?.isDown ?? false;
    const right = this.cursors?.right?.isDown ?? false;
    const down = this.cursors?.down?.isDown ?? false;
    const jumpJustPressed = this.keyJump ? Phaser.Input.Keyboard.JustDown(this.keyJump) : false;
    const jumpHeld = this.keyJump?.isDown ?? false;

    if (jumpJustPressed) {
      if (down && grounded && body.y < 200) {
        this.dropThroughTimerMs = 180;
        body.setVelocityY(60);
      } else {
        this.jumpBufferMs = 120;
      }
    } else {
      this.jumpBufferMs = Math.max(0, this.jumpBufferMs - delta);
    }

    const speed = 132;
    if (left && !right) {
      body.setVelocityX(-speed);
      this.hero.setFlipX(true);
    } else if (right && !left) {
      body.setVelocityX(speed);
      this.hero.setFlipX(false);
    } else {
      body.setVelocityX(0);
    }

    if (this.jumpBufferMs > 0 && this.coyoteTimerMs > 0) {
      body.setVelocityY(-285);
      this.jumpBufferMs = 0;
      this.coyoteTimerMs = 0;
    }

    // Variable jump height on release
    if (!jumpHeld && body.velocity.y < -95) {
      body.setVelocityY(body.velocity.y * 0.55);
    }

    if (!grounded) {
      this.hero.anims.play('hero_jump', true);
    } else if (Math.abs(body.velocity.x) > 4) {
      this.hero.anims.play('hero_walk', true);
    } else {
      this.hero.anims.play('hero_idle', true);
    }

    const camX = this.cameras.main.scrollX;
    this.bgCity.tilePositionX = camX * 0.22;
    this.bgSoi.tilePositionX = camX * 0.55;
  }
}
