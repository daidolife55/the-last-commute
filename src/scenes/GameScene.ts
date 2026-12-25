import Phaser from 'phaser';
import { soundEngine } from '../audio/SoundEngine';
import { evaluateEnding } from '../data/endings';
import { ENEMIES } from '../data/enemies';
import { ITEMS } from '../data/items';
import { SKILLS } from '../data/skills';
import { getStageDef, STAGES } from '../data/stages';
import { t } from '../i18n/i18n';
import { InputManager } from '../input/InputManager';
import { GameStore } from '../state/GameStore';
import {
  ClimbSpec,
  EnemyDef,
  ItemId,
  NpcPlacement,
  PickupPlacement,
  SkillId,
  StageDef
} from '../types';
import { OverlayUI } from '../ui/OverlayUI';

interface LiveEnemy {
  sprite: Phaser.Physics.Arcade.Sprite;
  def: EnemyDef;
  hp: number;
  maxHp: number;
  patrolMinX: number;
  patrolMaxX: number;
  baseY: number;
  dir: number;
  hurtMs: number;
  attackCooldownMs: number;
  actionFlashMs: number;
  stolenBahtHeld: number;
  snatcherFleeMs: number;
  bossPhase: number;
  shieldedMs: number;
  defeated: boolean;
}

interface LiveNpc {
  spec: NpcPlacement;
  sprite: Phaser.GameObjects.Sprite;
  marker: Phaser.GameObjects.Image;
}

interface LiveCheckpoint {
  id: string;
  x: number;
  y: number;
  sprite: Phaser.GameObjects.Sprite;
}

interface LivePickup {
  spec: PickupPlacement;
  sprite: Phaser.Physics.Arcade.Sprite;
}

interface LiveProjectile {
  sprite: Phaser.Physics.Arcade.Sprite;
  fromPlayer: boolean;
  damage: number;
  pullTowardX?: number;
  stealBaht?: number;
  ttlMs: number;
}

interface LootDrop {
  sprite: Phaser.Physics.Arcade.Sprite;
  baht?: number;
  itemId?: ItemId;
  ttlMs: number;
}

export class GameScene extends Phaser.Scene {
  private store!: GameStore;
  private inputMgr!: InputManager;
  private ui!: OverlayUI;

  private mode: 'title' | 'play' = 'title';
  private modalPaused = true;
  private godMode = false;

  private stage!: StageDef;
  private titleBg?: Phaser.GameObjects.Image;
  private parallaxLayers: Phaser.GameObjects.TileSprite[] = [];
  private worldGroup!: Phaser.GameObjects.Group;
  private solids!: Phaser.Physics.Arcade.StaticGroup;
  private thinPlatforms!: Phaser.Physics.Arcade.StaticGroup;

  private hero!: Phaser.Physics.Arcade.Sprite;
  private companionSprite?: Phaser.GameObjects.Sprite;
  private companionBiteCooldownMs = 0;

  private liveEnemies: LiveEnemy[] = [];
  private liveNpcs: LiveNpc[] = [];
  private liveCheckpoints: LiveCheckpoint[] = [];
  private livePickups: LivePickup[] = [];
  private projectiles: LiveProjectile[] = [];
  private lootDrops: LootDrop[] = [];
  private exitSprite?: Phaser.GameObjects.Sprite;

  // Tight platforming & combat timers
  private facing = 1;
  private coyoteMs = 0;
  private jumpBufferMs = 0;
  private dropThroughMs = 0;
  private isClimbing = false;
  private activeClimb: ClimbSpec | null = null;

  private attackAnimMs = 0;
  private attackCooldownMs = 0;
  private hitPauseMs = 0;
  private invulnMs = 0;
  private hurtStunMs = 0;
  private defeatedSeqMs = 0;
  private rageBuffMs = 0;
  private patienceRegenAcc = 0;

  private skillCooldowns: Record<SkillId, number> = {
    briefcase_spin: 0,
    overtime_rage: 0,
    passive_email: 0
  };

  // Safe random event distance tracker
  private groundedWalkDist = 0;
  private nextEventThreshold = 880;
  private hiddenDiscoveredInStage = false;

  // Stage 3 Tuk-Tuk Escape Mini-Section
  private tukTukActive = false;
  private tukTukTimerMs = 0;
  private tukTukSprite?: Phaser.GameObjects.Sprite;
  private tukTukObstacleCooldownMs = 0;

  constructor() {
    super('GameScene');
  }

  create(): void {
    this.store = new GameStore();
    this.inputMgr = new InputManager();
    this.inputMgr.attachScene(this);

    const isDebugUrl =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('debug') === '1';
    if (isDebugUrl) {
      (window as unknown as { __TLC_DEBUG__?: unknown }).__TLC_DEBUG__ = {
        getState: () => this.store.getState(),
        warpStage: (s: number) => this.loadStage(s, true),
        triggerEvent: () => this.triggerSafeEvent(true)
      };
    }

    this.ui = new OverlayUI(this.store, this.inputMgr, {
      onStartNewGame: (name) => {
        this.store.resetNewGame(name);
        this.startGameplayFromState(true);
      },
      onContinueGame: () => {
        if (this.store.loadFromStorage()) {
          this.startGameplayFromState(false);
        } else {
          this.store.resetNewGame(t('game.heroDefaultName'));
          this.startGameplayFromState(true);
        }
      },
      onReturnToTitle: () => {
        this.showTitleMode();
      },
      onWarpStage: (stageId) => {
        this.loadStage(stageId, true);
      },
      onToggleGodMode: () => {
        this.godMode = !this.godMode;
        return this.godMode;
      },
      onTriggerDebugEvent: () => {
        this.triggerSafeEvent(true);
      },
      onModalStateChange: (paused) => {
        this.modalPaused = paused;
        if (this.physics?.world) {
          if (paused) {
            this.physics.world.pause();
          } else {
            this.physics.world.resume();
          }
        }
      },
      onFinalEndingChoice: (choice) => {
        const ending = evaluateEnding(this.store.getState(), choice);
        this.ui.openEndingModal(ending);
      }
    });

    this.showTitleMode();
  }

  private clearWorld(): void {
    this.liveEnemies.forEach((e) => e.sprite.destroy());
    this.liveEnemies = [];
    this.liveNpcs.forEach((n) => {
      n.sprite.destroy();
      n.marker.destroy();
    });
    this.liveNpcs = [];
    this.liveCheckpoints.forEach((cp) => cp.sprite.destroy());
    this.liveCheckpoints = [];
    this.livePickups.forEach((p) => p.sprite.destroy());
    this.livePickups = [];
    this.projectiles.forEach((p) => p.sprite.destroy());
    this.projectiles = [];
    this.lootDrops.forEach((d) => d.sprite.destroy());
    this.lootDrops = [];
    this.parallaxLayers.forEach((l) => l.destroy());
    this.parallaxLayers = [];
    this.titleBg?.destroy();
    this.titleBg = undefined;
    this.exitSprite?.destroy();
    this.exitSprite = undefined;
    this.companionSprite?.destroy();
    this.companionSprite = undefined;
    this.tukTukSprite?.destroy();
    this.tukTukSprite = undefined;
    this.tukTukActive = false;

    if (this.hero) {
      this.hero.destroy();
    }
    if (this.solids) {
      this.solids.clear(true, true);
    }
    if (this.thinPlatforms) {
      this.thinPlatforms.clear(true, true);
    }
    if (this.worldGroup) {
      this.worldGroup.clear(true, true);
    }
  }

  private showTitleMode(): void {
    this.mode = 'title';
    this.clearWorld();
    this.cameras.main.stopFollow();
    this.cameras.main.setScroll(0, 0);
    this.titleBg = this.add.image(0, 0, 'bg_title').setOrigin(0, 0).setScrollFactor(0);
    soundEngine.playTrack('title');
    this.ui.showTitleScreen();
  }

