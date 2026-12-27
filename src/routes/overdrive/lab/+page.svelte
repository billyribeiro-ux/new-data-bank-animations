<script lang="ts">
  import FilmLab from "#lib/FilmLab.svelte";
  import * as config from "#lib/overdrive/motion";
  import View from "#lib/overdrive/View.svelte";
  const names = [
    "Series",
    "Machine",
    "Livery",
    "Width",
    "Surface",
    "Grain",
    "Detail",
    "Beacon",
    "Velocity",
    "Start",
    "Lens",
    "Stripe",
    "Bank",
    "Shade",
    "Camera",
    "Finish",
    "Gate",
    "Weather",
    "Course",
    "Trail",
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
    "Pulse",
  ];
</script>

<FilmLab {config} {View} label="Overdrive" path="/overdrive/" {names} chapters={38} />
