import { parse, type Collection } from "./catalog.ts";
export const collection: Collection = {
  key: "paper",
  title: "Paper",
  tag: "2D",
  description: "An illustrated journey through twelve imaginary places.",
  subjects:
    parse(`Tide|Light keeper|The last boat has gone. A single lamp keeps sweeping the headland, picking out the white tips of the waves.|Beacon bearing|Aim the light across the water.|Last light
Drift|Above the valley|Before the village wakes, a woven basket rises just high enough to see the next ridge.|Flight height|Lift the balloon above the layers of mist.|Soft landing
Pines|The quiet line|A cabin sits at the end of a path buried overnight. One window still burns through the snow.|Snowfall|Bring the flakes closer together.|White silence
Dune|Long shadows|The ridge ahead moves a little every night. By morning the wind has erased the tracks behind us.|Wind ripples|Change the spacing of the ripples in the sand.|Shifting ground
Jetty|Under sail|A triangle of linen turns gold as it slips into a narrow channel between two islands.|Sail position|Guide the sloop from one headland to the next.|Open passage
Peak|The crossing|Two red cabins trade places above a long blue ravine. For a moment the cables are perfectly still.|Cable travel|Send the cabins in opposite directions.|High wire
Neon|Last train|A ribbon of lit windows crosses the city. Its reflection arrives at the river a moment later.|Train position|Move the carriages across the viaduct.|Night service
Falls|The gorge|At the lip of the falls the river seems to pause. Then the whole valley fills with spray.|Water volume|Widen the curtain and watch the mist gather.|Free fall
Halo|Northern sky|Green curtains turn above the inlet. The water holds a second sky for as long as the wind stays low.|Aurora strength|Brighten the moving bands above the fjord.|Polar glow
Grove|A hill in summer|A lane curves between rows of cypress. At its highest bend a small farmhouse watches the fields change colour.|Sun height|Follow the sun across the ridge.|Golden hour
Reed|The pond|Two carp circle beneath the lilies. Their tails send widening rings out to the reeds.|School radius|Open the circle between the fish.|Still water
Orbit|After midnight|At the top of the hill a slit opens in a white dome. The telescope follows a pale companion across the stars.|Telescope angle|Tilt the instrument toward the moon.|Deep sky`),
};