  private startGameplayFromState(freshStageSpawn: boolean): void {
    this.mode = 'play';
    const st = this.store.getState();
    this.loadStage(st.stageId, freshStageSpawn);
    this.ui.enterGameplayHud();
  }

  private loadStage(stageId: number, useStageDefaultSpawn: boolean): void {
    this.clearWorld();
    this.worldGroup = this.add.group();
    this.solids = this.physics.add.staticGroup();
    this.thinPlatforms = this.physics.add.staticGroup();

    this.stage = getStageDef(stageId);
    const st = this.store.getState();
    if (useStageDefaultSpawn || st.stageId !== this.stage.id) {
      const firstCp = this.stage.checkpoints[0];
      this.store.setCheckpoint(
        this.stage.id,
        firstCp?.id ?? `s${this.stage.id}_start`,
        this.stage.spawnX,
        this.stage.spawnY,
        true
      );
    }

    this.physics.world.setBounds(0, 0, this.stage.width, this.stage.height);

    // 4 Parallax Layers
    this.stage.parallaxKeys.forEach((key, idx) => {
      const layer = this.add
        .tileSprite(0, 0, 480, 270, key)
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDepth(-40 + idx);
      this.parallaxLayers.push(layer);
    });

    // Ground street / floodwater
    for (let tx = 0; tx < this.stage.width; tx += 16) {
      if (this.stage.floodWaterY !== undefined) {
        // Flooded road surface (Khlong Toei): safe concrete islands at start, checkpoints, ground NPCs, and boss arena!
        const isIsland =
          tx < 352 ||
          tx > this.stage.width - 940 ||
          this.stage.checkpoints.some((cp) => Math.abs(tx - cp.x) < 112) ||
          this.stage.npcs.some((n) => n.y >= this.stage.groundY && Math.abs(tx - n.x) < 88);
        if (isIsland) {
          const top = this.solids.create(
            tx + 8,
            this.stage.groundY + 8,
            'tileset',
            this.stage.groundTile
          ) as Phaser.Physics.Arcade.Sprite;
          top.setDepth(3);
          top.refreshBody();
          const sub = this.add.image(tx + 8, this.stage.groundY + 24, 'tileset', this.stage.subGroundTile).setDepth(3);
          this.worldGroup.add(sub);
        } else {
          const w1 = this.add.image(tx + 8, this.stage.floodWaterY + 8, 'tileset', 19).setDepth(12);
          const w2 = this.add.image(tx + 8, this.stage.floodWaterY + 24, 'tileset', 19).setDepth(12);
          this.worldGroup.add(w1);
          this.worldGroup.add(w2);
        }
      } else {
        const top = this.solids.create(
          tx + 8,
          this.stage.groundY + 8,
          'tileset',
          this.stage.groundTile
        ) as Phaser.Physics.Arcade.Sprite;
        top.setDepth(3);
        top.refreshBody();
        for (let sy = this.stage.groundY + 24; sy < this.stage.height + 16; sy += 16) {
          const sub = this.add.image(tx + 8, sy, 'tileset', this.stage.subGroundTile).setDepth(3);
          this.worldGroup.add(sub);
        }
      }
    }

    // Platforms (thin awnings/footbridges/rooftops & solid crates/pillars)
    for (const block of this.stage.platforms) {
      for (let i = 0; i < block.tiles; i++) {
        const px = block.x + i * 16 + 8;
        if (block.thin !== false) {
          const plat = this.thinPlatforms.create(
            px,
            block.y + 4,
            'tileset',
            block.tileFrame
          ) as Phaser.Physics.Arcade.Sprite;
          const body = plat.body as Phaser.Physics.Arcade.StaticBody;
          body.setSize(16, 6);
          body.setOffset(0, 0);
          body.checkCollision.down = false;
          body.checkCollision.left = false;
          body.checkCollision.right = false;
        } else {
          const solid = this.solids.create(
            px,
            block.y + 8,
            'tileset',
            block.tileFrame
          ) as Phaser.Physics.Arcade.Sprite;
          solid.refreshBody();
        }
      }
    }

    // Ladders & Tangled Power Cables
    for (const cl of this.stage.climbs) {
      const tileFrame = cl.kind === 'ladder' ? 8 : 9;
      for (let y = cl.yTop; y <= cl.yBottom - 8; y += 16) {
        const img = this.add.image(cl.x, y + 8, 'tileset', tileFrame).setDepth(1);
        this.worldGroup.add(img);
      }
    }

    // Checkpoints (Golden Spirit Houses)
    for (const cp of this.stage.checkpoints) {
      const isLit = this.store.getState().checkpointId === cp.id;
      const sp = this.add
        .sprite(cp.x, cp.y - 24, 'props', isLit ? 1 : 0)
        .setDepth(2);
      this.liveCheckpoints.push({ id: cp.id, x: cp.x, y: cp.y, sprite: sp });
    }

    // Stage Exit Signpost
    this.exitSprite = this.add
      .sprite(this.stage.exitX, this.stage.exitY - 24, 'props', 3)
      .setDepth(2);

    // NPCs + Shop Carts + Dynamic '!' / '?' Quest Markers
    for (const npc of this.stage.npcs) {
      if (npc.shopItems && npc.shopItems.length > 0) {
        const cart = this.add.image(npc.x - 30, npc.y - 24, 'props', 2).setDepth(1);
        this.worldGroup.add(cart);
      }
      const sp = this.add.sprite(npc.x, npc.y - 20, 'npcs', npc.spriteFrame).setDepth(3);
      const archetype = Math.floor(npc.spriteFrame / 2);
      sp.play(`npc_idle_${archetype}`);

      const marker = this.add
        .image(npc.x, npc.y - 46, 'items', 15)
        .setDepth(8)
        .setVisible(false);
      this.liveNpcs.push({ spec: npc, sprite: sp, marker });
    }

    // Pickups & Hidden Area Stashes
    for (const pk of this.stage.pickups) {
      if (this.store.isPickupCollected(pk.id)) continue;
      const itemDef = ITEMS[pk.itemId];
      const sp = this.physics.add.sprite(pk.x, pk.y, 'items', itemDef.iconFrame);
      (sp.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      sp.setDepth(5);
      this.tweens.add({
        targets: sp,
        y: pk.y - 4,
        duration: 750,
        yoyo: true,
        repeat: -1
      });
      this.livePickups.push({ spec: pk, sprite: sp });
    }

    // Spawn Hero
    const spawnX = useStageDefaultSpawn ? this.stage.spawnX : st.checkpointX;
    const spawnY = useStageDefaultSpawn ? this.stage.spawnY : st.checkpointY - 22;
    this.hero = this.physics.add.sprite(spawnX, spawnY, 'hero', 0).setDepth(6);
    this.hero.setCollideWorldBounds(true);
    const heroBody = this.hero.body as Phaser.Physics.Arcade.Body;
    heroBody.setSize(14, 34);
    heroBody.setOffset(9, 5);
    heroBody.setGravityY(720);

    this.physics.add.collider(this.hero, this.solids);
    this.physics.add.collider(
      this.hero,
      this.thinPlatforms,
      undefined,
      () => this.dropThroughMs <= 0 && heroBody.velocity.y >= 0 && !this.isClimbing,
      this
    );

    // Spawn Regular Enemies
    for (const es of this.stage.enemies) {
      this.spawnEnemy(es.enemyId, es.x, es.y, es.patrolMinX, es.patrolMaxX);
    }

    // Spawn District Mini-Boss or Boss if not yet defeated
    if (this.stage.bossSpawn && !this.store.isBossDefeated(this.stage.bossSpawn.enemyId)) {
      const bs = this.stage.bossSpawn;
      this.spawnEnemy(bs.enemyId, bs.x, bs.y, bs.patrolMinX, bs.patrolMaxX);
    }

    // Spawn Loyal Soi Dog Companion if adopted
    if (st.hasDogCompanion) {
      this.ensureCompanionSprite();
    }

    this.cameras.main.setBounds(0, 0, this.stage.width, this.stage.height);
    this.cameras.main.startFollow(this.hero, true, 0.14, 0.14);

    this.isClimbing = false;
    this.activeClimb = null;
    this.hiddenDiscoveredInStage = false;
    this.groundedWalkDist = 0;
    this.nextEventThreshold = 820 + Math.random() * 350;

    soundEngine.playTrack(this.stage.bgmTrack);
    this.ui.setBossHud(null);
    this.ui.showToast(`${t(this.stage.nameKey)}: ${t(this.stage.subtitleKey)}`, 3200);
  }

  private ensureCompanionSprite(): void {
    if (this.companionSprite || !this.hero) return;
    this.companionSprite = this.add
      .sprite(this.hero.x - 24, this.hero.y, 'enemies', 13 * 6)
      .setDepth(5);
    this.companionSprite.play('enemy_13_move');
  }

  private spawnEnemy(
    enemyId: string,
    x: number,
    y: number,
    patrolMinX: number,
    patrolMaxX: number
  ): void {
    const def = ENEMIES[enemyId];
    if (!def) return;
    const sp = this.physics.add
      .sprite(x, y, 'enemies', def.spriteRow * 6)
      .setDepth(def.isBoss ? 6 : 4);
    sp.setCollideWorldBounds(true);
    const body = sp.body as Phaser.Physics.Arcade.Body;
    body.setSize(def.width, def.height);
    body.setOffset(Math.floor((40 - def.width) / 2), 40 - def.height - 2);

    const flying = def.behavior === 'swooper' || def.behavior === 'ghost';
    if (flying) {
      body.setAllowGravity(false);
    } else {
      body.setGravityY(700);
      this.physics.add.collider(sp, this.solids);
      this.physics.add.collider(sp, this.thinPlatforms);
    }

    sp.play(`enemy_${def.spriteRow}_idle`);

    this.liveEnemies.push({
      sprite: sp,
      def,
      hp: def.maxHp,
      maxHp: def.maxHp,
      patrolMinX,
      patrolMaxX,
      baseY: y,
      dir: -1,
      hurtMs: 0,
      attackCooldownMs: 900,
      actionFlashMs: 0,
      stolenBahtHeld: 0,
      snatcherFleeMs: 0,
      bossPhase: 1,
      shieldedMs: 0,
      defeated: false
    });
  }

  update(_time: number, rawDelta: number): void {
    if (this.mode !== 'play' || !this.hero || !this.hero.active) return;

    const delta = Math.min(50, rawDelta);
    const inp = this.inputMgr.poll(this.ui.isTyping());

    // Global UI hotkeys work even while modals are open
    if (inp.pauseJustPressed) {
      this.ui.togglePause();
      return;
    }
    if (this.ui.isModalBlockingGameplay() || this.modalPaused) {
      const kind = this.ui.getModalKind();
      if (kind === 'inventory' && inp.inventoryJustPressed) {
        this.ui.toggleInventory();
      } else if (kind === 'questLog' && inp.questLogJustPressed) {
        this.ui.toggleQuestLog();
      } else if (
        (kind === 'dialogue' || kind === 'event') &&
        (inp.attackJustPressed || inp.jumpJustPressed)
      ) {
        this.ui.advanceDialogueOrConfirm();
      }
      return;
    }

    if (inp.inventoryJustPressed) {
      this.ui.toggleInventory();
      return;
    }
    if (inp.questLogJustPressed) {
      this.ui.toggleQuestLog();
      return;
    }

    // Track playtime & timed delivery quests
    this.store.addPlayTime(delta / 1000);
    const expired = this.store.tickQuestTimers(delta / 1000);
    if (expired.length > 0) {
      this.ui.showToast(t('hud.questExpired'), 3400);
    }

    // Passive patience regeneration
    this.patienceRegenAcc += delta;
    if (this.patienceRegenAcc >= 1400) {
      this.patienceRegenAcc = 0;
      const st = this.store.getState();
      if (st.patience < st.maxPatience && st.hp > 0) {
        this.store.heal(0, 2);
      }
    }

    // Brief hit-pause freeze for tactile impact!
    if (this.hitPauseMs > 0) {
      this.hitPauseMs = Math.max(0, this.hitPauseMs - delta);
      this.updateParallax();
      return;
    }

    // Defeat respawn sequence
    if (this.defeatedSeqMs > 0) {
      this.defeatedSeqMs = Math.max(0, this.defeatedSeqMs - delta);
      this.hero.anims.play('hero_defeated', true);
      if (this.defeatedSeqMs <= 0) {
        const { lostBaht } = this.store.respawnAtCheckpoint();
        this.loadStage(this.store.getState().stageId, false);
        this.ui.showToast(t('hud.respawnNotice', { baht: lostBaht }), 3800);
      }
      return;
    }

    // Stage 3 Tuk-Tuk Escape Ride sub-mode!
    if (this.tukTukActive) {
      this.updateTukTukEscape(delta, inp.jumpJustPressed);
      this.updateParallax();
      return;
    }

    // Tick hero timers
    if (this.invulnMs > 0) {
      this.invulnMs = Math.max(0, this.invulnMs - delta);
      this.hero.setAlpha(Math.floor(this.invulnMs / 65) % 2 === 0 ? 0.45 : 1);
    } else {
      this.hero.setAlpha(1);
    }
    if (this.hurtStunMs > 0) this.hurtStunMs = Math.max(0, this.hurtStunMs - delta);
    if (this.attackAnimMs > 0) this.attackAnimMs = Math.max(0, this.attackAnimMs - delta);
    if (this.attackCooldownMs > 0) this.attackCooldownMs = Math.max(0, this.attackCooldownMs - delta);
    if (this.dropThroughMs > 0) this.dropThroughMs = Math.max(0, this.dropThroughMs - delta);
    if (this.rageBuffMs > 0) {
      this.rageBuffMs = Math.max(0, this.rageBuffMs - delta);
      this.hero.setTint(this.rageBuffMs > 0 ? 0xffa866 : 0xffffff);
    } else {
      this.hero.clearTint();
    }

    for (const sk of Object.keys(this.skillCooldowns) as SkillId[]) {
      if (this.skillCooldowns[sk] > 0) {
        this.skillCooldowns[sk] = Math.max(0, this.skillCooldowns[sk] - delta);
      }
    }
    this.ui.setSkillCooldowns(this.skillCooldowns);

    this.updateHeroMovement(delta, inp);
    this.updateHeroCombat(inp);
    this.updateEnemies(delta);
    this.updateProjectiles(delta);
    this.updatePickupsAndLoot(delta);
    this.updateNpcMarkersAndInteractions(inp.interactJustPressed);
    this.updateCompanion(delta);
    this.checkEnvironmentalHazardsAndSecrets();
    this.updateParallax();
  }

  private updateHeroMovement(
    delta: number,
    inp: ReturnType<InputManager['poll']>
  ): void {
    const body = this.hero.body as Phaser.Physics.Arcade.Body;
    const grounded = body.blocked.down || body.touching.down;

    if (grounded) {
      this.coyoteMs = 100;
    } else {
      this.coyoteMs = Math.max(0, this.coyoteMs - delta);
    }

    // Check ladder / tangled power cable attachment
    const nearbyClimb = this.findOverlappingClimb();
    if (!this.isClimbing && nearbyClimb && (inp.up || inp.down)) {
      // Only attach to climb with Up if no NPC/Checkpoint/Exit is directly triggered right here
      const nearInteractable = this.hasImmediateGroundInteractable();
      if (!nearInteractable || !grounded || inp.down) {
        this.isClimbing = true;
        this.activeClimb = nearbyClimb;
        body.setAllowGravity(false);
        body.setVelocity(0, 0);
        this.hero.x = Phaser.Math.Linear(this.hero.x, nearbyClimb.x, 0.65);
      }
    }

    if (this.isClimbing && this.activeClimb) {
      this.hero.x = Phaser.Math.Linear(this.hero.x, this.activeClimb.x, 0.35);
      body.setVelocityX(inp.left ? -55 : inp.right ? 55 : 0);
      if (inp.up) {
        body.setVelocityY(-98);
        this.hero.anims.play('hero_climb', true);
      } else if (inp.down) {
        body.setVelocityY(98);
        this.hero.anims.play('hero_climb', true);
      } else {
        body.setVelocityY(0);
        this.hero.anims.play('hero_climb', true);
        this.hero.anims.pause();
      }

      if (inp.jumpJustPressed) {
        this.isClimbing = false;
        this.activeClimb = null;
        body.setAllowGravity(true);
        body.setVelocityY(-285);
        soundEngine.playSfx('jump');
        return;
      }

      if (
        Math.abs(this.hero.x - this.activeClimb.x) > 18 ||
        this.hero.y < this.activeClimb.yTop - 16 ||
        (inp.down && grounded && this.hero.y >= this.activeClimb.yBottom - 20)
      ) {
        if (this.hero.y < this.activeClimb.yTop - 14) {
          body.setVelocityY(-60);
        }
        this.isClimbing = false;
        this.activeClimb = null;
        body.setAllowGravity(true);
      }
      return;
    }

    // Horizontal movement
    if (this.hurtStunMs <= 0) {
      const moveSpeed = this.store.getMoveSpeed();
      if (inp.left && !inp.right) {
        body.setVelocityX(-moveSpeed);
        this.facing = -1;
        this.hero.setFlipX(true);
      } else if (inp.right && !inp.left) {
        body.setVelocityX(moveSpeed);
        this.facing = 1;
        this.hero.setFlipX(false);
      } else {
        body.setVelocityX(0);
      }
    }

    // Jump buffer & Drop-through thin platforms (Down + X)
    if (inp.jumpJustPressed) {
      if (inp.down && grounded && body.bottom < this.stage.groundY - 4) {
        this.dropThroughMs = 220;
        body.setVelocityY(75);
      } else {
        this.jumpBufferMs = 120;
      }
    } else {
      this.jumpBufferMs = Math.max(0, this.jumpBufferMs - delta);
    }

    if (this.jumpBufferMs > 0 && this.coyoteMs > 0) {
      body.setVelocityY(-336);
      this.jumpBufferMs = 0;
      this.coyoteMs = 0;
      soundEngine.playSfx('jump');
    }

    // Variable jump height when X is released early
    if (!inp.jumpHeld && body.velocity.y < -105) {
      body.setVelocityY(body.velocity.y * 0.56);
    }

    // Hero animation selection
    if (this.hurtStunMs > 0) {
      this.hero.anims.play('hero_hurt', true);
    } else if (this.attackAnimMs > 0) {
      this.hero.anims.play('hero_attack', true);
    } else if (!grounded) {
      if (body.velocity.y < 0) {
        this.hero.anims.play('hero_jump', true);
      } else {
        this.hero.anims.play('hero_fall', true);
      }
    } else if (Math.abs(body.velocity.x) > 5) {
      this.hero.anims.play('hero_walk', true);
      // Track safe grounded walking distance for Bangkok Random Events!
      this.accumulateSafeRandomEventWalk(Math.abs(body.velocity.x) * (delta / 1000));
    } else {
      this.hero.anims.play('hero_idle', true);
    }
  }

  private accumulateSafeRandomEventWalk(distPx: number): void {
    // NEVER trigger an event during a boss fight, jump, climb, or when an enemy is right next to Somchai!
    const hasActiveBoss = this.liveEnemies.some(
      (e) => !e.defeated && e.def.isBoss && Math.abs(e.sprite.x - this.hero.x) < 520
    );
    if (hasActiveBoss || this.invulnMs > 0) return;

    this.groundedWalkDist += distPx;
    if (this.groundedWalkDist >= this.nextEventThreshold) {
      const enemyTooClose = this.liveEnemies.some(
        (e) =>
          !e.defeated &&
          Math.abs(e.sprite.x - this.hero.x) < 75 &&
          Math.abs(e.sprite.y - this.hero.y) < 48
      );
      if (!enemyTooClose) {
        this.groundedWalkDist = 0;
        this.nextEventThreshold = 950 + Math.random() * 450;
        this.triggerSafeEvent(false);
      }
    }
  }

  private triggerSafeEvent(force: boolean): void {
    if (!force && this.tukTukActive) return;
    const body = this.hero.body as Phaser.Physics.Arcade.Body;
    body.setVelocityX(0);
    const ev = this.store.pickNextRandomEvent();
    if (ev) {
      this.ui.openRandomEvent(ev);
      if (this.store.getState().hasDogCompanion) {
        this.ensureCompanionSprite();
      }
    }
  }

  private updateHeroCombat(inp: ReturnType<InputManager['poll']>): void {
    if (inp.attackJustPressed && this.attackCooldownMs <= 0) {
      this.performMeleeAttack();
    } else if (inp.skill1JustPressed) {
      this.performSkill('briefcase_spin');
    } else if (inp.skill2JustPressed) {
      this.performSkill('overtime_rage');
    } else if (inp.skill3JustPressed) {
      this.performSkill('passive_email');
    }
  }

  private computePlayerDamage(mult = 1): { dmg: number; crit: boolean } {
    const base = this.store.getAttackPower() * (this.rageBuffMs > 0 ? 1.4 : 1) * mult;
    const crit = Math.random() < this.store.getCritChance();
    const dmg = Math.max(1, Math.round(base * (crit ? 1.75 : 0.92 + Math.random() * 0.16)));
    return { dmg, crit };
  }

  private performMeleeAttack(): void {
    this.attackAnimMs = 230;
    this.attackCooldownMs = 260;
    soundEngine.playSfx('attack');

    const weapon = ITEMS[this.store.getState().equippedWeapon];
    const reach = 38 + (weapon.rangeBonus ?? 0);
    const slashX = this.hero.x + this.facing * 22;
    const slashY = this.hero.y - 2;

    const fx = this.add
      .sprite(slashX, slashY, 'vfx', 0)
      .setFlipX(this.facing < 0)
      .setDepth(9);
    const weaponIcon = this.add
      .image(this.hero.x + this.facing * 16, slashY - 4, 'items', weapon.iconFrame)
      .setFlipX(this.facing < 0)
      .setDepth(9);

    this.tweens.add({
      targets: [fx, weaponIcon],
      x: slashX + this.facing * 10,
      alpha: 0,
      duration: 190,
      onComplete: () => {
        fx.destroy();
        weaponIcon.destroy();
      }
    });

    for (const enemy of this.liveEnemies) {
      if (enemy.defeated) continue;
      const dx = (enemy.sprite.x - this.hero.x) * this.facing;
      const dy = Math.abs(enemy.sprite.y - this.hero.y);
      if (dx >= -10 && dx <= reach && dy <= 34) {
        const { dmg, crit } = this.computePlayerDamage(1);
        this.damageEnemy(enemy, dmg, crit, this.facing);
      }
    }
  }

  private performSkill(skillId: SkillId): void {
    const def = SKILLS[skillId];
    const st = this.store.getState();
    if (st.level < def.unlockLevel) return;
    if (this.skillCooldowns[skillId] > 0) return;
    if (!this.store.spendPatience(def.patienceCost)) return;

    this.skillCooldowns[skillId] = def.cooldownMs;
    this.attackAnimMs = 260;
    soundEngine.playSfx('skill');

    if (skillId === 'briefcase_spin') {
      const ring = this.add.sprite(this.hero.x, this.hero.y, 'vfx', 1).setScale(1.8).setDepth(9);
      this.tweens.add({
        targets: ring,
        angle: 360,
        alpha: 0,
        duration: 300,
        onComplete: () => ring.destroy()
      });
      for (const enemy of this.liveEnemies) {
        if (enemy.defeated) continue;
        if (
          Math.abs(enemy.sprite.x - this.hero.x) <= 56 &&
          Math.abs(enemy.sprite.y - this.hero.y) <= 38
        ) {
          const { dmg, crit } = this.computePlayerDamage(def.damageMultiplier);
          const pushDir = enemy.sprite.x >= this.hero.x ? 1 : -1;
          this.damageEnemy(enemy, dmg, crit, pushDir);
        }
      }
    } else if (skillId === 'overtime_rage') {
      this.rageBuffMs = 6000;
      const burst = this.add
        .circle(this.hero.x, this.hero.y, 12, 0xff7547, 0.65)
        .setDepth(8);
      this.tweens.add({
        targets: burst,
        scale: 4.5,
        alpha: 0,
        duration: 340,
        onComplete: () => burst.destroy()
      });
      for (const enemy of this.liveEnemies) {
        if (enemy.defeated) continue;
        if (
          Math.abs(enemy.sprite.x - this.hero.x) <= 72 &&
          Math.abs(enemy.sprite.y - this.hero.y) <= 46
        ) {
          const { dmg, crit } = this.computePlayerDamage(def.damageMultiplier);
          const pushDir = enemy.sprite.x >= this.hero.x ? 1 : -1;
          this.damageEnemy(enemy, dmg, crit, pushDir);
        }
      }
    } else if (skillId === 'passive_email') {
      const proj = this.physics.add
        .sprite(this.hero.x + this.facing * 16, this.hero.y - 4, 'vfx', 2)
        .setDepth(8);
      const body = proj.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false);
      body.setVelocityX(this.facing * 240);
      const { dmg } = this.computePlayerDamage(def.damageMultiplier);
      this.projectiles.push({
        sprite: proj,
        fromPlayer: true,
        damage: dmg,
        ttlMs: 1600
      });
    }
  }

