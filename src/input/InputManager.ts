import Phaser from 'phaser';

export interface VirtualButtonState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jump: boolean;
  attack: boolean;
  skill1: boolean;
  skill2: boolean;
  skill3: boolean;
  interact: boolean;
}

export interface FrameInput {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jumpHeld: boolean;
  jumpJustPressed: boolean;
  attackJustPressed: boolean;
  skill1JustPressed: boolean;
  skill2JustPressed: boolean;
  skill3JustPressed: boolean;
  interactJustPressed: boolean;
  inventoryJustPressed: boolean;
  questLogJustPressed: boolean;
  pauseJustPressed: boolean;
}

export class InputManager {
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyX?: Phaser.Input.Keyboard.Key;
  private keyZ?: Phaser.Input.Keyboard.Key;
  private keyA?: Phaser.Input.Keyboard.Key;
  private keyS?: Phaser.Input.Keyboard.Key;
  private keyD?: Phaser.Input.Keyboard.Key;
  private keyI?: Phaser.Input.Keyboard.Key;
  private keyQ?: Phaser.Input.Keyboard.Key;
  private keyEsc?: Phaser.Input.Keyboard.Key;

  public touch: VirtualButtonState = {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    attack: false,
    skill1: false,
    skill2: false,
    skill3: false,
    interact: false
  };

  private prevJump = false;
  private prevAttack = false;
  private prevSkill1 = false;
  private prevSkill2 = false;
  private prevSkill3 = false;
  private prevInteract = false;
  private prevInventory = false;
  private prevQuestLog = false;
  private prevPause = false;
  private latchedCodes = new Set<string>();
  private keyListenerAttached = false;

  attachScene(scene: Phaser.Scene): void {
    if (typeof window !== 'undefined' && !this.keyListenerAttached) {
      this.keyListenerAttached = true;
      window.addEventListener('keydown', (ev) => {
        if (ev.repeat) return;
        this.latchedCodes.add(ev.code);
      });
    }
    const kb = scene.input.keyboard;
    if (!kb) return;
    // Note: No Ctrl or Alt bindings per spec!
    this.cursors = kb.createCursorKeys();
    this.keyX = kb.addKey(Phaser.Input.Keyboard.KeyCodes.X);
    this.keyZ = kb.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
    this.keyA = kb.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyS = kb.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    this.keyD = kb.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyI = kb.addKey(Phaser.Input.Keyboard.KeyCodes.I);
    this.keyQ = kb.addKey(Phaser.Input.Keyboard.KeyCodes.Q);
    this.keyEsc = kb.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
  }

