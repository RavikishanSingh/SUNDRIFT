export interface InputHandlers {
  onLane: (dir: -1 | 1) => void;
  onJump: () => void;
  onDuck: () => void;
  onBoost: () => void;
  onPause: () => void;
  onMute: () => void;
  onQuickRestart: () => void;
  onToggleCamera?: () => void;
}

const haptic = (ms: number): void => {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // ignore unsupported vibration APIs
  }
};

export class InputController {
  private readonly handlers: InputHandlers;
  private touchStartX = 0;
  private touchStartY = 0;
  private activeTouchId: number | null = null;
  private touchSwiped = false;
  private lastTapAt = 0;
  private heldDir: -1 | 0 | 1 = 0;
  private holdTimer: number | null = null;
  private gamepadRaf: number | null = null;
  private prevPadButtons: boolean[] = [];
  private padSteerLock = 0;
  private readonly unbind: () => void;

  constructor(element: HTMLElement, handlers: InputHandlers) {
    this.handlers = handlers;

    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.clearHeld);
    window.addEventListener('gamepadconnected', this.startGamepadLoop);
    window.addEventListener('gamepaddisconnected', this.stopGamepadLoopIfEmpty);
    element.addEventListener('touchstart', this.handleTouchStart, { passive: true });
    element.addEventListener('touchmove', this.handleTouchMove, { passive: false });
    element.addEventListener('touchend', this.handleTouchEnd, { passive: true });
    element.addEventListener('touchcancel', this.handleTouchCancel, { passive: true });

    // Start polling immediately if a controller is already connected
    if (typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function') {
      if (Array.from(navigator.getGamepads()).some(Boolean)) {
        this.startGamepadLoop();
      }
    }