  private damageEnemy(enemy: LiveEnemy, dmg: number, crit: boolean, knockDir: number): void {
    if (enemy.defeated) return;
    if (enemy.shieldedMs > 0) {
      this.spawnFloatingText(enemy.sprite.x, enemy.sprite.y - 22, 'BLOCKED!', '#bab7c7');
      soundEngine.playSfx('hit');
      return;
    }

    enemy.hp = Math.max(0, enemy.hp - dmg);
    enemy.hurtMs = 200;
    this.hitPauseMs = 42;
    soundEngine.playSfx(crit ? 'crit' : 'hit');

    const body = enemy.sprite.body as Phaser.Physics.Arcade.Body;
    body.setVelocityX(knockDir * (enemy.def.isBoss ? 75 : 135));
    if (!enemy.def.isBoss && body.allowGravity) {
      body.setVelocityY(-90);
    }

    this.spawnFloatingText(
      enemy.sprite.x,
      enemy.sprite.y - 20,
      crit ? `${dmg}!` : `${dmg}`,
      crit ? '#ffe680' : '#ebe8f2'
    );

    if (enemy.def.isBoss) {
      this.checkBossPhaseTransitions(enemy);
      this.ui.setBossHud({
        nameKey: enemy.def.nameKey,
        hp: enemy.hp,
        maxHp: enemy.maxHp
      });
    }

    if (enemy.hp <= 0) {
      this.handleEnemyDefeated(enemy, knockDir);
    }
  }

