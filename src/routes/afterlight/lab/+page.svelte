<script lang="ts">
  import FilmLab from "#lib/FilmLab.svelte";
  import * as config from "#lib/afterlight/motion";
  import View from "#lib/afterlight/View.svelte";
  const names = [
    "World",
    "Model",
    "Colour",
    "Pitch",
    "Sky",
    "Mist",
    "Surface",
    "Light",
    "Motion",
    "Phase",
    "Camera",
    "Weather",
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
  ];
</script>

<FilmLab {config} {View} label="Afterlight" path="/afterlight/" {names} chapters={30} />
