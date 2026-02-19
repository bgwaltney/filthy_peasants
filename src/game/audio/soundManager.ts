  export class SoundManager {
    private sounds: Map<string, HTMLAudioElement> = new Map();
    private volume = 1.0;
    private muted = false;

    // Music playlist properties
    private musicPlaylist: string[] = [];
    private musicIndex = 0;
    public musicAudio: HTMLAudioElement | null = null;
    public musicPlaying = false;

    constructor() {}

    /**
     * Load a sound file
     */
    loadSound(name: string, url: string) {
      const audio = new Audio(url);
      audio.volume = this.volume;
      this.sounds.set(name, audio);
    }

    /**
     * Play a sound effect
     */
    play(name: string, options?: { volume?: number; loop?: boolean }) {
      const audio = this.sounds.get(name);
      if (!audio || this.muted) return;

      // Clone the audio to allow overlapping plays
      const clone = audio.cloneNode() as HTMLAudioElement;
      clone.volume = options?.volume !== undefined ? options.volume : this.volume;
      clone.loop = options?.loop || false;

      clone.play().catch((err) => {
        console.warn(`Failed to play sound ${name}:`, err);
      });

      return clone;
    }

    /**
     * Load a playlist of music tracks
     */
    loadMusicPlaylist(trackNames: string[]) {
      this.musicPlaylist = trackNames;
      this.musicIndex = 0;
    }

    /**
     * Start playing background music
     */
    playMusic() {
      if (this.musicPlaylist.length === 0) return;
      this.stopMusic();
      this.musicIndex = 0;
      this.playMusicTrack(this.musicPlaylist[this.musicIndex]);
    }

    /**
     * Play a specific track and set up next track
     */
    private playMusicTrack(name: string) {
      const audio = this.sounds.get(name);
      if (!audio) return;
      this.musicAudio = audio.cloneNode() as HTMLAudioElement;
      this.musicAudio.volume = this.volume;
      this.musicAudio.onended = () => {
        this.musicIndex = (this.musicIndex + 1) % this.musicPlaylist.length;
        this.playMusicTrack(this.musicPlaylist[this.musicIndex]);
      };
      this.musicAudio.play();
      this.musicPlaying = true;
    }

    /**
     * Stop background music
     */
    stopMusic() {
      if (this.musicAudio) {
        this.musicAudio.pause();
        this.musicAudio.currentTime = 0;
        this.musicAudio = null;
        this.musicPlaying = false;
      }
    }

    /**
     * Set master volume (0.0 - 1.0)
     */
    setVolume(volume: number) {
      this.volume = Math.max(0, Math.min(1, volume));
      for (const audio of this.sounds.values()) {
        audio.volume = this.volume;
      }
      if (this.musicAudio) {
        this.musicAudio.volume = this.volume;
      }
    }

    /**
     * Mute/unmute all sounds
     */
    setMuted(muted: boolean) {
      this.muted = muted;
    }

    /**
     * Check if sounds are muted
     */
    isMuted(): boolean {
      return this.muted;
    }
  }