  private checkBossPhaseTransitions(enemy: LiveEnemy): void {
    if (enemy.def.behavior === 'boss_director') {
      const ratio = enemy.hp / enemy.maxHp;
      if (ratio <= 0.66 && enemy.bossPhase === 1) {
        enemy.bossPhase = 2;
        this.ui.showToast(t('bosses.director_boss.phase2'), 4000);
        // Summons a zombie coworker into the boardroom!
        this.spawnEnemy(
          'zombie_coworker',
          Math.max(2700, enemy.sprite.x - 110),
          this.stage.groundY - 28,
          2680,
          this.stage.width - 120
        );
      } else if (ratio <= 0.33 && enemy.bossPhase === 2) {
        enemy.bossPhase = 3;
        enemy.sprite.y -= 8;
        enemy.sprite.setScale(1.22);
        enemy.sprite.setTint(0xff52a2);
        this.ui.showToast(t('bosses.director_boss.phase3'), 4200);
      }
    } else if (enemy.def.behavior === 'boss_governor') {
      const ratio = enemy.hp / enemy.maxHp;
      if ((ratio <= 0.7 && enemy.bossPhase === 1) || (ratio <= 0.35 && enemy.bossPhase === 2)) {
        enemy.bossPhase += 1;
        enemy.shieldedMs = 1700; // Hides behind an unfinished concrete project & summons red tape!
        const pillar = this.add
          .image(enemy.sprite.x - 22, enemy.sprite.y + 4, 'tileset', 5)
          .setScale(1.6)
          .setDepth(7);
        this.time.delayedCall(1700, () => pillar.destroy());
        this.spawnEnemy(
          'red_tape_clerk',
          Math.max(2780, enemy.sprite.x - 120),
          this.stage.groundY - 28,
          2760,
          this.stage.width - 140
        );
      }
    }
  }

