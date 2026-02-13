// Gestionnaire audio global - une seule musique à la fois

class AudioManager {
  private currentAudio: HTMLAudioElement | null = null;
  private currentTrack: string | null = null;
  private isMuted: boolean = false;
  private volume: number = 0.3;

  play(src: string, loop: boolean = true): void {
    // Si c'est déjà la même piste, ne rien faire
    if (this.currentTrack === src && this.currentAudio) {
      return;
    }

    // Arrêter la musique actuelle
    this.stop();

    // Créer et jouer la nouvelle
    this.currentAudio = new Audio(src);
    this.currentAudio.loop = loop;
    this.currentAudio.volume = this.volume;
    this.currentAudio.muted = this.isMuted;
    this.currentTrack = src;

    this.currentAudio.play().catch(() => {
      // Si autoplay bloqué, démarrer au premier clic
      const handleClick = () => {
        this.currentAudio?.play().catch(console.error);
      };
      document.addEventListener('click', handleClick, { once: true });
    });
  }

  stop(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
      this.currentTrack = null;
    }
  }

  toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.currentAudio) {
      this.currentAudio.muted = this.isMuted;
    }
    return this.isMuted;
  }

  getMuted(): boolean {
    return this.isMuted;
  }

  getVolume(): number {
    return this.volume;
  }

  setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.currentAudio) {
      this.currentAudio.volume = this.volume;
    }
  }
}

// Instance singleton
export const audioManager = new AudioManager();
