<script lang="ts">
  import { onMount } from "svelte";
  import { sites, type Site, picture } from "./catalog";
  let { s, progress }: { s: Site; progress: number } = $props();
  const lead = $derived(sites[s.sector * 10]);
  let film: HTMLVideoElement,
    failed = $state(false),
    ready = $state(false),
    playing = $state(false),
    position = $state(0),
    manual = $state(false);
  let track = () => {};
  $effect(() => {
    if (!manual && !playing) {
      position = Math.min(1, Math.max(0, progress + 0.5));
      track();
    }
  });
  onMount(() => {
    function update() {
      if (
        ready &&
        !playing &&
        !film.seeking &&
        Math.abs(film.currentTime - position * film.duration) > 0.025
      )
        film.currentTime = Math.min(film.duration - 0.02, position * film.duration);
    }
    function init() {
      ready = Number.isFinite(film.duration);
      update();
    }
    function ended() {
      playing = false;
      manual = true;
      position = 1;
    }
    function clock() {
      if (playing && film.duration) position = film.currentTime / film.duration;
    }
    track = update;
    film.addEventListener("loadedmetadata", init);
    film.addEventListener("timeupdate", clock);
    film.addEventListener("ended", ended);
    film.addEventListener("seeked", update);
    // A basic local server may return the entire file but no seekable byte ranges.
    const controller = new AbortController();
    let source = "";
    function unavailable() {
      failed = true;
      ready = false;
    }
    film.addEventListener("error", unavailable);
    void fetch("/flagships-art/" + lead.slug + ".mp4", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw Error(response.statusText);
        return response.blob();
      })
      .then((blob) => {
        if (controller.signal.aborted) return;
        source = URL.createObjectURL(blob);
        film.src = source;
      })
      .catch(() => {
        if (!controller.signal.aborted) unavailable();
      });
    return () => {
      controller.abort();
      film.removeEventListener("error", unavailable);
      if (source) URL.revokeObjectURL(source);
      film.pause();
      film.removeEventListener("loadedmetadata", init);
      film.removeEventListener("timeupdate", clock);
      film.removeEventListener("ended", ended);
      film.removeEventListener("seeked", update);
    };
  });
</script>

<div class="sf-film">
  <video
    aria-label={lead.name + " studio reel"}
    playsinline
    muted
    preload="auto"
    bind:this={film}
    poster={picture(lead)}
  ></video>
  <div>
    <button
      disabled={!ready}
      onclick={() => {
        manual = true;
        playing = !playing;
        if (playing) {
          if (position > 0.99) film.currentTime = 0;
          void film.play().catch(() => (playing = false));
        } else film.pause();
      }}
    >
      {playing ? "Pause" : "Play"} ↗
    </button>
    <input
      aria-label="Film position"
      disabled={!ready}
      type="range"
      min="0"
      max="1"
      step=".001"
      value={position}
      oninput={(e) => {
        manual = true;
        playing = false;
        film.pause();
        position = Number(e.currentTarget.value);
        track();
      }}
    />
    <small>
      {failed ? "Film unavailable" : lead.name + "　/　" + Math.round(100 * position) + "%"}
    </small>
  </div>
</div>