  private handleEnemyDefeated(enemy: LiveEnemy, knockDir: number): void {
    enemy.defeated = true;
    const body = enemy.sprite.body as Phaser.Physics.Arcade.Body;
    body.enable = false;

    // Recover any Baht snatched by Bag Snatchers / Neon Hustlers!
    if (enemy.stolenBahtHeld > 0) {
      this.store.addBaht(enemy.stolenBahtHeld);
      this.ui.showToast(t('hud.recoveredBaht', { baht: enemy.stolenBahtHeld }), 2800);
      enemy.stolenBahtHeld = 0;
    }

    this.store.recordEnemyDefeat(enemy.def.id);
    const expRes = this.store.gainExp(enemy.def.expReward);
    if (expRes.leveledUp) {
      soundEngine.playSfx('levelup');
      this.ui.showToast(t('hud.levelUp', { lv: expRes.newLevel }), 3400);
    }

    // Spawn Baht & Item drops
    const bahtDrop = Phaser.Math.Between(enemy.def.bahtMin, enemy.def.bahtMax);
    this.spawnLootDrop(enemy.sprite.x, enemy.sprite.y - 8, bahtDrop, undefined);
    if (enemy.def.dropItemId && Math.random() < (enemy.def.dropChance ?? 0.2)) {
      this.spawnLootDrop(enemy.sprite.x + 10, enemy.sprite.y - 12, undefined, enemy.def.dropItemId);
    }

    // Non-lethal comedy exit: human enemies wave & sprint away, critters hop off in a puff!
    enemy.sprite.play(`enemy_${enemy.def.spriteRow}_hurt`);
    if (enemy.def.isHuman) {
      enemy.sprite.setFlipX(knockDir < 0);
      this.tweens.add({
        targets: enemy.sprite,
        x: enemy.sprite.x + knockDir * 95,
        alpha: 0,
        duration: 520,
        onComplete: () => enemy.sprite.destroy()
      });
    } else {
      this.tweens.add({
        targets: enemy.sprite,
        y: enemy.sprite.y - 22,
        alpha: 0,
        angle: knockDir * 45,
        duration: 380,
        onComplete: () => enemy.sprite.destroy()
      });
    }

    if (enemy.def.isBoss) {
      this.store.markBossDefeated(enemy.def.id);
      this.ui.setBossHud(null);
      soundEngine.playTrack(this.stage.bgmTrack);
      const defeatKey = `bosses.${enemy.def.id}.defeat`;
      this.ui.showToast(t(defeatKey), 4200);

      // Stage 3 Uncle Turbo triggers the short Tuk-Tuk escape ride!
      if (enemy.def.id === 'uncle_turbo_boss' && this.stage.hasTukTukSection) {
        this.time.delayedCall(900, () => this.startTukTukEscape());
      }

      // Stage 7 Final Boss triggers the Ending Decision!
      if (enemy.def.id === 'director_boss') {
        this.time.delayedCall(500, () => {
          this.ui.openFinalChoiceModal();
        });
      }
    }
  }

