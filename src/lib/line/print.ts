import { paint, type Frame } from "./landscape";
import { type ticket } from "./atlas";
export function printPass(frame: Frame, plan: ReturnType<typeof ticket>) {
  const cv = document.createElement("canvas");
  cv.width = 1500;
  cv.height = 2000;
  const c = cv.getContext("2d")!;
  const sky = document.createElement("canvas");
  sky.width = 1500;
  sky.height = 1040;
  paint(sky.getContext("2d")!, frame);
  c.drawImage(sky, 0, 0);
  c.fillStyle = "#fff2d4";
  c.fillRect(0, 1040, 1500, 960);
  c.fillStyle = "#141832";
  c.font = '38px "Space Mono"';
  c.fillText("NIGHTLINE   /   " + plan.route + "    +    " + plan.train, 80, 1140);
  c.font = '700 204px "Barlow Condensed"';
  c.fillText(plan.city.toUpperCase(), 70, 1345, 1310);
  c.font = '38px "Space Mono"';
  c.fillText(
    plan.traveller + "    /    " + plan.seat + "    /    Party of " + plan.party,
    80,
    1425,
    1310,
  );
  plan.stops.forEach((s, i) => {
    const y = 1530 + i * 75;
    c.fillRect(80, y - 54, 1340, 2);
    c.fillText((plan.favourite === s.station ? "✳  " : "") + s.station, 80, y, 940);
    c.fillText(s.arrival, 1240, y);
  });
  c.font = 'italic 53px "Instrument Serif"';
  c.fillText(plan.note, 80, 1870, 1340);
  c.font = '25px "Space Mono"';
  c.fillText("SOUVENIR   /   FICTIONAL JOURNEY   /   NOT VALID FOR TRAVEL", 80, 1950);
  const a = document.createElement("a");
  a.href = cv.toDataURL();
  a.download = plan.city + ".png";
  a.click();
}
