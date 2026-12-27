<script lang="ts">
  import FilmLab from "#lib/FilmLab.svelte";
  import * as config from "#lib/cutaway/motion";
  import View from "#lib/cutaway/View.svelte";
  const names = [
    "District",
    "Model",
    "Tint",
    "Rise",
    "Paper",
    "Grain",
    "Detail",
    "Sun",
    "Flow",
    "Start",
    "Lens",
    "Cladding",
    "Alignment",
    "Shade",
    "Camera",
    "Fabric",
    "Street",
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
    "Rays",
    "Slit",
    "Hatch",
  ];
</script>

<FilmLab {config} {View} label="Cutaway" path="/cutaway/" {names} chapters={36} />
