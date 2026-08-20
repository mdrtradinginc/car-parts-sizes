import fs from "node:fs";

const rules = [
  [/(?!.*grille)(?:bumper.*cover|cover.*bumper)/, "Bumper cover", 6.5, 72, 24, 20, 62],
  [/bumper.*face bar|face bar.*bumper|bumper frame/, "Bumper face bar", 28, 72, 12, 10, 61],
  [/bumper end/, "Bumper end", 7, 28, 18, 12, 53],
  [/bumper.*(pad|guard|filler|impact strip)|(?:pad|guard|filler|impact strip).*bumper/, "Bumper accessory", 4, 36, 12, 7, 46],
  [/^bumper(?:\s|$)|bumper (front|rear)/, "Bumper component", 12, 68, 20, 14, 34],
  [/rebar|impact bar/, "Bumper reinforcement", 20, 70, 9, 7, 64],
  [/absorber/, "Bumper absorber", 4, 68, 9, 8, 60],
  [/valance/, "Valance", 7, 68, 18, 9, 57],
  [/grille/, "Grille", 5, 45, 17, 6, 58],
  [/radiator support/, "Radiator support", 18, 48, 28, 10, 58],
  [/(radiator|condenser|condensor|intercooler|cooler)/, "Heat exchanger", 18, 34, 28, 6, 60],
  [/heater core/, "Heater core", 7, 14, 12, 8, 57],
  [/oil pan/, "Oil pan", 10, 22, 16, 9, 58],
  [/fan shroud/, "Fan shroud", 7, 32, 28, 8, 55],
  [/fan blade/, "Fan blade", 5, 24, 24, 7, 55],
  [/headlight(?! washer)/, "Headlight", 8, 25, 16, 12, 63],
  [/head lamp/, "Headlight", 8, 25, 16, 12, 57],
  [/(tail light|taillight)/, "Tail light", 5, 20, 12, 9, 62],
  [/tailight|tail lamp/, "Tail light", 5, 20, 12, 9, 56],
  [/(fog light|fog lamp)/, "Fog light", 2.5, 10, 8, 7, 62],
  [/(signal light|signal lamp|marker light|marker lamp|reflector)/, "Signal or marker light", 1.5, 12, 7, 5, 58],
  [/daytime running (light|lamp)|stop lamp|back up light|trunk lamp|tail lamp/, "Auxiliary light", 2.5, 15, 9, 7, 57],
  [/(light|lamp) assembly/, "Light assembly", 4, 18, 12, 8, 51],
  [/hood/, "Hood", 45, 62, 54, 7, 60],
  [/deck lid|tailgate|liftgate|trunk lid/, "Deck lid or liftgate", 48, 58, 44, 10, 51],
  [/fender liner|wheelhouse liner|splash shield/, "Fender liner", 4, 45, 28, 12, 58],
  [/fender/, "Fender", 12, 48, 28, 10, 61],
  [/door.*(shell|assembly|panel)|(?:shell|assembly|panel).*door/, "Door", 55, 54, 42, 10, 54],
  [/(front|rear).*(driver|passenger).*door$|door$|door (driver|passenger)/, "Door", 55, 54, 42, 10, 48],
  [/door handle|tailgate handle/, "Door handle", 1.5, 12, 6, 4, 58],
  [/mirror/, "Mirror", 7, 16, 11, 10, 63],
  [/park assist.*camera|backup.*camera|camera/, "Automotive camera", 0.8, 7, 6, 5, 57],
  [/wheel arch.*(molding|trim)|fender.*(molding|trim)/, "Wheel arch trim", 2, 38, 8, 5, 57],
  [/(molding|trim)/, "Molding or trim", 2, 48, 7, 5, 48],
  [/(underbody|undercar|engine).*shield|skid plate/, "Underbody shield", 8, 42, 30, 7, 53],
  [/(shield|deflector)/, "Shield or deflector", 4, 40, 26, 6, 46],
  [/running board|side step|step pad/, "Running board", 35, 78, 14, 10, 60],
  [/spoiler/, "Spoiler", 8, 55, 14, 9, 56],
  [/fuel tank/, "Fuel tank", 30, 48, 36, 16, 57],
  [/fuel neck filler/, "Fuel filler", 3, 28, 10, 8, 50],
  [/fuel (pump|module)/, "Fuel pump or module", 4, 14, 10, 9, 54],
  [/(filler neck|fuel filler)/, "Fuel filler", 3, 28, 10, 8, 55],
  [/reservoir/, "Reservoir", 3, 16, 12, 10, 58],
  [/mud guard/, "Mud guard", 2.5, 20, 14, 6, 53],
  [/truck bed rail cap/, "Bed rail cap", 4, 72, 8, 5, 55],
  [/truck cab corner/, "Cab corner", 6, 26, 18, 8, 48],
  [/truck bed floor/, "Truck bed floor", 65, 78, 65, 8, 45],
  [/frame rail|tie bar/, "Frame rail or tie bar", 18, 48, 12, 8, 44],
  [/brake pads/, "Brake pad set", 8, 12, 10, 6, 61],
  [/hubcap|center cap|wheel skin/, "Wheel cover", 3, 20, 20, 5, 58],
  [/whl skin|impostor/, "Wheel cover", 3, 20, 20, 5, 48],
  [/license.*(bracket|plate)/, "License bracket", 1, 14, 8, 3, 62],
  [/bracket/, "Bracket", 2.5, 14, 9, 5, 45],
  [/support/, "Support", 8, 32, 20, 8, 43],
  [/panel/, "Body panel", 18, 48, 32, 8, 45],
  [/housing/, "Housing", 4, 20, 14, 9, 45],
  [/bezel|insert/, "Bezel or insert", 1.5, 16, 10, 4, 47],
  [/duct/, "Air duct", 2, 20, 12, 8, 52],
  [/seal/, "Seal", 2, 60, 8, 5, 45],
  [/window|glass/, "Automotive glass", 22, 50, 34, 6, 52],
  [/hinge/, "Hinge", 3, 10, 7, 5, 57],
  [/washer.*(cover|cap)/, "Washer cover", 0.3, 6, 4, 3, 64],
  [/washer/, "Washer component", 2, 12, 9, 7, 45],
  [/sensor/, "Sensor", 0.5, 6, 5, 4, 55],
  [/exhaust/, "Exhaust component", 18, 50, 18, 12, 45],
  [/axle/, "Axle", 18, 36, 8, 8, 48],
  [/wheel/, "Wheel", 26, 28, 28, 12, 48],
  [/plate/, "Plate", 3, 18, 12, 4, 42],
  [/retainer|guide/, "Retainer or guide", 1, 16, 8, 4, 43],
  [/extension/, "Body extension", 4, 28, 16, 7, 40],
  [/liner/, "Liner", 4, 40, 26, 8, 43],
  [/cover/, "Cover", 3, 24, 16, 7, 38],
  [/assembly/, "General assembly", 12, 30, 22, 12, 32]
];

