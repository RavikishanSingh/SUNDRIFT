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

export class InputController {
  private readonly handlers: InputHandlers;
  private touchStartX = 0;
  private touchStartY = 0;
  private touchMoved = false;

  constructor(element: HTMLElement, handlers: InputHandlers) {
    this.handlers = handlers;

    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    element.addEventListener('touchstart', this.handleTouchStart, { passive: true });
    element.addEventListener('touchmove', this.handleTouchMove, { passive: false });
    element.addEventListener('touchend', this.handleTouchEnd, { passive: true });

    this.unbind = () => {
      window.removeEventListener('keydown', this.handleKeyDown);
      element.removeEventListener('touchstart', this.handleTouchStart);
      element.removeEventListener('touchmove', this.handleTouchMove);
      element.removeEventListener('touchend', this.handleTouchEnd);
    };
  }

  private readonly unbind: () => void;

  private readonly handleKeyDown = (e: KeyboardEvent): void => {
    if (e.repeat) return;

    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        e.preventDefault();
        this.handlers.onLane(-1);
        break;
      case 'ArrowRight':
      case 'KeyD':
        e.preventDefault();
        this.handlers.onLane(1);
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

  private readonly handleTouchStart = (e: TouchEvent): void => {
    if (e.touches.length === 0) return;
    // Ignore swipes starting directly on buttons, inputs, or scrollable panels
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, select, .hangar-dock, .page-card')) {
      this.touchMoved = true;
      return;
    }
    this.touchStartX = e.touches[0].clientX;
    this.touchStartY = e.touches[0].clientY;
    this.touchMoved = false;
  };

  private readonly handleTouchMove = (e: TouchEvent): void => {
    if (e.touches.length === 0 || this.touchMoved) return;
    const dx = e.touches[0].clientX - this.touchStartX;
    const dy = e.touches[0].clientY - this.touchStartY;
    const threshold = 20;

    if (Math.abs(dx) > threshold || Math.abs(dy) > threshold) {
      e.preventDefault();
      this.touchMoved = true;
      if (Math.abs(dx) > Math.abs(dy)) {
        this.handlers.onLane(dx > 0 ? 1 : -1);
      } else if (dy < 0) {
        this.handlers.onJump();
      } else {
        this.handlers.onDuck();
      }
    }
  };

  private readonly handleTouchEnd = (): void => {
    this.touchMoved = false;
  };

  public dispose(): void {
    this.unbind();
  }
}
