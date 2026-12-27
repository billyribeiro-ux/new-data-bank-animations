<script lang="ts">
  import FilmLab from "#lib/FilmLab.svelte";
  import * as config from "#lib/nocturne/motion";
  import View from "#lib/nocturne/View.svelte";
  const names = [
    "Room",
    "Model",
    "Tint",
    "Incline",
    "Backdrop",
    "Dust",
    "Density",
    "Light",
    "Wave",
    "Start",
    "Lens",
    "Surface",
    "Distortion",
    "Shutter",
    "Trajectory",
    "Swarm",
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
  ];
</script>

<FilmLab {config} {View} label="Nocturne" path="/nocturne/" {names} chapters={34} />
