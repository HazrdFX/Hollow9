import { AvatarVisualState, AvatarExpression, AvatarRuntimeState } from '../types';

type EventListener<T> = (data: T) => void;

class AvatarEventBus {
  private listeners: Map<string, Set<EventListener<any>>> = new Map();
  private currentState: AvatarRuntimeState = {
    state: 'idle',
    expression: 'neutral',
    statusText: 'IDLE — READY FOR DIRECTIVE',
    isSpeaking: false,
    isListening: false,
    audioAmplitude: 0,
  };
  private amplitudeInterval: any = null;
  private speechUtterance: SpeechSynthesisUtterance | null = null;

  constructor() {
    // Initial state
  }

  // Subscribe to changes
  public subscribe(listener: (state: AvatarRuntimeState) => void): () => void {
    if (!this.listeners.has('stateChange')) {
      this.listeners.set('stateChange', new Set());
    }
    this.listeners.get('stateChange')!.add(listener);
    // Emit current state immediately
    listener({ ...this.currentState });

    return () => {
      this.listeners.get('stateChange')?.delete(listener);
    };
  }

  private notify() {
    const listeners = this.listeners.get('stateChange');
    if (listeners) {
      listeners.forEach((fn) => fn({ ...this.currentState }));
    }
  }

  public getCurrentState(): AvatarRuntimeState {
    return { ...this.currentState };
  }

  public getState(): AvatarRuntimeState {
    return this.getCurrentState();
  }

  // Set visual state with status message
  public setState(state: AvatarVisualState, customText?: string) {
    this.currentState.state = state;

    // Derive suitable expression and status text if not explicitly overridden
    switch (state) {
      case 'idle':
        this.currentState.expression = 'neutral';
        this.currentState.statusText = customText || 'IDLE — READY FOR DIRECTIVE';
        this.currentState.progressPercent = undefined;
        this.currentState.errorMessage = undefined;
        break;
      case 'listening':
        this.currentState.expression = 'curious';
        this.currentState.statusText = customText || 'LISTENING';
        this.currentState.isListening = true;
        this.startAmplitudeSimulation(25, 80);
        break;
      case 'thinking':
        this.currentState.expression = 'processing';
        this.currentState.statusText = customText || 'THINKING';
        this.currentState.isListening = false;
        this.stopAmplitudeSimulation();
        break;
      case 'researching':
        this.currentState.expression = 'focused';
        this.currentState.statusText = customText || (this.currentState.activeAgentName ? `${this.currentState.activeAgentName} Researching...` : 'RESEARCHING');
        this.stopAmplitudeSimulation();
        break;
      case 'executing':
        this.currentState.expression = 'focused';
        this.currentState.statusText = customText || (this.currentState.activeAgentName ? `${this.currentState.activeAgentName} Executing task` : 'EXECUTING');
        this.stopAmplitudeSimulation();
        break;
      case 'success':
        this.currentState.expression = 'happy';
        this.currentState.statusText = customText || 'COMPLETE';
        this.stopAmplitudeSimulation();
        break;
      case 'error':
        this.currentState.expression = 'concerned';
        this.currentState.statusText = customText || 'ACTION FAILED';
        this.currentState.errorMessage = customText;
        this.stopAmplitudeSimulation();
        break;
      case 'offline':
        this.currentState.expression = 'neutral';
        this.currentState.statusText = customText || 'OFFLINE MODE';
        this.stopAmplitudeSimulation();
        break;
      case 'halted':
        this.currentState.expression = 'concerned';
        this.currentState.statusText = customText || 'SYSTEM HALTED';
        this.stopSpeaking();
        this.stopAmplitudeSimulation();
        break;
    }

    this.notify();
  }

  public setExpression(expression: AvatarExpression) {
    this.currentState.expression = expression;
    this.notify();
  }

  public setAgent(agentId?: string, agentName?: string) {
    this.currentState.activeAgentId = agentId;
    this.currentState.activeAgentName = agentName;
    if (agentId && this.currentState.state === 'researching') {
      this.currentState.statusText = `${agentName || agentId} Researching...`;
    } else if (agentId && this.currentState.state === 'executing') {
      const prog = this.currentState.progressPercent ? ` ${this.currentState.progressPercent}%` : '';
      this.currentState.statusText = `${agentName || agentId} Executing task${prog}`;
    }
    this.notify();
  }

  public setProgress(percent: number) {
    this.currentState.progressPercent = Math.min(100, Math.max(0, percent));
    if (this.currentState.state === 'executing') {
      const agent = this.currentState.activeAgentName || 'HOLLOW9';
      this.currentState.statusText = `${agent} Running workflow ${this.currentState.progressPercent}%`;
    }
    this.notify();
  }

  public setSpeechBubble(text?: string) {
    this.currentState.speechBubbleText = text;
    this.notify();
  }

  // Voice synthesis integration with visual animation
  public speak(text: string, onDone?: () => void) {
    if (!text || typeof window === 'undefined') return;

    this.currentState.speechBubbleText = text;
    this.currentState.isSpeaking = true;
    this.currentState.state = 'idle'; // speaking while idle or executing
    this.currentState.expression = 'confident';
    this.startAmplitudeSimulation(40, 95);
    this.notify();

    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const clean = text.replace(/[*#_`]/g, '').slice(0, 350);
        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.rate = 1.05;
        utterance.pitch = 0.95;

        utterance.onend = () => {
          this.stopSpeaking();
          if (onDone) onDone();
        };

        utterance.onerror = () => {
          this.stopSpeaking();
          if (onDone) onDone();
        };

        this.speechUtterance = utterance;
        window.speechSynthesis.speak(utterance);
      } catch (e) {
        console.warn('SpeechSynthesis error:', e);
        // Fallback simulation timer
        setTimeout(() => {
          this.stopSpeaking();
          if (onDone) onDone();
        }, Math.min(4000, text.length * 55));
      }
    } else {
      // Fallback simulation timer
      setTimeout(() => {
        this.stopSpeaking();
        if (onDone) onDone();
      }, Math.min(4000, text.length * 55));
    }
  }

  public stopSpeaking() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    this.currentState.isSpeaking = false;
    this.currentState.speechBubbleText = undefined;
    this.stopAmplitudeSimulation();
    if (this.currentState.state !== 'halted' && this.currentState.state !== 'error') {
      this.currentState.state = 'idle';
      this.currentState.expression = 'neutral';
      this.currentState.statusText = 'IDLE — READY FOR DIRECTIVE';
    }
    this.notify();
  }

  public setListening(listening: boolean) {
    this.currentState.isListening = listening;
    if (listening) {
      this.setState('listening');
    } else {
      if (this.currentState.state === 'listening') {
        this.setState('idle');
      }
    }
  }

  private startAmplitudeSimulation(min: number, max: number) {
    this.stopAmplitudeSimulation();
    this.amplitudeInterval = setInterval(() => {
      // generate natural speech jitter
      const target = Math.floor(Math.random() * (max - min + 1)) + min;
      this.currentState.audioAmplitude = target;
      this.notify();
    }, 120);
  }

  private stopAmplitudeSimulation() {
    if (this.amplitudeInterval) {
      clearInterval(this.amplitudeInterval);
      this.amplitudeInterval = null;
    }
    this.currentState.audioAmplitude = 0;
  }
}

export const avatarEventBus = new AvatarEventBus();
