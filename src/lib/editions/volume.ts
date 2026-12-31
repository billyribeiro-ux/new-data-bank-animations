import { parse, type Collection } from "./catalog.ts";
export const collection: Collection = {
  key: "volume",
  title: "Volume",
  tag: "3D",
  description:
    "A working collection of twelve kinetic sculptures. Turn, unfold and tune each piece.",
  subjects:
    parse(`Gyro|Three axes|Each hoop turns on the one outside it. Look through the gaps and the central pearl seems to hang in empty space.|Axis tilt|Fold the frames around the floating core.|Balance
Spire|Rotating floors|A stack of thin terraces winds around a brass lift shaft. Follow a corner upward to trace a second, invisible staircase.|Floor twist|Turn each floor a little further than the last.|Skyline
Iris|Light gate|Overlapping leaves pivot around the edge of a lens. A narrow opening grows until it frames the light behind it.|Aperture|Pull the leaves back into the barrel.|Exposure
Cradle|In sympathy|A row of suspended weights exchanges a single impulse. Watch the last ball leave just as the first comes to rest.|Swing arc|Set how far the end weights can travel.|Return
Petal|Spring steel|Two whorls of pressed metal petals surround a polished seed. The shorter blades shelter it until the outer ones open.|Bloom angle|Unfold the outer and inner crowns.|Flowering
Rotor|Crosswind|Each blade catches a different strip of light as it circles the hub. The tips disappear behind the rolled edge of the housing.|Blade pitch|Feather the blades around their radial axes.|Slipstream
Coil|Double thread|A pair of coloured rails curls around a ladder of bright rungs. Sight down the axis to watch the rungs form a wheel.|Winding|Increase the turns along the spine.|Twinned
Prism|Sliding layers|Twenty-seven enamel blocks share one centre. At rest the seams look like fine ink lines on a solid cube.|Separation|Draw the pieces away from their common centre.|Assembly
Loom|Standing wave|A row of weighted rods traces a travelling wave. The high points drift sideways while each rod moves only up and down.|Amplitude|Raise the crests above the frame.|Interference
Vault|Folding roof|Paired ribs open from a narrow spine. Each catches the previous rib’s reflection as the roof lifts from the ground.|Roof span|Fan out the paired ribs to either side.|Shelter
Orrery|Small heavens|A model sun turns inside a nest of orbital tracks. The quickest planet slips past the others on the shortest path.|Orbit spread|Expand the distance between the planets.|Conjunction
Relay|Signal path|A chain of hinged links reaches out from a rotating pedestal. At the tip, a small lamp sweeps an arc in the air.|Elbow bend|Curl the upper links back toward the base.|Contact`),
};
