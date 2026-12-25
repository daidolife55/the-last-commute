import { soundEngine } from '../audio/SoundEngine';
import { EndingDef } from '../data/endings';
import { ITEMS, WEAPON_ORDER } from '../data/items';
import { QUEST_LIST, QUESTS } from '../data/quests';
import { SKILL_ORDER, SKILLS } from '../data/skills';
import { STAGES } from '../data/stages';
import { formatThaiSafeHtml, getLocale, onLocaleChange, t, toggleLocale } from '../i18n/i18n';
import { InputManager, VirtualButtonState } from '../input/InputManager';
import { GameStore } from '../state/GameStore';
import {
  ConsumableId,
  ItemId,
  NpcPlacement,
  RandomEventDef,
  SkillId,
  WeaponId
} from '../types';

export interface ActiveBossHud {
  nameKey: string;
  hp: number;
  maxHp: number;
}

export interface OverlayCallbacks {
  onStartNewGame: (playerName: string) => void;
  onContinueGame: () => void;
  onReturnToTitle: () => void;
  onWarpStage: (stageId: number) => void;
  onToggleGodMode: () => boolean;
  onTriggerDebugEvent: () => void;
  onModalStateChange: (paused: boolean) => void;
  onFinalEndingChoice?: (choice: 'resign' | 'mooping' | 'accept_vp') => void;
}

type ModalState =
  | { kind: 'none' }
  | { kind: 'title'; showRename: boolean }
  | {
      kind: 'dialogue';
      npc: NpcPlacement;
      pages: string[];
      pageIndex: number;
      puzzleMode?: boolean;
      puzzleReply?: string;
    }
  | { kind: 'shop'; vendorNameKey: string; items: ItemId[]; feedback?: string }
  | { kind: 'inventory' }
  | { kind: 'questLog' }
  | { kind: 'event'; event: RandomEventDef; outcomeKey?: string }
  | { kind: 'pause' }
  | { kind: 'finalChoice' }
  | { kind: 'ending'; ending: EndingDef };

function assetUrl(relPath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  return `${base.replace(/\/$/, '')}/${relPath.replace(/^\//, '')}`;
}

export class OverlayUI {
  private root: HTMLElement;
  private store: GameStore;
  private input: InputManager;
  private callbacks: OverlayCallbacks;
  private modal: ModalState = { kind: 'none' };
  private toastText = '';
  private toastTimer: number | null = null;
  private interactHintText = '';
  private bossHud: ActiveBossHud | null = null;
  private skillCooldowns: Record<SkillId, number> = {
    briefcase_spin: 0,
    overtime_rage: 0,
    passive_email: 0
  };
  private debugEnabled = false;
  private godModeActive = false;
  private forceTouchVisible = false;
  private typingInInput = false;

  constructor(store: GameStore, input: InputManager, callbacks: OverlayCallbacks) {
    const el = document.getElementById('ui-overlay');
    if (!el) throw new Error('Missing #ui-overlay container');
    this.root = el;
    this.store = store;
    this.input = input;
    this.callbacks = callbacks;
    this.debugEnabled =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('debug') === '1';

    this.store.subscribe(() => {
      if (this.modal.kind !== 'title' || !this.modal.showRename) {
        this.render();
      }
    });
    onLocaleChange(() => this.render());
  }

  isTyping(): boolean {
    return this.typingInInput;
  }

  isModalBlockingGameplay(): boolean {
    return this.modal.kind !== 'none';
  }

  getModalKind(): ModalState['kind'] {
    return this.modal.kind;
  }

  showTitleScreen(): void {
    this.modal = { kind: 'title', showRename: false };
    this.bossHud = null;
    this.callbacks.onModalStateChange(true);
    this.render();
  }

  enterGameplayHud(): void {
    this.modal = { kind: 'none' };
    this.typingInInput = false;
    this.callbacks.onModalStateChange(false);
    this.render();
  }