  poll(typingInInput = false): FrameInput {
    if (typingInInput) {
      this.latchedCodes.clear();
      return {
        left: false,
        right: false,
        up: false,
        down: false,
        jumpHeld: false,
        jumpJustPressed: false,
        attackJustPressed: false,
        skill1JustPressed: false,
        skill2JustPressed: false,
        skill3JustPressed: false,
        interactJustPressed: false,
        inventoryJustPressed: false,
        questLogJustPressed: false,
        pauseJustPressed: false
      };
    }

    // Standard Gamepad polling
    let gpLeft = false;
    let gpRight = false;
    let gpUp = false;
    let gpDown = false;
    let gpJump = false;
    let gpAttack = false;
    let gpSkill1 = false;
    let gpSkill2 = false;
    let gpSkill3 = false;
    let gpInteract = false;
    let gpInv = false;
    let gpQuest = false;
    let gpPause = false;

    if (typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function') {
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (pad) {
        const axX = pad.axes[0] ?? 0;
        const axY = pad.axes[1] ?? 0;
        gpLeft = axX < -0.35 || Boolean(pad.buttons[14]?.pressed);
        gpRight = axX > 0.35 || Boolean(pad.buttons[15]?.pressed);
        gpUp = axY < -0.35 || Boolean(pad.buttons[12]?.pressed);
        gpDown = axY > 0.35 || Boolean(pad.buttons[13]?.pressed);
        gpJump = Boolean(pad.buttons[0]?.pressed); // A / Cross
        gpInteract = Boolean(pad.buttons[1]?.pressed); // B / Circle
        gpAttack = Boolean(pad.buttons[2]?.pressed); // X / Square
        gpSkill1 = Boolean(pad.buttons[3]?.pressed); // Y / Triangle
        gpSkill2 = Boolean(pad.buttons[4]?.pressed); // LB
        gpSkill3 = Boolean(pad.buttons[5]?.pressed); // RB
        gpInv = Boolean(pad.buttons[8]?.pressed); // Select
        gpPause = Boolean(pad.buttons[9]?.pressed); // Start
        gpQuest = Boolean(pad.buttons[11]?.pressed); // R3
      }
    }

    const left = Boolean(this.cursors?.left?.isDown) || gpLeft || this.touch.left;
    const right = Boolean(this.cursors?.right?.isDown) || gpRight || this.touch.right;
    const up = Boolean(this.cursors?.up?.isDown) || gpUp || this.touch.up;
    const down = Boolean(this.cursors?.down?.isDown) || gpDown || this.touch.down;

    const consumeLatch = (code: string): boolean => {
      if (this.latchedCodes.has(code)) {
        this.latchedCodes.delete(code);
        return true;
      }
      return false;
    };

    const kbJumpJust = consumeLatch('KeyX') || (this.keyX ? Phaser.Input.Keyboard.JustDown(this.keyX) : false);
    const kbAttackJust = consumeLatch('KeyZ') || (this.keyZ ? Phaser.Input.Keyboard.JustDown(this.keyZ) : false);
    const kbSkill1Just = consumeLatch('KeyA') || (this.keyA ? Phaser.Input.Keyboard.JustDown(this.keyA) : false);
    const kbSkill2Just = consumeLatch('KeyS') || (this.keyS ? Phaser.Input.Keyboard.JustDown(this.keyS) : false);
    const kbSkill3Just = consumeLatch('KeyD') || (this.keyD ? Phaser.Input.Keyboard.JustDown(this.keyD) : false);
    const kbInteractJust = consumeLatch('ArrowUp') || (this.cursors?.up ? Phaser.Input.Keyboard.JustDown(this.cursors.up) : false);
    const kbInvJust = consumeLatch('KeyI') || (this.keyI ? Phaser.Input.Keyboard.JustDown(this.keyI) : false);
    const kbQuestJust = consumeLatch('KeyQ') || (this.keyQ ? Phaser.Input.Keyboard.JustDown(this.keyQ) : false);
    const kbPauseJust = consumeLatch('Escape') || (this.keyEsc ? Phaser.Input.Keyboard.JustDown(this.keyEsc) : false);
    this.latchedCodes.clear();

    const jumpHeld = Boolean(this.keyX?.isDown) || gpJump || this.touch.jump;
    const nonKbAttack = gpAttack || this.touch.attack;
    const nonKbSkill1 = gpSkill1 || this.touch.skill1;
    const nonKbSkill2 = gpSkill2 || this.touch.skill2;
    const nonKbSkill3 = gpSkill3 || this.touch.skill3;
    const nonKbInteract = gpInteract || this.touch.interact;
    const nonKbJump = gpJump || this.touch.jump;

    const out: FrameInput = {
      left,
      right,
      up,
      down,
      jumpHeld,
      jumpJustPressed: kbJumpJust || (nonKbJump && !this.prevJump),
      attackJustPressed: kbAttackJust || (nonKbAttack && !this.prevAttack),
      skill1JustPressed: kbSkill1Just || (nonKbSkill1 && !this.prevSkill1),
      skill2JustPressed: kbSkill2Just || (nonKbSkill2 && !this.prevSkill2),
      skill3JustPressed: kbSkill3Just || (nonKbSkill3 && !this.prevSkill3),
      interactJustPressed: kbInteractJust || (nonKbInteract && !this.prevInteract),
      inventoryJustPressed: kbInvJust || (gpInv && !this.prevInventory),
      questLogJustPressed: kbQuestJust || (gpQuest && !this.prevQuestLog),
      pauseJustPressed: kbPauseJust || (gpPause && !this.prevPause)
    };

    this.prevJump = nonKbJump;
    this.prevAttack = nonKbAttack;
    this.prevSkill1 = nonKbSkill1;
    this.prevSkill2 = nonKbSkill2;
    this.prevSkill3 = nonKbSkill3;
    this.prevInteract = nonKbInteract;
    this.prevInventory = gpInv;
    this.prevQuestLog = gpQuest;
    this.prevPause = gpPause;

    return out;
  }
}
