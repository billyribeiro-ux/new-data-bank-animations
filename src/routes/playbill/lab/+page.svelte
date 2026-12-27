<script lang="ts">
  import FilmLab from "#lib/FilmLab.svelte";
  import * as config from "#lib/playbill/motion";
  import View from "#lib/playbill/View.svelte";
  const names = [
    "Event",
    "Model",
    "Ink",
    "Slant",
    "Paper",
    "Noise",
    "Lines",
    "Light",
    "Drive",
    "Start",
    "Camera",
    "Face",
    "Pattern",
    "Lettering",
    "Distance",
    "Rotation",
    "Speed",
    "Bloom",
    "Wipe",
    "Outgoing",
    "Incoming",
    "Letters",
    "Timing",
    "Screen",
    "Flare",
    "Streak",
    "Fan",
    "Slats",
    "Light leak",
    "Rays",
  ];
</script>

<FilmLab {config} {View} label="Playbill" path="/playbill/" {names} chapters={32} />