  showToast(text: string, durationMs = 2800): void {
    this.toastText = text;
    if (this.toastTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.toastTimer);
    }
    this.render();
    if (typeof window !== 'undefined') {
      this.toastTimer = window.setTimeout(() => {
        this.toastText = '';
        this.render();
      }, durationMs);
    }
  }

  setInteractHint(hint: string): void {
    if (this.interactHintText !== hint) {
      this.interactHintText = hint;
      if (this.modal.kind === 'none') {
        const hintEl = document.getElementById('hud-interact-hint');
        if (hintEl) {
          hintEl.innerHTML = hint ? formatThaiSafeHtml(hint) : '';
          hintEl.style.display = hint ? 'block' : 'none';
          return;
        }
        this.render();
      }
    }
  }

  setBossHud(boss: ActiveBossHud | null): void {
    const same =
      (this.bossHud === null && boss === null) ||
      (this.bossHud !== null &&
        boss !== null &&
        this.bossHud.nameKey === boss.nameKey &&
        this.bossHud.hp === boss.hp &&
        this.bossHud.maxHp === boss.maxHp);
    if (same) return;
    this.bossHud = boss ? { ...boss } : null;
    if (this.modal.kind === 'none') {
      this.render();
    }
  }

  setSkillCooldowns(cd: Record<SkillId, number>): void {
    this.skillCooldowns = cd;
  }

  openNpcDialogue(npc: NpcPlacement): void {
    soundEngine.playSfx('talk');
    const st = this.store.getState();

    // Check quest turn-in first!
    if (npc.questTurnInId && this.store.getQuestStatus(npc.questTurnInId) === 'ready') {
      const res = this.store.completeQuest(npc.questTurnInId);
      if (res.ok && res.def) {
        soundEngine.playSfx('quest');
        this.showToast(
          t('hud.questCompleted', {
            title: t(res.def.titleKey),
            baht: res.def.rewardBaht,
            exp: res.def.rewardExp
          }),
          3600
        );
      }
    }

    const questCompleted =
      (npc.questTurnInId && this.store.getQuestStatus(npc.questTurnInId) === 'completed') ||
      (npc.questGiveId && this.store.getQuestStatus(npc.questGiveId) === 'completed');

    const rawKeys =
      questCompleted && npc.afterQuestDialogueKeys && npc.afterQuestDialogueKeys.length > 0
        ? npc.afterQuestDialogueKeys
        : npc.dialogueKeys;

    const pages = rawKeys.map((k) => t(k, { player: st.playerName }));
    if (
      npc.streetSmartsBonusKey &&
      npc.streetSmartsMin !== undefined &&
      st.attributes.streetSmarts >= npc.streetSmartsMin
    ) {
      pages.push(t(npc.streetSmartsBonusKey, { player: st.playerName }));
    }

    if (npc.setsFlagOnTalk) {
      this.store.setFlag(npc.setsFlagOnTalk, true);
    }

    const hasUnsolvedPuzzle =
      Boolean(npc.puzzleChoices) &&
      npc.questGiveId !== undefined &&
      this.store.getQuestStatus(npc.questGiveId) === 'active';

    this.modal = {
      kind: 'dialogue',
      npc,
      pages,
      pageIndex: 0,
      puzzleMode: hasUnsolvedPuzzle
    };
    this.callbacks.onModalStateChange(true);
    this.render();
  }

  advanceDialogueOrConfirm(): void {
    if (this.modal.kind === 'dialogue') {
      const m = this.modal;
      if (m.pageIndex + 1 < m.pages.length) {
        soundEngine.playSfx('talk');
        m.pageIndex += 1;
        this.render();
        return;
      }
      // Accept quest if NPC gives one and it is still available
      if (m.npc.questGiveId && this.store.getQuestStatus(m.npc.questGiveId) === 'available') {
        const qDef = QUESTS[m.npc.questGiveId];
        if (this.store.acceptQuest(m.npc.questGiveId) && qDef) {
          soundEngine.playSfx('quest');
          this.showToast(t('hud.questAccepted', { title: t(qDef.titleKey) }), 3200);
          // If this quest is an immediate dialogue puzzle, reopen in puzzle mode!
          if (m.npc.puzzleChoices) {
            this.modal = {
              kind: 'dialogue',
              npc: m.npc,
              pages: [t(m.npc.puzzleChoices.promptKey)],
              pageIndex: 0,
              puzzleMode: true
            };
            this.render();
            return;
          }
        }
      }
      // Open shop automatically if NPC is a shopkeeper!
      if (m.npc.shopItems && m.npc.shopItems.length > 0) {
        this.openShop(m.npc.nameKey, m.npc.shopItems);
        return;
      }
      this.closeModal();
    } else if (this.modal.kind === 'event' && this.modal.outcomeKey) {
      this.closeModal();
    }
  }

  openShop(vendorNameKey: string, items: ItemId[]): void {
    soundEngine.playSfx('shop');
    this.modal = { kind: 'shop', vendorNameKey, items };
    this.callbacks.onModalStateChange(true);
    this.render();
  }

  toggleInventory(): void {
    if (this.modal.kind === 'inventory') {
      this.closeModal();
    } else if (this.modal.kind === 'none') {
      this.modal = { kind: 'inventory' };
      this.callbacks.onModalStateChange(true);
      this.render();
    }
  }

  toggleQuestLog(): void {
    if (this.modal.kind === 'questLog') {
      this.closeModal();
    } else if (this.modal.kind === 'none') {
      this.modal = { kind: 'questLog' };
      this.callbacks.onModalStateChange(true);
      this.render();
    }
  }

  togglePause(): void {
    if (this.modal.kind === 'pause') {
      this.closeModal();
    } else if (this.modal.kind === 'none') {
      this.modal = { kind: 'pause' };
      this.callbacks.onModalStateChange(true);
      this.render();
    } else if (
      this.modal.kind === 'inventory' ||
      this.modal.kind === 'questLog' ||
      this.modal.kind === 'shop'
    ) {
      this.closeModal();
    }
  }

  openRandomEvent(ev: RandomEventDef): void {
    if (this.modal.kind === 'finalChoice' || this.modal.kind === 'ending') return;
    soundEngine.playSfx('talk');
    this.modal = { kind: 'event', event: ev };
    this.callbacks.onModalStateChange(true);
    this.render();
  }

  openFinalChoiceModal(): void {
    if (this.modal.kind === 'ending') return;
    this.modal = { kind: 'finalChoice' };
    this.callbacks.onModalStateChange(true);
    this.render();
  }

  openEndingModal(ending: EndingDef): void {
    soundEngine.playTrack('ending');
    this.modal = { kind: 'ending', ending };
    this.callbacks.onModalStateChange(true);
    this.render();
  }

  closeModal(): void {
    this.modal = { kind: 'none' };
    this.typingInInput = false;
    this.callbacks.onModalStateChange(false);
    this.render();
  }

  private renderPortraitHtml(frame: number): string {
    const url = assetUrl('assets/portraits.png');
    const offsetPx = -frame * 64;
    return `<div class="pixel-portrait" style="background-image:url('${url}');background-position:${offsetPx}px 0;"></div>`;
  }

  private renderItemIconHtml(frame: number): string {
    const url = assetUrl('assets/items.png');
    const offsetPx = -frame * 24;
    return `<span class="pixel-item-icon" style="background-image:url('${url}');background-position:${offsetPx}px 0;"></span>`;
  }

  private getCurrentNextGoalText(): string {
    const st = this.store.getState();
    // Prioritize any 'ready' side quest on the current stage, then 'active' side quest on current stage, then main quest!
    for (const q of QUEST_LIST) {
      if (q.type === 'main') continue;
      const prog = st.quests[q.id];
      if (prog?.status === 'ready' && q.stageId === st.stageId) {
        return t(q.readyGoalKey);
      }
    }
    for (const q of QUEST_LIST) {
      if (q.type === 'main') continue;
      const prog = st.quests[q.id];
      if (prog?.status === 'active' && q.stageId === st.stageId) {
        const timerSuffix =
          typeof prog.timerRemainingSec === 'number'
            ? ` (${Math.ceil(prog.timerRemainingSec)}s)`
            : '';
        return `${t(q.activeGoalKey)}${timerSuffix}`;
      }
    }
    return t(`quests.main_resign.goal_s${st.stageId}`);
  }

  render(): void {
    const locale = getLocale();
    if (this.modal.kind === 'title') {
      this.renderTitle(locale, this.modal.showRename);
      return;
    }

    const st = this.store.getState();
    const hpPct = Math.max(0, Math.min(100, Math.round((st.hp / st.maxHp) * 100)));
    const mpPct = Math.max(0, Math.min(100, Math.round((st.patience / st.maxPatience) * 100)));
    const expPct = Math.max(0, Math.min(100, Math.round((st.exp / st.expToNext) * 100)));
    const weaponDef = ITEMS[st.equippedWeapon];

    const skillPills = SKILL_ORDER.map((sid) => {
      const sk = SKILLS[sid];
      const locked = st.level < sk.unlockLevel;
      const cd = this.skillCooldowns[sid] ?? 0;
      const ready = !locked && cd <= 0 && st.patience >= sk.patienceCost;
      const border = locked ? '#4d4a5e' : ready ? '#5cffcc' : '#8f8c9e';
      const label = locked ? `${sk.keyHint}:LV${sk.unlockLevel}` : sk.keyHint;
      return `<span style="font-family:var(--font-display);font-size:clamp(9px,1vw,11.5px);padding:1px 5px;border:1px solid ${border};border-radius:3px;background:#14101c;color:${ready ? '#5cffcc' : '#bab7c7'};">${label}</span>`;
    }).join('');

    const statBadge =
      st.statPoints > 0
        ? `<span style="color:#ffe680;font-weight:700;margin-left:3px;">(+${st.statPoints})</span>`
        : '';

    const toastHtml = this.toastText
      ? `<div class="toast-banner thai-safe">${formatThaiSafeHtml(this.toastText, locale)}</div>`
      : '';

    const hintHtml = `<div id="hud-interact-hint" class="toast-banner thai-safe" style="top:auto;bottom:${this.bossHud ? '54px' : '14px'};background:rgba(20,16,28,0.9);border-color:var(--border-cyan);display:${this.interactHintText && this.modal.kind === 'none' ? 'block' : 'none'};">${this.interactHintText ? formatThaiSafeHtml(this.interactHintText, locale) : ''}</div>`;

    const bossHtml =
      this.bossHud && this.modal.kind === 'none'
        ? `<div class="boss-bar-wrap thai-safe">
            <div style="display:flex;justify-content:space-between;font-size:clamp(10px,1.2vw,13px);font-weight:700;color:#ffa8f7;">
              <span>${formatThaiSafeHtml(t(this.bossHud.nameKey), locale)}</span>
              <span>${Math.max(0, this.bossHud.hp)} / ${this.bossHud.maxHp}</span>
            </div>
            <div class="bar-track" style="height:9px;margin-top:2px;border-color:#ff52a2;">
              <div class="bar-fill" style="width:${Math.max(0, Math.min(100, (this.bossHud.hp / this.bossHud.maxHp) * 100))}%;background:linear-gradient(90deg,#ff2e63,#ffa866);"></div>
            </div>
          </div>`
        : '';

    const debugHtml = this.debugEnabled
      ? `<div class="debug-bar">
          ${[1, 2, 3, 4, 5, 6, 7]
            .map(
              (n) =>
                `<button class="pixel-btn tiny ${st.stageId === n ? 'accent' : 'secondary'}" data-debug-warp="${n}" type="button">S${n}</button>`
            )
            .join('')}
          <button class="pixel-btn tiny" id="dbg-lv" type="button">+LV</button>
          <button class="pixel-btn tiny" id="dbg-baht" type="button">+500฿</button>
          <button class="pixel-btn tiny ${this.godModeActive ? 'accent' : 'secondary'}" id="dbg-god" type="button">GOD:${this.godModeActive ? 'ON' : 'OFF'}</button>
          <button class="pixel-btn tiny" id="dbg-ev" type="button">Event!</button>
        </div>`
      : '';

    const touchHtml = `
      <div class="touch-layer ${this.forceTouchVisible ? 'visible' : ''}">
        <div class="touch-cluster">
          <button class="touch-btn" data-touch="left" type="button">◀</button>
          <button class="touch-btn" data-touch="up" type="button">▲</button>
          <button class="touch-btn" data-touch="down" type="button">▼</button>
          <button class="touch-btn" data-touch="right" type="button">▶</button>
        </div>
        <div class="touch-cluster">
          <button class="touch-btn" data-touch="skill1" type="button">A</button>
          <button class="touch-btn" data-touch="skill2" type="button">S</button>
          <button class="touch-btn" data-touch="skill3" type="button">D</button>
          <button class="touch-btn" data-touch="attack" type="button" style="background:rgba(184,41,47,0.8);">Z</button>
          <button class="touch-btn" data-touch="jump" type="button" style="background:rgba(43,117,71,0.85);">X</button>
        </div>
      </div>
    `;

    this.root.innerHTML = `
      <div class="hud-top">
        <div class="pixel-panel hud-stats-card thai-safe">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-family:var(--font-display);font-size:clamp(11px,1.3vw,14.5px);font-weight:700;">
            <span style="color:var(--border-gold);">${formatThaiSafeHtml(st.playerName, locale)} <span style="color:var(--border-cyan);">${t('hud.lv')} ${st.level}</span></span>
            <span style="color:var(--baht-gold);">${st.baht}${t('hud.bahtUnit')}</span>
          </div>
          <div class="bar-row">
            <span style="width:28px;color:#ffa866;font-weight:600;">HP</span>
            <div class="bar-track"><div class="bar-fill" style="width:${hpPct}%;background:var(--hp-red);"></div></div>
            <span style="min-width:44px;text-align:right;">${st.hp}/${st.maxHp}</span>
          </div>
          <div class="bar-row">
            <span style="width:28px;color:#9bf0ff;font-weight:600;">MP</span>
            <div class="bar-track"><div class="bar-fill" style="width:${mpPct}%;background:var(--mp-cyan);"></div></div>
            <span style="min-width:44px;text-align:right;">${st.patience}/${st.maxPatience}</span>
          </div>
          <div class="bar-row">
            <span style="width:28px;color:#b2eb8a;font-weight:600;">EXP</span>
            <div class="bar-track"><div class="bar-fill" style="width:${expPct}%;background:var(--exp-green);"></div></div>
            <span style="display:flex;gap:3px;align-items:center;">${this.renderItemIconHtml(weaponDef.iconFrame)}${skillPills}</span>
          </div>
        </div>

        <div class="hud-right-col">
          <div class="hud-btn-row">
            <button class="pixel-btn tiny thai-safe" id="btn-hud-inv" type="button">${formatThaiSafeHtml(t('hud.inventoryBtn'), locale)}${statBadge}</button>
            <button class="pixel-btn tiny thai-safe" id="btn-hud-quest" type="button">${formatThaiSafeHtml(t('hud.questBtn'), locale)}</button>
            <button class="pixel-btn tiny thai-safe secondary" id="btn-lang-toggle" type="button">${formatThaiSafeHtml(t('game.langToggle'), locale)}</button>
            <button class="pixel-btn tiny thai-safe secondary" id="btn-hud-pause" type="button">${formatThaiSafeHtml(t('hud.pauseBtn'), locale)}</button>
          </div>
          <div class="goal-pill thai-safe">
            <strong style="color:var(--border-gold);">${formatThaiSafeHtml(t('hud.goal'), locale)}:</strong>
            ${formatThaiSafeHtml(this.getCurrentNextGoalText(), locale)}
          </div>
        </div>
      </div>

      ${toastHtml}
      ${hintHtml}
      ${bossHtml}
      ${this.modal.kind === 'none' ? touchHtml : ''}
      ${debugHtml}
      ${this.renderActiveModalHtml(locale)}
    `;

    this.bindHudEvents();
    this.bindModalEvents();
  }

  private renderTitle(locale: 'th' | 'en', showRename: boolean): void {
    const hasSave = GameStore.hasSavedGame();
    let savedStage = 1;
    try {
      const raw = localStorage.getItem('the_last_commute_save_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as { stageId?: number };
        if (parsed.stageId) savedStage = parsed.stageId;
      }
    } catch {
      // ignore
    }

    const audio = soundEngine.getSettings();

    const renameModalHtml = showRename
      ? `<div class="modal-backdrop">
          <div class="pixel-panel modal-window thai-safe" style="max-width:420px;">
            <div style="font-family:var(--font-display);font-size:clamp(15px,2vw,20px);font-weight:700;color:var(--border-gold);margin-bottom:6px;">
              ${formatThaiSafeHtml(t('game.renameTitle'), locale)}
            </div>
            <label for="hero-name-input" style="display:block;margin-bottom:6px;font-size:clamp(12px,1.4vw,15px);">
              ${formatThaiSafeHtml(t('game.renamePrompt'), locale)}
            </label>
            <input id="hero-name-input" class="text-input" type="text" maxlength="18" value="${t('game.heroDefaultName')}" />
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px;">
              <button class="pixel-btn secondary thai-safe" id="btn-cancel-rename" type="button">${formatThaiSafeHtml(t('game.cancel'), locale)}</button>
              <button class="pixel-btn accent thai-safe" id="btn-confirm-start" type="button">${formatThaiSafeHtml(t('game.startCommute'), locale)}</button>
            </div>
          </div>
        </div>`
      : '';

    this.root.innerHTML = `
      <div style="position:absolute;top:10px;right:12px;display:flex;gap:6px;z-index:20;">
        <button class="pixel-btn tiny secondary thai-safe" id="btn-title-mute" type="button">${audio.muted ? '🔇' : '🔊'}</button>
        <button class="pixel-btn tiny secondary thai-safe" id="btn-lang-toggle" type="button">${formatThaiSafeHtml(t('game.langToggle'), locale)}</button>
      </div>

      <div style="position:absolute;right:4%;bottom:7%;width:min(54%,440px);padding:14px 16px;" class="pixel-panel thai-safe">
        <div style="font-family:var(--font-display);font-size:clamp(22px,3.4vw,36px);font-weight:700;color:var(--border-gold);line-height:1.35;">
          ${formatThaiSafeHtml(t('game.title'), locale)}
        </div>
        <div style="font-family:var(--font-display);font-size:clamp(13px,1.7vw,18px);color:var(--border-cyan);margin-bottom:4px;">
          ${formatThaiSafeHtml(t('game.subtitle'), locale)}
        </div>
        <div style="font-size:clamp(11px,1.35vw,14.5px);color:var(--text-main);margin-bottom:12px;">
          ${formatThaiSafeHtml(t('game.tagline'), locale)}
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${
            hasSave
              ? `<button class="pixel-btn accent thai-safe" id="btn-continue-game" type="button">${formatThaiSafeHtml(t('game.continueGame', { stage: savedStage }), locale)}</button>`
              : ''
          }
          <button class="pixel-btn thai-safe" id="btn-new-game" type="button">${formatThaiSafeHtml(t('game.newGame'), locale)}</button>
        </div>
      </div>

      ${renameModalHtml}
    `;

    document.getElementById('btn-lang-toggle')?.addEventListener('click', () => {
      soundEngine.unlock();
      toggleLocale();
    });
    document.getElementById('btn-title-mute')?.addEventListener('click', () => {
      soundEngine.unlock();
      soundEngine.toggleMute();
      this.render();
    });
    document.getElementById('btn-continue-game')?.addEventListener('click', () => {
      soundEngine.unlock();
      soundEngine.playSfx('quest');
      this.callbacks.onContinueGame();
    });
    document.getElementById('btn-new-game')?.addEventListener('click', () => {
      soundEngine.unlock();
      soundEngine.playSfx('talk');
      this.modal = { kind: 'title', showRename: true };
      this.typingInInput = true;
      this.render();
      const inp = document.getElementById('hero-name-input') as HTMLInputElement | null;
      inp?.focus();
      inp?.select();
    });
    document.getElementById('btn-cancel-rename')?.addEventListener('click', () => {
      this.typingInInput = false;
      this.modal = { kind: 'title', showRename: false };
      this.render();
    });
    const confirmStart = (): void => {
      const inp = document.getElementById('hero-name-input') as HTMLInputElement | null;
      const chosenName = inp?.value.trim() || t('game.heroDefaultName');
      this.typingInInput = false;
      soundEngine.playSfx('quest');
      this.callbacks.onStartNewGame(chosenName);
    };
    document.getElementById('btn-confirm-start')?.addEventListener('click', confirmStart);
    document.getElementById('hero-name-input')?.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        confirmStart();
      }
    });
  }

  private renderActiveModalHtml(locale: 'th' | 'en'): string {
    const st = this.store.getState();

    if (this.modal.kind === 'none') return '';

    if (this.modal.kind === 'dialogue') {
      const m = this.modal;
      const npc = m.npc;
      const text = m.puzzleReply ?? m.pages[m.pageIndex] ?? '';
      const puzzleHtml =
        m.puzzleMode && npc.puzzleChoices && !m.puzzleReply
          ? `<div style="display:flex;flex-direction:column;gap:5px;margin-top:8px;">
              ${npc.puzzleChoices.options
                .map(
                  (opt, idx) =>
                    `<button class="pixel-btn tiny thai-safe" data-puzzle-idx="${idx}" type="button" style="text-align:left;">${formatThaiSafeHtml(t(opt.labelKey), locale)}</button>`
                )
                .join('')}
            </div>`
          : `<div style="display:flex;justify-content:flex-end;gap:6px;margin-top:8px;">
              ${
                npc.shopItems && npc.shopItems.length > 0
                  ? `<button class="pixel-btn tiny accent thai-safe" id="btn-dlg-shop" type="button">${formatThaiSafeHtml(t('ui.shopTitle'), locale)}</button>`
                  : ''
              }
              <button class="pixel-btn tiny thai-safe" id="btn-dlg-next" type="button">${formatThaiSafeHtml(m.pageIndex + 1 < m.pages.length ? t('ui.next') : t('ui.done'), locale)}</button>
            </div>`;

      return `
        <div class="pixel-panel dialogue-dock thai-safe">
          ${this.renderPortraitHtml(npc.portraitFrame)}
          <div style="flex:1;min-width:0;">
            <div style="font-family:var(--font-display);font-weight:700;color:var(--border-gold);font-size:clamp(12px,1.5vw,16px);">
              ${formatThaiSafeHtml(t(npc.nameKey), locale)}
            </div>
            <div style="font-size:clamp(11.5px,1.4vw,15.5px);color:var(--text-main);margin-top:2px;">
              ${formatThaiSafeHtml(text, locale)}
            </div>
            ${puzzleHtml}
          </div>
        </div>
      `;
    }

    if (this.modal.kind === 'shop') {
      const m = this.modal;
      const rows = m.items
        .map((id) => {
          const def = ITEMS[id];
          const ownedWeapon =
            def.category === 'weapon' && st.ownedWeapons.includes(id as WeaponId);
          const count = def.category !== 'weapon' ? this.store.getItemCount(id) : 0;
          const canBuy = !ownedWeapon && st.baht >= def.price;
          return `
            <div class="card-row thai-safe">
              <div style="display:flex;gap:8px;align-items:center;min-width:0;">
                ${this.renderItemIconHtml(def.iconFrame)}
                <div>
                  <div style="font-weight:700;color:var(--border-gold);font-size:clamp(11.5px,1.35vw,14.5px);">
                    ${formatThaiSafeHtml(t(def.nameKey), locale)}
                    ${count > 0 ? `<span style="color:var(--border-cyan);"> (x${count})</span>` : ''}
                  </div>
                  <div style="font-size:clamp(10px,1.15vw,13px);color:var(--text-muted);">
                    ${formatThaiSafeHtml(t(def.descKey), locale)}
                  </div>
                </div>
              </div>
              <button class="pixel-btn tiny thai-safe ${ownedWeapon ? 'secondary' : 'accent'}" data-buy-item="${id}" type="button" ${!canBuy ? 'disabled' : ''}>
                ${formatThaiSafeHtml(ownedWeapon ? t('ui.owned') : t('ui.buy', { price: def.price }), locale)}
              </button>
            </div>
          `;
        })
        .join('');

      return `
        <div class="modal-backdrop">
          <div class="pixel-panel modal-window thai-safe">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <div style="font-family:var(--font-display);font-size:clamp(15px,1.9vw,20px);font-weight:700;color:var(--border-gold);">
                ${formatThaiSafeHtml(t(m.vendorNameKey), locale)} (${st.baht}฿)
              </div>
              <button class="pixel-btn tiny secondary" id="btn-modal-close" type="button">${formatThaiSafeHtml(t('ui.close'), locale)}</button>
            </div>
            ${rows}
          </div>
        </div>
      `;
    }

    if (this.modal.kind === 'inventory') {
      const attrs: { key: 'strength' | 'hustle' | 'streetSmarts'; name: string; desc: string }[] = [
        { key: 'strength', name: t('ui.strName'), desc: t('ui.strDesc') },
        { key: 'hustle', name: t('ui.husName'), desc: t('ui.husDesc') },
        { key: 'streetSmarts', name: t('ui.smtName'), desc: t('ui.smtDesc') }
      ];

      const attrRows = attrs
        .map(
          (a) => `
          <div class="card-row thai-safe">
            <div>
              <div style="font-weight:700;color:var(--border-cyan);font-size:clamp(11px,1.3vw,14px);">
                ${formatThaiSafeHtml(a.name, locale)}: <span style="color:var(--border-gold);">${st.attributes[a.key]}</span>
              </div>
              <div style="font-size:clamp(9.5px,1.1vw,12px);color:var(--text-muted);">${formatThaiSafeHtml(a.desc, locale)}</div>
            </div>
            <button class="pixel-btn tiny accent" data-alloc-attr="${a.key}" type="button" ${st.statPoints <= 0 ? 'disabled' : ''}>+1</button>
          </div>
        `
        )
        .join('');

      const weaponRows = WEAPON_ORDER.filter((w) => st.ownedWeapons.includes(w))
        .map((wid) => {
          const def = ITEMS[wid];
          const eq = st.equippedWeapon === wid;
          return `
            <div class="card-row thai-safe">
              <div style="display:flex;gap:8px;align-items:center;">
                ${this.renderItemIconHtml(def.iconFrame)}
                <div>
                  <div style="font-weight:700;font-size:clamp(11px,1.25vw,13.5px);">${formatThaiSafeHtml(t(def.nameKey), locale)} (+${def.attackBonus ?? 0} ATK)</div>
                  <div style="font-size:clamp(9.5px,1.05vw,12px);color:var(--text-muted);">${formatThaiSafeHtml(t(def.descKey), locale)}</div>
                </div>
              </div>
              <button class="pixel-btn tiny ${eq ? 'secondary' : ''}" data-equip-weapon="${wid}" type="button" ${eq ? 'disabled' : ''}>
                ${formatThaiSafeHtml(eq ? t('ui.equipped') : t('ui.equip'), locale)}
              </button>
            </div>
          `;
        })
        .join('');

      const itemEntries = (Object.keys(st.inventory) as ItemId[]).filter(
        (id) => (st.inventory[id] ?? 0) > 0
      );
      const itemRows = itemEntries
        .map((id) => {
          const def = ITEMS[id];
          const qty = st.inventory[id] ?? 0;
          const isFood = def.category === 'consumable';
          return `
            <div class="card-row thai-safe">
              <div style="display:flex;gap:8px;align-items:center;">
                ${this.renderItemIconHtml(def.iconFrame)}
                <div>
                  <div style="font-weight:700;color:${isFood ? '#ffe680' : '#5cffcc'};font-size:clamp(11px,1.25vw,13.5px);">
                    ${formatThaiSafeHtml(t(def.nameKey), locale)} (x${qty})
                  </div>
                  <div style="font-size:clamp(9.5px,1.05vw,12px);color:var(--text-muted);">${formatThaiSafeHtml(t(def.descKey), locale)}</div>
                </div>
              </div>
              ${
                isFood
                  ? `<button class="pixel-btn tiny accent" data-use-item="${id}" type="button">${formatThaiSafeHtml(t('ui.use'), locale)}</button>`
                  : ''
              }
            </div>
          `;
        })
        .join('');

      return `
        <div class="modal-backdrop">
          <div class="pixel-panel modal-window thai-safe">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <div style="font-family:var(--font-display);font-size:clamp(15px,1.9vw,20px);font-weight:700;color:var(--border-gold);">
                ${formatThaiSafeHtml(t('ui.inventoryTitle'), locale)} | ATK ${this.store.getAttackPower()} | CRIT ${Math.round(this.store.getCritChance() * 100)}%
              </div>
              <button class="pixel-btn tiny secondary" id="btn-modal-close" type="button">${formatThaiSafeHtml(t('ui.close'), locale)}</button>
            </div>
            <div class="grid-two">
              <div>
                <div style="font-weight:700;color:var(--border-gold);margin-bottom:4px;">${formatThaiSafeHtml(t('ui.statsHeader', { pts: st.statPoints }), locale)}</div>
                ${attrRows}
                <div style="font-weight:700;color:var(--border-gold);margin:8px 0 4px;">${formatThaiSafeHtml(t('ui.weaponsHeader'), locale)}</div>
                ${weaponRows}
              </div>
              <div>
                <div style="font-weight:700;color:var(--border-gold);margin-bottom:4px;">${formatThaiSafeHtml(t('ui.itemsHeader'), locale)}</div>
                ${itemRows}
              </div>
            </div>
          </div>
        </div>
      `;
    }

    if (this.modal.kind === 'questLog') {
      const loggedQuests = QUEST_LIST.filter((q) => st.quests[q.id] !== undefined);
      const rows = loggedQuests
        .map((q) => {
          const prog = st.quests[q.id]!;
          const badgeColor =
            prog.status === 'completed'
              ? '#78cf6b'
              : prog.status === 'ready'
                ? '#ffe680'
                : '#57c7e3';
          const statusLabel =
            prog.status === 'completed'
              ? t('ui.statusCompleted')
              : prog.status === 'ready'
                ? t('ui.statusReady')
                : t('ui.statusActive');
          const nextGoal =
            q.type === 'main'
              ? t(`quests.main_resign.goal_s${st.stageId}`)
              : prog.status === 'ready'
                ? t(q.readyGoalKey)
                : t(q.activeGoalKey);
          const countInfo =
            q.requiredEnemyCount && prog.status === 'active'
              ? ` (${prog.kills}/${q.requiredEnemyCount})`
              : '';

          return `
            <div class="card-row thai-safe" style="flex-direction:column;align-items:stretch;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <div style="font-weight:700;color:var(--border-gold);font-size:clamp(11.5px,1.4vw,15px);">
                  [${formatThaiSafeHtml(q.type === 'main' ? t('ui.mainQuestTag') : t('ui.sideQuestTag'), locale)}] ${formatThaiSafeHtml(t(q.titleKey), locale)}
                </div>
                <span style="font-size:clamp(10px,1.15vw,13px);font-weight:700;color:${badgeColor};">${formatThaiSafeHtml(statusLabel, locale)}</span>
              </div>
              <div style="font-size:clamp(10px,1.15vw,13px);color:var(--text-muted);">${formatThaiSafeHtml(t(q.summaryKey), locale)}</div>
              ${
                prog.status !== 'completed'
                  ? `<div style="font-size:clamp(10.5px,1.2vw,13.5px);color:#9bf0ff;margin-top:2px;">→ ${formatThaiSafeHtml(nextGoal + countInfo, locale)}</div>`
                  : ''
              }
            </div>
          `;
        })
        .join('');

      return `
        <div class="modal-backdrop">
          <div class="pixel-panel modal-window thai-safe">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <div style="font-family:var(--font-display);font-size:clamp(15px,1.9vw,20px);font-weight:700;color:var(--border-gold);">
                ${formatThaiSafeHtml(t('ui.questLogTitle'), locale)}
              </div>
              <button class="pixel-btn tiny secondary" id="btn-modal-close" type="button">${formatThaiSafeHtml(t('ui.close'), locale)}</button>
            </div>
            ${rows || `<div>${formatThaiSafeHtml(t('ui.noQuests'), locale)}</div>`}
          </div>
        </div>
      `;
    }

    if (this.modal.kind === 'event') {
      const { event, outcomeKey } = this.modal;
      const choicesHtml = outcomeKey
        ? `<div class="card-row thai-safe" style="border-color:var(--border-gold);color:#fff7cc;font-weight:600;">
            ${formatThaiSafeHtml(t(outcomeKey), locale)}
          </div>
          <div style="display:flex;justify-content:flex-end;margin-top:8px;">
            <button class="pixel-btn accent thai-safe" id="btn-event-done" type="button">${formatThaiSafeHtml(t('ui.done'), locale)}</button>
          </div>`
        : `<div style="display:flex;flex-direction:column;gap:6px;margin-top:10px;">
            ${event.choices
              .map((ch, idx) => {
                const ok = this.store.canSelectEventChoice(ch);
                const reqs: string[] = [];
                if (ch.minStreetSmarts !== undefined) {
                  reqs.push(t('ui.smartsReq', { n: ch.minStreetSmarts }));
                }
                if (ch.minBaht !== undefined) {
                  reqs.push(t('ui.bahtReq', { n: ch.minBaht }));
                }
                return `<button class="pixel-btn thai-safe" data-event-choice="${idx}" type="button" style="text-align:left;" ${!ok ? 'disabled' : ''}>
                  ${formatThaiSafeHtml(t(ch.labelKey), locale)} ${reqs.length ? `<span style="color:var(--border-cyan);font-size:0.9em;">${formatThaiSafeHtml(reqs.join(' '), locale)}</span>` : ''}
                </button>`;
              })
              .join('')}
          </div>`;

      return `
        <div class="modal-backdrop">
          <div class="pixel-panel modal-window thai-safe" style="max-width:560px;border-color:var(--border-cyan);">
            <div style="font-family:var(--font-display);font-size:clamp(11px,1.2vw,13px);color:var(--border-cyan);font-weight:700;">
              ${formatThaiSafeHtml(t('events.titleBadge'), locale)}
            </div>
            <div style="display:flex;gap:12px;align-items:center;margin-top:6px;">
              ${this.renderPortraitHtml(event.portraitFrame)}
              <div>
                <div style="font-family:var(--font-display);font-size:clamp(14px,1.8vw,19px);font-weight:700;color:var(--border-gold);">
                  ${formatThaiSafeHtml(t(event.titleKey), locale)}
                </div>
                <div style="font-size:clamp(11.5px,1.35vw,15px);margin-top:2px;">
                  ${formatThaiSafeHtml(t(event.bodyKey), locale)}
                </div>
              </div>
            </div>
            ${choicesHtml}
          </div>
        </div>
      `;
    }

    if (this.modal.kind === 'pause') {
      const audio = soundEngine.getSettings();
      return `
        <div class="modal-backdrop">
          <div class="pixel-panel modal-window thai-safe" style="max-width:500px;">
            <div style="font-family:var(--font-display);font-size:clamp(16px,2vw,21px);font-weight:700;color:var(--border-gold);margin-bottom:8px;">
              ${formatThaiSafeHtml(t('ui.pauseTitle'), locale)}
            </div>
            <div class="card-row">
              <span>${formatThaiSafeHtml(t('ui.bgmVol'), locale)}</span>
              <input id="slider-bgm" type="range" min="0" max="100" value="${Math.round(audio.bgmVolume * 100)}" />
            </div>
            <div class="card-row">
              <span>${formatThaiSafeHtml(t('ui.sfxVol'), locale)}</span>
              <input id="slider-sfx" type="range" min="0" max="100" value="${Math.round(audio.sfxVolume * 100)}" />
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0;">
              <button class="pixel-btn tiny secondary thai-safe" id="btn-pause-mute" type="button">${formatThaiSafeHtml(t('ui.muteToggle'), locale)} (${audio.muted ? 'OFF' : 'ON'})</button>
              <button class="pixel-btn tiny secondary thai-safe" id="btn-pause-touch" type="button">Touch Pad (${this.forceTouchVisible ? 'ON' : 'AUTO'})</button>
            </div>
            <div class="card-row" style="flex-direction:column;align-items:flex-start;">
              <strong style="color:var(--border-cyan);">${formatThaiSafeHtml(t('ui.controlsHeader'), locale)}</strong>
              <span style="font-size:clamp(10px,1.15vw,13px);color:var(--text-muted);">${formatThaiSafeHtml(t('ui.controlsText'), locale)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;margin-top:12px;">
              <button class="pixel-btn danger thai-safe" id="btn-pause-title" type="button">${formatThaiSafeHtml(t('ui.backToTitle'), locale)}</button>
              <button class="pixel-btn accent thai-safe" id="btn-modal-close" type="button">${formatThaiSafeHtml(t('ui.resume'), locale)}</button>
            </div>
          </div>
        </div>
      `;
    }

    if (this.modal.kind === 'finalChoice') {
      const canMooping =
        Boolean(st.flags.learned_mooping_secret || st.flags.yaowarat_chef_partner) || st.baht >= 400;
      return `
        <div class="modal-backdrop">
          <div class="pixel-panel modal-window thai-safe" style="max-width:560px;border-color:var(--border-gold);">
            <div style="display:flex;gap:12px;align-items:center;margin-bottom:10px;">
              ${this.renderPortraitHtml(0)}
              <div style="font-size:clamp(12px,1.45vw,16px);">
                ${formatThaiSafeHtml(t('bosses.director_boss.finalChoicePrompt', { player: st.playerName }), locale)}
              </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              <button class="pixel-btn accent thai-safe" data-final-choice="resign" type="button" style="text-align:left;">
                ${formatThaiSafeHtml(t('bosses.director_boss.choiceResign'), locale)}
              </button>
              ${
                canMooping
                  ? `<button class="pixel-btn thai-safe" data-final-choice="mooping" type="button" style="text-align:left;">
                      ${formatThaiSafeHtml(t('bosses.director_boss.choiceMooping'), locale)}
                    </button>`
                  : ''
              }
              <button class="pixel-btn danger thai-safe" data-final-choice="accept_vp" type="button" style="text-align:left;">
                ${formatThaiSafeHtml(t('bosses.director_boss.choiceAcceptVp'), locale)}
              </button>
            </div>
          </div>
        </div>
      `;
    }

    if (this.modal.kind === 'ending') {
      const { ending } = this.modal;
      return `
        <div class="modal-backdrop" style="background:rgba(12,9,18,0.86);">
          <div class="pixel-panel modal-window thai-safe" style="max-width:600px;border-color:${ending.badgeColor};text-align:center;">
            <div style="font-family:var(--font-display);font-size:clamp(18px,2.5vw,28px);font-weight:700;color:${ending.badgeColor};">
              ${formatThaiSafeHtml(t(ending.titleKey), locale)}
            </div>
            <div style="font-size:clamp(12px,1.5vw,16px);color:var(--border-gold);margin:4px 0 10px;">
              ${formatThaiSafeHtml(t(ending.subtitleKey), locale)}
            </div>
            <div class="card-row" style="text-align:left;font-size:clamp(12px,1.45vw,15.5px);padding:12px;">
              ${formatThaiSafeHtml(t(ending.bodyKey, { player: st.playerName }), locale)}
            </div>
            <div style="font-size:clamp(11px,1.3vw,14px);color:var(--border-cyan);margin:10px 0;">
              ${formatThaiSafeHtml(
                t('endings.statsSummary', {
                  player: st.playerName,
                  lv: st.level,
                  baht: st.baht,
                  quests: this.store.getCompletedSideQuestCount()
                }),
                locale
              )}
            </div>
            <button class="pixel-btn accent thai-safe" id="btn-ending-title" type="button">
              ${formatThaiSafeHtml(t('endings.playAgain'), locale)}
            </button>
          </div>
        </div>
      `;
    }

    return '';
  }

  private bindHudEvents(): void {
    document.getElementById('btn-lang-toggle')?.addEventListener('click', () => {
      soundEngine.unlock();
      toggleLocale();
    });
    document.getElementById('btn-hud-inv')?.addEventListener('click', () => this.toggleInventory());
    document.getElementById('btn-hud-quest')?.addEventListener('click', () => this.toggleQuestLog());
    document.getElementById('btn-hud-pause')?.addEventListener('click', () => this.togglePause());

    // Bind virtual touch buttons
    this.root.querySelectorAll<HTMLElement>('[data-touch]').forEach((btn) => {
      const key = btn.dataset.touch as keyof VirtualButtonState;
      const press = (ev: Event): void => {
        ev.preventDefault();
        soundEngine.unlock();
        this.input.touch[key] = true;
      };
      const release = (ev: Event): void => {
        ev.preventDefault();
        this.input.touch[key] = false;
      };
      btn.addEventListener('pointerdown', press);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointerleave', release);
      btn.addEventListener('pointercancel', release);
    });

    // Debug toolbar bindings
    this.root.querySelectorAll<HTMLElement>('[data-debug-warp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = Number(btn.dataset.debugWarp);
        if (STAGES[sid]) {
          this.callbacks.onWarpStage(sid);
        }
      });
    });
    document.getElementById('dbg-lv')?.addEventListener('click', () => {
      this.store.gainExp(this.store.getState().expToNext);
      soundEngine.playSfx('levelup');
    });
    document.getElementById('dbg-baht')?.addEventListener('click', () => {
      this.store.addBaht(500);
      soundEngine.playSfx('coin');
    });
    document.getElementById('dbg-god')?.addEventListener('click', () => {
      this.godModeActive = this.callbacks.onToggleGodMode();
      this.render();
    });
    document.getElementById('dbg-ev')?.addEventListener('click', () => {
      this.callbacks.onTriggerDebugEvent();
    });
  }

  private bindModalEvents(): void {
    document.getElementById('btn-modal-close')?.addEventListener('click', () => this.closeModal());
    document.getElementById('btn-dlg-next')?.addEventListener('click', () =>
      this.advanceDialogueOrConfirm()
    );
    document.getElementById('btn-dlg-shop')?.addEventListener('click', () => {
      if (this.modal.kind === 'dialogue' && this.modal.npc.shopItems) {
        this.openShop(this.modal.npc.nameKey, this.modal.npc.shopItems);
      }
    });

    // Puzzle answers
    this.root.querySelectorAll<HTMLElement>('[data-puzzle-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.modal.kind !== 'dialogue' || !this.modal.npc.puzzleChoices) return;
        const idx = Number(btn.dataset.puzzleIdx);
        const opt = this.modal.npc.puzzleChoices.options[idx];
        if (!opt) return;
        if (opt.correct) {
          soundEngine.playSfx('quest');
          if (opt.setFlag) {
            this.store.setFlag(opt.setFlag, true);
          }
          this.modal.puzzleMode = false;
          this.modal.puzzleReply = t(opt.replyKey);
        } else {
          soundEngine.playSfx('hurt');
          this.modal.puzzleReply = t(opt.replyKey);
          this.modal.puzzleMode = false;
        }
        this.render();
      });
    });

    // Shop buy buttons
    this.root.querySelectorAll<HTMLElement>('[data-buy-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.buyItem as ItemId;
        const res = this.store.buyItem(id);
        if (res.ok) {
          soundEngine.playSfx('shop');
        } else {
          soundEngine.playSfx('hurt');
        }
      });
    });

    // Inventory actions
    this.root.querySelectorAll<HTMLElement>('[data-alloc-attr]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const attr = btn.dataset.allocAttr as 'strength' | 'hustle' | 'streetSmarts';
        if (this.store.allocateAttribute(attr)) {
          soundEngine.playSfx('levelup');
        }
      });
    });
    this.root.querySelectorAll<HTMLElement>('[data-equip-weapon]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const wid = btn.dataset.equipWeapon as WeaponId;
        if (this.store.equipWeapon(wid)) {
          soundEngine.playSfx('shop');
        }
      });
    });
    this.root.querySelectorAll<HTMLElement>('[data-use-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.useItem as ConsumableId;
        if (this.store.useConsumable(id)) {
          soundEngine.playSfx('heal');
        }
      });
    });

    // Random event choices
    this.root.querySelectorAll<HTMLElement>('[data-event-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.modal.kind !== 'event') return;
        const idx = Number(btn.dataset.eventChoice);
        const choice = this.modal.event.choices[idx];
        if (!choice || !this.store.canSelectEventChoice(choice)) return;
        soundEngine.playSfx('quest');
        const resultKey = this.store.applyEventChoice(choice);
        this.modal = { kind: 'event', event: this.modal.event, outcomeKey: resultKey };
        this.render();
      });
    });
    document.getElementById('btn-event-done')?.addEventListener('click', () => this.closeModal());

    // Pause settings
    document.getElementById('slider-bgm')?.addEventListener('input', (ev) => {
      const val = Number((ev.target as HTMLInputElement).value) / 100;
      soundEngine.setBgmVolume(val);
    });
    document.getElementById('slider-sfx')?.addEventListener('input', (ev) => {
      const val = Number((ev.target as HTMLInputElement).value) / 100;
      soundEngine.setSfxVolume(val);
    });
    document.getElementById('btn-pause-mute')?.addEventListener('click', () => {
      soundEngine.toggleMute();
      this.render();
    });
    document.getElementById('btn-pause-touch')?.addEventListener('click', () => {
      this.forceTouchVisible = !this.forceTouchVisible;
      this.render();
    });
    document.getElementById('btn-pause-title')?.addEventListener('click', () => {
      this.callbacks.onReturnToTitle();
    });

    // Final ending choice & Ending return
    this.root.querySelectorAll<HTMLElement>('[data-final-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ch = btn.dataset.finalChoice as 'resign' | 'mooping' | 'accept_vp';
        this.callbacks.onFinalEndingChoice?.(ch);
      });
    });
    document.getElementById('btn-ending-title')?.addEventListener('click', () => {
      this.callbacks.onReturnToTitle();
    });
  }
}