    this.unbind = () => {
      this.clearHeld();
      if (this.gamepadRaf !== null) {
        cancelAnimationFrame(this.gamepadRaf);
        this.gamepadRaf = null;
      }
      window.removeEventListener('keydown', this.handleKeyDown);
      window.removeEventListener('keyup', this.handleKeyUp);
      window.removeEventListener('blur', this.clearHeld);
      window.removeEventListener('gamepadconnected', this.startGamepadLoop);
      window.removeEventListener('gamepaddisconnected', this.stopGamepadLoopIfEmpty);
      element.removeEventListener('touchstart', this.handleTouchStart);
      element.removeEventListener('touchmove', this.handleTouchMove);
      element.removeEventListener('touchend', this.handleTouchEnd);
      element.removeEventListener('touchcancel', this.handleTouchCancel);
    };
  }

  private readonly clearHeld = (): void => {
    this.heldDir = 0;
    if (this.holdTimer !== null) {
      window.clearTimeout(this.holdTimer);
      this.holdTimer = null;
    }
  };

  private beginHoldLane(dir: -1 | 1): void {
    this.clearHeld();
    this.heldDir = dir;
    // Allow crisp second lane hop if the player holds A/D or ArrowLeft/ArrowRight across 2 lanes!
    this.holdTimer = window.setTimeout(() => {
      if (this.heldDir === dir) {
        this.handlers.onLane(dir);
      }
      this.holdTimer = null;
    }, 155);
  }

  private readonly handleKeyDown = (e: KeyboardEvent): void => {
    if (e.repeat) return;

    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        e.preventDefault();
        this.handlers.onLane(-1);
        this.beginHoldLane(-1);
        break;
      case 'ArrowRight':
      case 'KeyD':
        e.preventDefault();
        this.handlers.onLane(1);
        this.beginHoldLane(1);
        break;
      case 'ArrowUp':
      case 'KeyW':
      case 'Space':
        e.preventDefault();
        this.handlers.onJump();
        break;
      case 'ArrowDown':
      case 'KeyS':
        e.preventDefault();
        this.handlers.onDuck();
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
      case 'KeyE':
        e.preventDefault();
        this.handlers.onBoost();
        break;
      case 'KeyP':
      case 'Escape':
        e.preventDefault();
        this.handlers.onPause();
        break;
      case 'KeyM':
        this.handlers.onMute();
        break;
      case 'KeyR':
        this.handlers.onQuickRestart();
        break;
      case 'KeyC':
        this.handlers.onToggleCamera?.();
        break;
      default:
        break;
    }
  };

  private readonly handleKeyUp = (e: KeyboardEvent): void => {
    if (
      (e.code === 'ArrowLeft' || e.code === 'KeyA') &&
      this.heldDir === -1
    ) {
      this.clearHeld();
    } else if (
      (e.code === 'ArrowRight' || e.code === 'KeyD') &&
      this.heldDir === 1
    ) {
      this.clearHeld();
    }
  };

  private readonly handleTouchStart = (e: TouchEvent): void => {
    if (e.changedTouches.length === 0 || this.activeTouchId !== null) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, select, .hangar-dock, .page-card')) {
      return;
    }
    const touch = e.changedTouches[0];
    this.activeTouchId = touch.identifier;
    this.touchSwiped = false;
    this.touchStartX = touch.clientX;
    this.touchStartY = touch.clientY;
  };

  private readonly handleTouchMove = (e: TouchEvent): void => {
    if (this.activeTouchId === null) return;
    const touch = Array.from(e.changedTouches).find((t) => t.identifier === this.activeTouchId);
    if (!touch) return;
    // Strictly one swipe action (one lane) per drag gesture — lift and swipe again to cross another lane.
    if (this.touchSwiped) {
      e.preventDefault();
      return;
    }
    const dx = touch.clientX - this.touchStartX;
    const dy = touch.clientY - this.touchStartY;
    const threshold = 22;

    if (Math.abs(dx) > threshold || Math.abs(dy) > threshold) {
      e.preventDefault();
      this.touchSwiped = true;
      if (Math.abs(dx) > Math.abs(dy)) {
        haptic(8);
        this.handlers.onLane(dx > 0 ? 1 : -1);
      } else if (dy < 0) {
        haptic(10);
        this.handlers.onJump();
      } else {
        haptic(9);
        this.handlers.onDuck();
      }
    }
  };

  private readonly handleTouchEnd = (e: TouchEvent): void => {
    if (this.activeTouchId === null) return;
    const ended = Array.from(e.changedTouches).some((t) => t.identifier === this.activeTouchId);
    if (!ended) return;
    // Double-tap open canvas area to fire Overdrive Boost effortlessly on phones!
    if (!this.touchSwiped) {
      const now = performance.now();
      if (now - this.lastTapAt < 280) {
        this.lastTapAt = 0;
        haptic(16);
        this.handlers.onBoost();
      } else {
        this.lastTapAt = now;
      }
    }
    this.activeTouchId = null;
    this.touchSwiped = false;
  };

  private readonly handleTouchCancel = (e: TouchEvent): void => {
    if (this.activeTouchId === null) return;
    if (Array.from(e.changedTouches).some((t) => t.identifier === this.activeTouchId)) {
      this.activeTouchId = null;
      this.touchSwiped = false;
    }
  };

  private readonly startGamepadLoop = (): void => {
    if (this.gamepadRaf !== null) return;
    const tick = (): void => {
      const pads = typeof navigator.getGamepads === 'function' ? navigator.getGamepads() : [];
      const pad = Array.from(pads).find((p) => p && p.connected);
      if (!pad) {
        this.gamepadRaf = null;
        return;
      }

      const pressed = (idx: number): boolean => Boolean(pad.buttons[idx]?.pressed);
      const justPressed = (idx: number): boolean => pressed(idx) && !this.prevPadButtons[idx];

      // Left stick horizontal or D-pad Left/Right with clean hysteresis
      const ax = pad.axes[0] ?? 0;
      const steerDir: -1 | 0 | 1 = ax < -0.45 || justPressed(14) ? -1 : ax > 0.45 || justPressed(15) ? 1 : 0;
      if (steerDir !== 0 && (steerDir !== this.padSteerLock || justPressed(14) || justPressed(15))) {
        this.padSteerLock = steerDir;
        this.handlers.onLane(steerDir);
      } else if (Math.abs(ax) < 0.25 && !pressed(14) && !pressed(15)) {
        this.padSteerLock = 0;
      }

      if (justPressed(0) || justPressed(12)) this.handlers.onJump(); // A / D-pad Up
      if (justPressed(1) || justPressed(6) || justPressed(13)) this.handlers.onDuck(); // B / LT / D-pad Down
      if (justPressed(5) || justPressed(7)) this.handlers.onBoost(); // RB / RT
      if (justPressed(3)) this.handlers.onToggleCamera?.(); // Y
      if (justPressed(9)) this.handlers.onPause(); // Start

      this.prevPadButtons = pad.buttons.map((b) => Boolean(b?.pressed));
      this.gamepadRaf = requestAnimationFrame(tick);
    };
    this.gamepadRaf = requestAnimationFrame(tick);
  };

  private readonly stopGamepadLoopIfEmpty = (): void => {
    const pads = typeof navigator.getGamepads === 'function' ? navigator.getGamepads() : [];
    if (!Array.from(pads).some((p) => p && p.connected) && this.gamepadRaf !== null) {
      cancelAnimationFrame(this.gamepadRaf);
      this.gamepadRaf = null;
    }
  };

  public dispose(): void {
    this.unbind();
  }
}