  private spawnLootDrop(x: number, y: number, baht?: number, itemId?: ItemId): void {
    const frame = itemId ? ITEMS[itemId].iconFrame : 14;
    const sp = this.physics.add.sprite(x, y, 'items', frame).setDepth(5);
    const body = sp.body as Phaser.Physics.Arcade.Body;
    body.setGravityY(520);
    body.setBounce(0.35);
    body.setCollideWorldBounds(true);
    body.setVelocity(Phaser.Math.Between(-45, 45), -145);
    this.physics.add.collider(sp, this.solids);
    this.physics.add.collider(sp, this.thinPlatforms);
    this.lootDrops.push({ sprite: sp, baht, itemId, ttlMs: 18000 });
  }

  private updateEnemies(delta: number): void {
    let closestBoss: LiveEnemy | null = null;

    for (const enemy of this.liveEnemies) {
      if (enemy.defeated || !enemy.sprite.active) continue;
      const sp = enemy.sprite;
      const body = sp.body as Phaser.Physics.Arcade.Body;
      const distX = this.hero.x - sp.x;
      const distY = this.hero.y - sp.y;
      const absX = Math.abs(distX);
      const absY = Math.abs(distY);

      if (enemy.shieldedMs > 0) {
        enemy.shieldedMs = Math.max(0, enemy.shieldedMs - delta);
        sp.setTint(enemy.shieldedMs > 0 ? 0x8f8c9e : 0xffffff);
      }

      if (enemy.hurtMs > 0) {
        enemy.hurtMs = Math.max(0, enemy.hurtMs - delta);
        sp.play(`enemy_${enemy.def.spriteRow}_hurt`, true);
        continue;
      }

      if (enemy.attackCooldownMs > 0) {
        enemy.attackCooldownMs = Math.max(0, enemy.attackCooldownMs - delta);
      }
      if (enemy.actionFlashMs > 0) {
        enemy.actionFlashMs = Math.max(0, enemy.actionFlashMs - delta);
      }

      if (enemy.def.isBoss && absX < 340) {
        closestBoss = enemy;
        soundEngine.playTrack('boss');
      }

      // AI Behaviors
      const bh = enemy.def.behavior;
      if (bh === 'swooper' || bh === 'ghost') {
        if (sp.x <= enemy.patrolMinX) enemy.dir = 1;
        if (sp.x >= enemy.patrolMaxX) enemy.dir = -1;
        if (absX < 150) enemy.dir = distX >= 0 ? 1 : -1;
        body.setVelocityX(enemy.dir * enemy.def.speed);
        const targetY =
          absX < 115
            ? Phaser.Math.Linear(sp.y, this.hero.y - 6, 0.05)
            : enemy.baseY + Math.sin(this.time.now * 0.005 + sp.x) * 14;
        body.setVelocityY((targetY - sp.y) * 4);
      } else if (bh === 'squirter') {
        body.setVelocityX(0);
        if (absX < 175 && enemy.attackCooldownMs <= 0) {
          enemy.attackCooldownMs = 2100;
          enemy.actionFlashMs = 400;
          this.fireEnemyProjectile(sp.x, sp.y - 10, distX >= 0 ? 95 : -95, -165, 3, enemy.def.attack, true);
        }
      } else if (bh === 'thrower' || bh === 'charmer' || bh === 'miniboss_madam') {
        if (sp.x <= enemy.patrolMinX) enemy.dir = 1;
        if (sp.x >= enemy.patrolMaxX) enemy.dir = -1;
        if (absX < (enemy.def.isBoss ? 520 : 180)) enemy.dir = distX >= 0 ? 1 : -1;
        body.setVelocityX(absX < 54 ? 0 : enemy.dir * enemy.def.speed * (enemy.def.isBoss ? 0.9 : 0.65));

        if (absX < 220 && absY < 70 && enemy.attackCooldownMs <= 0) {
          const isCharm = bh === 'charmer' || bh === 'miniboss_madam';
          enemy.attackCooldownMs = bh === 'miniboss_madam' ? 1350 : 1950;
          enemy.actionFlashMs = 350;
          this.fireEnemyProjectile(
            sp.x + enemy.dir * 14,
            sp.y - 6,
            enemy.dir * 135,
            0,
            isCharm ? 4 : 5,
            enemy.def.attack,
            false,
            isCharm ? sp.x : undefined,
            isCharm ? enemy.def.stealsBaht : undefined
          );
        }
      } else if (bh === 'miniboss_snatcher') {
        if (enemy.snatcherFleeMs > 0) {
          enemy.snatcherFleeMs = Math.max(0, enemy.snatcherFleeMs - delta);
          if (sp.x <= enemy.patrolMinX + 16) enemy.dir = 1;
          else if (sp.x >= enemy.patrolMaxX - 16) enemy.dir = -1;
          else enemy.dir = distX > 0 ? -1 : 1;
          body.setVelocityX(enemy.dir * enemy.def.speed * 1.1);
        } else {
          enemy.dir = distX >= 0 ? 1 : -1;
          body.setVelocityX(enemy.dir * enemy.def.speed);
        }
      } else if (bh === 'boss_governor' || bh === 'boss_director' || bh === 'miniboss_turbo') {
        if (absX < 440) {
          enemy.dir = distX >= 0 ? 1 : -1;
          body.setVelocityX(enemy.dir * enemy.def.speed * (enemy.bossPhase >= 2 ? 1.15 : 0.85));
          if (enemy.attackCooldownMs <= 0) {
            enemy.attackCooldownMs = bh === 'boss_director' ? 1480 - enemy.bossPhase * 150 : 1600;
            enemy.actionFlashMs = 360;
            // Spread of bribe envelopes / KPI paperwork!
            const count = enemy.bossPhase >= 3 ? 3 : enemy.bossPhase === 2 ? 2 : 1;
            for (let i = 0; i < count; i++) {
              this.fireEnemyProjectile(
                sp.x + enemy.dir * 16,
                sp.y - 8 - i * 8,
                enemy.dir * (145 + i * 20),
                i === 0 ? 0 : -55 * i,
                5,
                enemy.def.attack,
                i > 0
              );
            }
          }
        } else {
          body.setVelocityX(0);
        }
      } else {
        // Standard chaser / rider patrol & aggro
        if (absX < 165 && absY < 56) {
          enemy.dir = distX >= 0 ? 1 : -1;
          body.setVelocityX(enemy.dir * enemy.def.speed);
        } else {
          if (sp.x <= enemy.patrolMinX) enemy.dir = 1;
          if (sp.x >= enemy.patrolMaxX) enemy.dir = -1;
          body.setVelocityX(enemy.dir * enemy.def.speed * 0.7);
        }
      }

      sp.setFlipX(enemy.dir < 0);
      if (enemy.actionFlashMs > 0) {
        sp.play(`enemy_${enemy.def.spriteRow}_attack`, true);
      } else if (Math.abs(body.velocity.x) > 5) {
        sp.play(`enemy_${enemy.def.spriteRow}_move`, true);
      } else {
        sp.play(`enemy_${enemy.def.spriteRow}_idle`, true);
      }

      // Contact damage check with Hero
      if (this.invulnMs <= 0 && absX < (enemy.def.width + 12) / 2 && absY < (enemy.def.height + 26) / 2) {
        enemy.actionFlashMs = 280;
        this.hurtHero(enemy.def.attack, this.hero.x >= sp.x ? 1 : -1);
        // Bag Snatcher Baht-steal mechanic!
        if (
          enemy.def.stealsBaht &&
          enemy.stolenBahtHeld === 0 &&
          this.store.getState().baht > 0 &&
          !this.godMode
        ) {
          const stolen = Math.min(this.store.getState().baht, enemy.def.stealsBaht);
          if (stolen > 0) {
            this.store.addBaht(-stolen);
            enemy.stolenBahtHeld += stolen;
            enemy.snatcherFleeMs = 1500;
            this.ui.showToast(t('hud.stolenBaht', { baht: stolen }), 3000);
          }
        }
      }
    }

    if (closestBoss) {
      this.ui.setBossHud({
        nameKey: closestBoss.def.nameKey,
        hp: closestBoss.hp,
        maxHp: closestBoss.maxHp
      });
    } else {
      this.ui.setBossHud(null);
    }
  }

