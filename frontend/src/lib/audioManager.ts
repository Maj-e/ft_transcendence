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

    // Create and try to play the new audio.
    // To satisfy browser autoplay policies we attempt a muted autoplay
    // and then unmute on the first user interaction if the user hasn't
    // explicitly muted audio via the manager.
    this.currentAudio = new Audio(src);
    this.currentAudio.loop = loop;
    this.currentAudio.volume = this.volume;
    // Start muted to allow autoplay in browsers that require it.
    this.currentAudio.muted = true;
    this.currentTrack = src;

    const tryPlay = async () => {
      try {
        await this.currentAudio?.play();
        // If the user hasn't set mute via the manager, unmute on first click
        if (!this.isMuted) {
          const handleUserGesture = () => {
            if (this.currentAudio) this.currentAudio.muted = false;
            document.removeEventListener('click', handleUserGesture);
          };
          document.addEventListener('click', handleUserGesture, { once: true });
        }
      } catch (err) {
        // If muted autoplay still fails, fall back to starting playback on first click
        const handleClick = () => {
          this.currentAudio?.play().catch(console.error);
        };
        document.addEventListener('click', handleClick, { once: true });
      }
    };

    tryPlay();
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
