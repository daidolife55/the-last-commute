import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    this.load.spritesheet('hero', 'assets/hero.png', { frameWidth: 32, frameHeight: 40 });
    this.load.spritesheet('enemies', 'assets/enemies.png', { frameWidth: 40, frameHeight: 40 });
    this.load.spritesheet('npcs', 'assets/npcs.png', { frameWidth: 32, frameHeight: 40 });
    this.load.spritesheet('props', 'assets/props.png', { frameWidth: 48, frameHeight: 48 });
    this.load.spritesheet('items', 'assets/items.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('vfx', 'assets/vfx.png', { frameWidth: 24, frameHeight: 24 });
    this.load.spritesheet('tileset', 'assets/tileset.png', { frameWidth: 16, frameHeight: 16 });

    this.load.image('bg_title', 'assets/bg_title.png');
    for (let s = 1; s <= 7; s++) {
      for (let l = 0; l < 4; l++) {
        this.load.image(`bg_s${s}_${l}`, `assets/bg_s${s}_${l}.png`);
      }
    }
  }

  create(): void {
    this.registerAnimations();
    this.scene.start('GameScene');
  }

  private registerAnimations(): void {
    // 9 required Hero animations
    this.anims.create({
      key: 'hero_idle',
      frames: this.anims.generateFrameNumbers('hero', { frames: [0, 1, 2, 3] }),
      frameRate: 4,
      repeat: -1
    });
    this.anims.create({
      key: 'hero_walk',
      frames: this.anims.generateFrameNumbers('hero', { frames: [4, 5, 6, 7, 8, 9] }),
      frameRate: 11,
      repeat: -1
    });
    this.anims.create({
      key: 'hero_jump',
      frames: this.anims.generateFrameNumbers('hero', { frames: [10, 11] }),
      frameRate: 8,
      repeat: -1
    });
    this.anims.create({
      key: 'hero_fall',
      frames: this.anims.generateFrameNumbers('hero', { frames: [12, 13] }),
      frameRate: 8,
      repeat: -1
    });
    this.anims.create({
      key: 'hero_climb',
      frames: this.anims.generateFrameNumbers('hero', { frames: [14, 15, 16, 17] }),
      frameRate: 8,
      repeat: -1
    });
    this.anims.create({
      key: 'hero_attack',
      frames: this.anims.generateFrameNumbers('hero', { frames: [18, 19, 20, 21] }),
      frameRate: 16,
      repeat: 0
    });
    this.anims.create({
      key: 'hero_hurt',
      frames: this.anims.generateFrameNumbers('hero', { frames: [22, 23] }),
      frameRate: 10,
      repeat: -1
    });
    this.anims.create({
      key: 'hero_defeated',
      frames: this.anims.generateFrameNumbers('hero', { frames: [24, 25, 26] }),
      frameRate: 5,
      repeat: -1
    });
    this.anims.create({
      key: 'hero_talk',
      frames: this.anims.generateFrameNumbers('hero', { frames: [27, 28, 29] }),
      frameRate: 6,
      repeat: -1
    });

    // NPC idle 2-frame animations (12 archetypes)
    for (let i = 0; i < 12; i++) {
      this.anims.create({
        key: `npc_idle_${i}`,
        frames: this.anims.generateFrameNumbers('npcs', { frames: [i * 2, i * 2 + 1] }),
        frameRate: 2.5,
        repeat: -1
      });
    }

    // Enemy & Companion animations (14 rows, each with idle, move, attack, hurt!)
    for (let r = 0; r < 14; r++) {
      const base = r * 6;
      this.anims.create({
        key: `enemy_${r}_idle`,
        frames: this.anims.generateFrameNumbers('enemies', { frames: [base + 0, base + 1] }),
        frameRate: 4,
        repeat: -1
      });
      this.anims.create({
        key: `enemy_${r}_move`,
        frames: this.anims.generateFrameNumbers('enemies', { frames: [base + 2, base + 3] }),
        frameRate: 7,
        repeat: -1
      });
      this.anims.create({
        key: `enemy_${r}_attack`,
        frames: [{ key: 'enemies', frame: base + 4 }],
        frameRate: 6,
        repeat: 0
      });
      this.anims.create({
        key: `enemy_${r}_hurt`,
        frames: [{ key: 'enemies', frame: base + 5 }],
        frameRate: 8,
        repeat: 0
      });
    }
  }
}