  private fireEnemyProjectile(
    x: number,
    y: number,
    vx: number,
    vy: number,
    vfxFrame: number,
    damage: number,
    useGravity: boolean,
    pullTowardX?: number,
    stealBaht?: number
  ): void {
    const sp = this.physics.add.sprite(x, y, 'vfx', vfxFrame).setDepth(8);
    const body = sp.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(useGravity);
    if (useGravity) body.setGravityY(380);
    body.setVelocity(vx, vy);
    this.projectiles.push({
      sprite: sp,
      fromPlayer: false,
      damage,
      pullTowardX,
      stealBaht,
      ttlMs: 2600
    });
  }

  private updateProjectiles(delta: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i]!;
      p.ttlMs -= delta;
      if (p.ttlMs <= 0 || !p.sprite.active) {
        p.sprite.destroy();
        this.projectiles.splice(i, 1);
        continue;
      }

      if (p.fromPlayer) {
        let hit = false;
        for (const enemy of this.liveEnemies) {
          if (enemy.defeated) continue;
          if (
            Math.abs(enemy.sprite.x - p.sprite.x) < 20 &&
            Math.abs(enemy.sprite.y - p.sprite.y) < 22
          ) {
            const push = (p.sprite.body as Phaser.Physics.Arcade.Body).velocity.x >= 0 ? 1 : -1;
            this.damageEnemy(enemy, p.damage, false, push);
            hit = true;
            break;
          }
        }
        if (hit) {
          p.sprite.destroy();
          this.projectiles.splice(i, 1);
        }
      } else {
        if (
          this.invulnMs <= 0 &&
          Math.abs(this.hero.x - p.sprite.x) < 15 &&
          Math.abs(this.hero.y - p.sprite.y) < 20
        ) {
          const knockDir = p.pullTowardX !== undefined
            ? p.pullTowardX >= this.hero.x ? 1 : -1 // Charm Heart pulls Somchai TOWARD the bar!
            : this.hero.x >= p.sprite.x ? 1 : -1;
          this.hurtHero(p.damage, knockDir, p.pullTowardX !== undefined ? 185 : 115);
          if (p.stealBaht && !this.godMode && this.store.getState().baht > 0) {
            const tab = Math.min(this.store.getState().baht, p.stealBaht);
            this.store.addBaht(-tab);
            this.spawnFloatingText(this.hero.x, this.hero.y - 34, `-${tab}฿`, '#ff52a2');
          }
          p.sprite.destroy();
          this.projectiles.splice(i, 1);
        }
      }
    }
  }

  private hurtHero(rawDamage: number, knockDir: number, knockForce = 115): void {
    if (this.invulnMs > 0 || this.defeatedSeqMs > 0) return;
    if (this.godMode) {
      this.invulnMs = 400;
      this.spawnFloatingText(this.hero.x, this.hero.y - 24, 'GOD', '#5cffcc');
      return;
    }

    this.isClimbing = false;
    this.activeClimb = null;
    const body = this.hero.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(true);
    body.setVelocity(knockDir * knockForce, -155);

    this.invulnMs = 950;
    this.hurtStunMs = 240;
    soundEngine.playSfx('hurt');

    const { died, actual } = this.store.takeDamage(rawDamage);
    this.spawnFloatingText(this.hero.x, this.hero.y - 24, `-${actual}`, '#ff52a2');

    if (died) {
      body.setVelocity(0, 0);
      this.defeatedSeqMs = 1150;
    }
  }

  private updatePickupsAndLoot(delta: number): void {
    // Stage fixed pickups
    for (let i = this.livePickups.length - 1; i >= 0; i--) {
      const pk = this.livePickups[i]!;
      if (
        Math.abs(this.hero.x - pk.sprite.x) < 20 &&
        Math.abs(this.hero.y - pk.sprite.y) < 26
      ) {
        this.store.markPickupCollected(pk.spec.id);
        this.store.giveItem(pk.spec.itemId, 1);
        if (pk.spec.bahtAmount) {
          this.store.addBaht(pk.spec.bahtAmount);
        }
        soundEngine.playSfx('coin');
        const label = t(ITEMS[pk.spec.itemId].nameKey);
        this.spawnFloatingText(
          pk.sprite.x,
          pk.sprite.y - 14,
          pk.spec.bahtAmount ? `+${label} +${pk.spec.bahtAmount}฿` : `+${label}`,
          '#5cffcc'
        );
        pk.sprite.destroy();
        this.livePickups.splice(i, 1);
      }
    }

    // Dynamic enemy loot drops
    for (let i = this.lootDrops.length - 1; i >= 0; i--) {
      const d = this.lootDrops[i]!;
      d.ttlMs -= delta;
      if (d.ttlMs <= 0) {
        d.sprite.destroy();
        this.lootDrops.splice(i, 1);
        continue;
      }
      if (
        Math.abs(this.hero.x - d.sprite.x) < 20 &&
        Math.abs(this.hero.y - d.sprite.y) < 24
      ) {
        if (d.baht) {
          this.store.addBaht(d.baht);
          this.spawnFloatingText(d.sprite.x, d.sprite.y - 10, `+${d.baht}฿`, '#ffe680');
        }
        if (d.itemId) {
          this.store.giveItem(d.itemId, 1);
          this.spawnFloatingText(d.sprite.x, d.sprite.y - 18, `+${t(ITEMS[d.itemId].nameKey)}`, '#78cf6b');
        }
        soundEngine.playSfx('coin');
        d.sprite.destroy();
        this.lootDrops.splice(i, 1);
      }
    }
  }

  private updateNpcMarkersAndInteractions(interactJustPressed: boolean): void {
    let hint = '';

    // Update '!' and '?' overhead markers on all NPCs
    for (const n of this.liveNpcs) {
      const turnInReady =
        n.spec.questTurnInId !== undefined &&
        this.store.getQuestStatus(n.spec.questTurnInId) === 'ready';
      const giveAvailable =
        n.spec.questGiveId !== undefined &&
        this.store.getQuestStatus(n.spec.questGiveId) === 'available';

      if (turnInReady) {
        n.marker.setFrame(16).setVisible(true);
        n.marker.y = n.spec.y - 48 + Math.sin(this.time.now * 0.008) * 2.5;
      } else if (giveAvailable) {
        n.marker.setFrame(15).setVisible(true);
        n.marker.y = n.spec.y - 48 + Math.sin(this.time.now * 0.008) * 2.5;
      } else {
        n.marker.setVisible(false);
      }

      if (Math.abs(this.hero.x - n.spec.x) < 28 && Math.abs(this.hero.y - (n.spec.y - 18)) < 32) {
        hint = `${t('hud.interactHint')}: ${t(n.spec.nameKey)}`;
        if (interactJustPressed && !this.isClimbing) {
          (this.hero.body as Phaser.Physics.Arcade.Body).setVelocityX(0);
          this.hero.anims.play('hero_talk', true);
          this.ui.openNpcDialogue(n.spec);
          return;
        }
      }
    }

    // Spirit House Checkpoints
    for (const cp of this.liveCheckpoints) {
      const activeCp = this.store.getState().checkpointId === cp.id;
      cp.sprite.setFrame(activeCp ? 1 : 0);
      if (Math.abs(this.hero.x - cp.x) < 28 && Math.abs(this.hero.y - (cp.y - 18)) < 34) {
        // Autosave on first touch OR full heal + save on Up press!
        if (!activeCp) {
          this.store.setCheckpoint(this.stage.id, cp.id, cp.x, cp.y, true);
          soundEngine.playSfx('save');
          this.ui.showToast(t('hud.checkpointSaved'), 2600);
        }
        hint = t('hud.interactHint');
        if (interactJustPressed && !this.isClimbing) {
          this.store.setCheckpoint(this.stage.id, cp.id, cp.x, cp.y, true);
          soundEngine.playSfx('save');
          this.ui.showToast(t('hud.checkpointSaved'), 2600);
          return;
        }
      }
    }

    // Stage Exit Signpost
    if (
      Math.abs(this.hero.x - this.stage.exitX) < 32 &&
      Math.abs(this.hero.y - (this.stage.exitY - 18)) < 38
    ) {
      const bossBlocking =
        this.stage.bossSpawn !== undefined &&
        !this.store.isBossDefeated(this.stage.bossSpawn.enemyId);
      if (bossBlocking) {
        hint = t('hud.bossIncoming');
      } else {
        hint = t('hud.exitHint');
        if (interactJustPressed && !this.isClimbing) {
          this.advanceToNextStage();
          return;
        }
      }
    }

    this.ui.setInteractHint(hint);
  }

  private advanceToNextStage(): void {
    const nextId = this.stage.id + 1;
    if (STAGES[nextId]) {
      soundEngine.playSfx('quest');
      this.ui.showToast(t('hud.stageClear'), 2400);
      this.loadStage(nextId, true);
    } else {
      // Stage 7 Penthouse Exit triggers the Final Ending Decision!
      this.store.saveToStorage();
      this.ui.openFinalChoiceModal();
    }
  }

  private updateCompanion(delta: number): void {
    if (!this.store.getState().hasDogCompanion) return;
    this.ensureCompanionSprite();
    if (!this.companionSprite) return;

    const targetX = this.hero.x - this.facing * 24;
    const targetY = this.hero.y + 2;
    this.companionSprite.x = Phaser.Math.Linear(this.companionSprite.x, targetX, 0.14);
    this.companionSprite.y = Phaser.Math.Linear(this.companionSprite.y, targetY, 0.18);
    this.companionSprite.setFlipX(this.facing < 0);

    if (this.companionBiteCooldownMs > 0) {
      this.companionBiteCooldownMs = Math.max(0, this.companionBiteCooldownMs - delta);
      return;
    }

    for (const enemy of this.liveEnemies) {
      if (enemy.defeated) continue;
      if (
        Math.abs(enemy.sprite.x - this.hero.x) < 68 &&
        Math.abs(enemy.sprite.y - this.hero.y) < 34
      ) {
        this.companionBiteCooldownMs = 2200;
        this.companionSprite.x = enemy.sprite.x - this.facing * 14;
        this.companionSprite.play('enemy_13_attack');
        this.time.delayedCall(220, () => this.companionSprite?.play('enemy_13_move'));
        const biteDmg = Math.max(5, Math.round(this.store.getAttackPower() * 0.55));
        this.damageEnemy(enemy, biteDmg, false, this.facing);
        break;
      }
    }
  }

  private checkEnvironmentalHazardsAndSecrets(): void {
    // Hidden zone discovery toast + bonus EXP
    const hz = this.stage.hiddenZoneRect;
    if (
      !this.hiddenDiscoveredInStage &&
      this.hero.x >= hz.x &&
      this.hero.x <= hz.x + hz.w &&
      this.hero.y >= hz.y &&
      this.hero.y <= hz.y + hz.h
    ) {
      this.hiddenDiscoveredInStage = true;
      const flag = `hidden_s${this.stage.id}`;
      if (!this.store.hasFlag(flag)) {
        this.store.setFlag(flag, true);
        this.store.gainExp(35);
      }
      soundEngine.playSfx('quest');
      this.ui.showToast(t('hud.hiddenFound', { name: t(hz.labelKey) }), 3400);
    }

    // Stage 6 Khlong Toei deep floodwater hazard: non-punishing upward splash rescue onto rafts!
    if (this.stage.floodWaterY !== undefined && this.hero.y > this.stage.floodWaterY + 6) {
      this.hurtHero(8, 0, 0);
      (this.hero.body as Phaser.Physics.Arcade.Body).setVelocityY(-360);
    }
  }

  // ==========================================================================
  // STAGE 3: PLAYABLE TUK-TUK ESCAPE SECTION
  // ==========================================================================
  private startTukTukEscape(): void {
    this.tukTukActive = true;
    this.tukTukTimerMs = 8500;
    this.tukTukObstacleCooldownMs = 900;
    const body = this.hero.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);
    this.hero.x = Math.min(this.stage.width - 750, Math.max(400, this.hero.x));
    this.hero.y = this.stage.groundY - 32;
    this.tukTukSprite = this.add
      .sprite(this.hero.x, this.stage.groundY - 24, 'props', 6)
      .setDepth(7);
    this.ui.showToast(t('hud.tuktukStart'), 3600);
  }

  private updateTukTukEscape(delta: number, jumpJustPressed: boolean): void {
    this.tukTukTimerMs -= delta;
    const body = this.hero.body as Phaser.Physics.Arcade.Body;
    const grounded = body.blocked.down || body.touching.down;

    // Auto-scroll eastward toward freedom while jumping gem-shop roadblocks!
    body.setVelocityX(145);
    if (jumpJustPressed && grounded) {
      body.setVelocityY(-295);
      soundEngine.playSfx('jump');
    }

    if (this.tukTukSprite) {
      this.tukTukSprite.x = this.hero.x + 2;
      this.tukTukSprite.y = this.hero.y + 4;
      this.tukTukSprite.setFrame(Math.floor(this.time.now / 120) % 2 === 0 ? 6 : 7);
    }

    this.tukTukObstacleCooldownMs -= delta;
    if (this.tukTukObstacleCooldownMs <= 0 && this.tukTukTimerMs > 1500) {
      this.tukTukObstacleCooldownMs = 1350;
      this.fireEnemyProjectile(
        this.hero.x + 220,
        this.stage.groundY - 14,
        -95,
        0,
        5,
        12,
        false
      );
    }
    this.updateProjectiles(delta);

    if (this.tukTukTimerMs <= 0 || this.hero.x >= this.stage.exitX - 60) {
      this.tukTukActive = false;
      this.tukTukSprite?.destroy();
      this.tukTukSprite = undefined;
      body.setVelocity(0, -180);
      soundEngine.playSfx('quest');
      this.ui.showToast(t('hud.tuktukEscaped'), 3200);
    }
  }

  private findOverlappingClimb(): ClimbSpec | null {
    for (const cl of this.stage.climbs) {
      if (
        Math.abs(this.hero.x - cl.x) <= 13 &&
        this.hero.y >= cl.yTop - 16 &&
        this.hero.y <= cl.yBottom + 4
      ) {
        return cl;
      }
    }
    return null;
  }

  private hasImmediateGroundInteractable(): boolean {
    for (const n of this.liveNpcs) {
      if (Math.abs(this.hero.x - n.spec.x) < 26 && Math.abs(this.hero.y - (n.spec.y - 18)) < 30) {
        return true;
      }
    }
    for (const cp of this.liveCheckpoints) {
      if (Math.abs(this.hero.x - cp.x) < 26 && Math.abs(this.hero.y - (cp.y - 18)) < 30) {
        return true;
      }
    }
    if (
      Math.abs(this.hero.x - this.stage.exitX) < 28 &&
      Math.abs(this.hero.y - (this.stage.exitY - 18)) < 34
    ) {
      return true;
    }
    return false;
  }

  private spawnFloatingText(x: number, y: number, label: string, color: string): void {
    const txt = this.add
      .text(x, y, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color,
        stroke: '#14101c',
        strokeThickness: 3
      })
      .setOrigin(0.5)
      .setResolution(2)
      .setDepth(20);

    this.tweens.add({
      targets: txt,
      y: y - 20,
      alpha: 0,
      duration: 680,
      onComplete: () => txt.destroy()
    });
  }

  private updateParallax(): void {
    const camX = this.cameras.main.scrollX;
    const factors = [0.06, 0.18, 0.42, 0.68];
    this.parallaxLayers.forEach((layer, idx) => {
      layer.tilePositionX = Math.round(camX * (factors[idx] ?? 0.3));
    });
  }
}