function round(value) {
  return Math.round(value * 10) / 10;
}

function estimate(title) {
  const normalized = title.toLowerCase();
  const rule = rules.find(([pattern]) => pattern.test(normalized));
  let [, category, weight, length, width, height, accuracy] =
    rule || [null, "Unclassified automotive part", 8, 24, 18, 10, 20];

  if (/alumini?um/.test(normalized)) weight *= 0.78;
  if (/plastic/.test(normalized)) weight *= 0.72;
  if (/steel/.test(normalized)) weight *= 1.18;
  if (/assembly/.test(normalized) && category !== "General assembly") weight *= 1.08;
  if (/\b(small|mini)\b/.test(normalized)) { weight *= 0.75; length *= 0.85; width *= 0.85; height *= 0.85; }
  if (/truck|suv|pickup/.test(normalized)) { weight *= 1.12; length *= 1.08; width *= 1.05; }

  weight = round(weight);
  length = round(length);
  width = round(width);
  height = round(height);
  const dim = round(length + width * 2 + height * 2);
  return {category, weight, length, width, height, dim, accuracy};
}

const source = fs.readFileSync("parts.csv", "utf8").replace(/\r/g, "").trimEnd().split("\n");
const output = ["Partslink Number,Title,Weight (lb),Length (in),Width (in),Height (in),DIM,Accuracy Score (%)"];
const categoryCounts = new Map();

for (const line of source.slice(1)) {
  const comma = line.indexOf(",");
  const number = line.slice(0, comma).trim();
  const title = line.slice(comma + 1).trim();
  const result = estimate(title);
  categoryCounts.set(result.category, (categoryCounts.get(result.category) || 0) + 1);
  output.push([number, title, result.weight, result.length, result.width, result.height, result.dim, result.accuracy].join(","));
}

fs.writeFileSync("parts-estimated.csv", output.join("\n") + "\n");
console.log(JSON.stringify({
  records: output.length - 1,
  categories: [...categoryCounts.entries()].sort((a,b) => b[1] - a[1])
}, null, 2));
