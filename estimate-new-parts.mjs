import fs from "node:fs";

const categories = {
  bumperCover:[6.5,72,24,20,62], bumperBar:[28,72,12,10,61], bumperEnd:[7,28,18,12,53],
  bumperAccessory:[4,36,12,7,46], reinforcement:[20,70,9,7,64], absorber:[4,68,9,8,60],
  valance:[7,68,18,9,57], grille:[5,45,17,6,58], radiatorSupport:[18,48,28,10,58],
  heatExchanger:[18,34,28,6,60], heaterCore:[7,14,12,8,57], oilPan:[10,22,16,9,58],
  fan:[7,32,28,8,55], headlight:[8,25,16,12,63], tailLight:[5,20,12,9,62],
  fogLight:[2.5,10,8,7,62], smallLight:[1.5,12,7,5,58], hood:[45,62,54,7,60],
  deckLid:[48,58,44,10,51], fenderLiner:[4,45,28,12,58], fender:[12,48,28,10,61],
  door:[55,54,42,10,54], doorHandle:[1.5,12,6,4,58], mirror:[7,16,11,10,63],
  camera:[0.8,7,6,5,57], molding:[2,48,7,5,48], shield:[6,42,30,7,50],
  runningBoard:[35,78,14,10,60], spoiler:[8,55,14,9,56], fuelTank:[30,48,36,16,57],
  fuelFiller:[3,28,10,8,55], fuelPump:[4,14,10,9,54], reservoir:[3,16,12,10,58],
  mudGuard:[2.5,20,14,6,53], bedRail:[4,72,8,5,55], bodyPanel:[18,48,32,8,45],
  frameRail:[18,48,12,8,44], brakePads:[8,12,10,6,61], wheelCover:[3,20,20,5,58],
  licenseBracket:[1,14,8,3,62], bracket:[2.5,14,9,5,45], support:[8,32,20,8,43],
  housing:[4,20,14,9,45], bezel:[1.5,16,10,4,47], duct:[2,20,12,8,52],
  seal:[2,60,8,5,45], glass:[22,50,34,6,52], hinge:[3,10,7,5,57],
  washerCover:[0.3,6,4,3,64], sensor:[0.5,6,5,4,55], exhaust:[18,50,18,12,45],
  axle:[18,36,8,8,48], wheel:[26,28,28,12,48], plate:[3,18,12,4,42],
  retainer:[1,16,8,4,43], cover:[3,24,16,7,38], assembly:[12,30,22,12,32],
  generic:[8,24,18,10,10]
};

const rules = [
  [/(?!.*grille)(?:bumper.*cover|cover.*bumper)/,"bumperCover"],[/bumper.*face bar|face bar.*bumper|bumper frame/,"bumperBar"],
  [/bumper end/,"bumperEnd"],[/bumper.*(pad|guard|filler|impact strip)|(?:pad|guard|filler|impact strip).*bumper/,"bumperAccessory"],
  [/rebar|impact bar/,"reinforcement"],[/absorber/,"absorber"],[/valance|air dam/,"valance"],[/grille/,"grille"],
  [/radiator support/,"radiatorSupport"],[/(radiator|condenser|condensor|intercooler|cooler)/,"heatExchanger"],
  [/heater core/,"heaterCore"],[/oil pan/,"oilPan"],[/fan shroud|fan blade|fan asm|fan assembly/,"fan"],
  [/headlight(?! washer)|head lamp/,"headlight"],[/(tail light|taillight|tailight|tail lamp)/,"tailLight"],
  [/(fog light|fog lamp|driving light)/,"fogLight"],[/(signal|marker|parking|daytime running|stop lamp|back up light|trunk lamp|reflector)/,"smallLight"],
  [/hood/,"hood"],[/deck lid|tailgate|tail gate|liftgate|trunk lid/,"deckLid"],[/fender liner|wheelhouse liner|splash shield/,"fenderLiner"],
  [/fender/,"fender"],[/door.*(shell|assembly|panel)|(?:shell|assembly|panel).*door/,"door"],[/door handle|tailgate handle|tail gate handle/,"doorHandle"],
  [/(front|rear).*(driver|passenger).*door$|door$/,"door"],[/mirror|mirearor/,"mirror"],[/camera/,"camera"],
  [/(molding|trim|wheel arch)/,"molding"],[/(underbody|undercar|engine).*shield|skid plate|shield|deflector/,"shield"],
  [/running board|side step|step pad/,"runningBoard"],[/spoiler/,"spoiler"],[/fuel tank/,"fuelTank"],
  [/filler neck|fuel filler|fuel neck filler/,"fuelFiller"],[/fuel (pump|module)/,"fuelPump"],[/reservoir/,"reservoir"],
  [/mud guard/,"mudGuard"],[/truck bed rail cap/,"bedRail"],[/truck bed floor|cab corner|body panel/,"bodyPanel"],
  [/frame rail|tie bar/,"frameRail"],[/brake pads/,"brakePads"],[/hubcap|center cap|wheel skin|whl skin|impostor/,"wheelCover"],
  [/license.*(bracket|plate)/,"licenseBracket"],[/bracket|brace/,"bracket"],[/support/,"support"],[/panel/,"bodyPanel"],
  [/housing/,"housing"],[/bezel|insert/,"bezel"],[/duct/,"duct"],[/seal/,"seal"],[/window|glass/,"glass"],
  [/hinge/,"hinge"],[/washer.*(cover|cap)/,"washerCover"],[/sensor/,"sensor"],[/exhaust/,"exhaust"],[/axle/,"axle"],
  [/wheel/,"wheel"],[/plate/,"plate"],[/retainer|guide/,"retainer"],[/cover/,"cover"],[/assembly/,"assembly"]
];

const prefixDefaults = {
  ALY:"wheel", IWC:"wheelCover", IWCIMP:"wheelCover", CNDDPI:"heatExchanger", CND:"heatExchanger",
  RAD:"heatExchanger", HTR:"heaterCore", FTK:"fuelTank", FFN:"fan", FMD:"fan", FST:"fuelTank",
  WST:"seal", RRP:"bodyPanel"
};

function titleCategory(title) {
  const text=title.toLowerCase();
  return (rules.find(([pattern])=>pattern.test(text))||[null,"generic"])[1];
}

function numericFamily(id) {
  const match=id.match(/^[A-Z]{2,5}(\d{4})/);
  return match ? match[1] : null;
}

function alphaPrefix(id) {
  return (id.match(/^[A-Z]+/)||[])[0]||null;
}

function addVote(map,key,category) {
  if(!key)return;
  if(!map.has(key))map.set(key,new Map());
  const votes=map.get(key);
  votes.set(category,(votes.get(category)||0)+1);
}

function majority(votes,minCount,purityMinimum) {
  if(!votes)return null;
  const sorted=[...votes].sort((a,b)=>b[1]-a[1]);
  const total=sorted.reduce((sum,item)=>sum+item[1],0);
  const [category,count]=sorted[0];
  const purity=count/total;
  return count>=minCount&&purity>=purityMinimum?{category,count,total,purity}:null;
}

function valuesFor(category,scoreOverride,title="") {
  let [weight,length,width,height,baseScore]=categories[category]||categories.generic;
  const text=title.toLowerCase();
  if(/alumini?um/.test(text))weight*=0.78;
  if(/plastic/.test(text))weight*=0.72;
  if(/steel/.test(text))weight*=1.18;
  const round=n=>Math.round(n*10)/10;
  weight=round(weight);length=round(length);width=round(width);height=round(height);
  const dim=round(length+2*width+2*height);
  return [weight,length,width,height,dim,scoreOverride??baseScore];
}

const oldLines=fs.readFileSync("../upload/tmp_auto_search (1).csv","utf8").replace(/\r/g,"").trim().split("\n").slice(1);
const titles=new Map(),familyVotes=new Map(),prefixVotes=new Map(),oldRecords=[];
for(const line of oldLines){
  const comma=line.indexOf(",");
  const id=line.slice(0,comma).trim(),title=line.slice(comma+1).trim(),category=titleCategory(title);
  if(!titles.has(id))titles.set(id,title);
  oldRecords.push({id,category});
  addVote(familyVotes,numericFamily(id),category);
  addVote(prefixVotes,alphaPrefix(id),category);
}

const ids=fs.readFileSync("../upload/tmp_auto_search.csv","utf8").replace(/\r/g,"").trim().split("\n").slice(1).map(x=>x.trim()).filter(Boolean);
const output=["Partslink Number,Weight (lb),Length (in),Width (in),Height (in),DIM,Accuracy Score (%)"];
const methods={exactTitle:0,numericFamily:0,learnedPrefix:0,knownPrefix:0,generic:0};
let familyEvaluated=0,familyAgreed=0;
for(const record of oldRecords){
  const learned=majority(familyVotes.get(numericFamily(record.id)),3,0.60);
  if(learned){familyEvaluated++;if(learned.category===record.category)familyAgreed++;}
}

for(const id of ids){
  const title=titles.get(id);
  let category,score,method;
  if(title){
    category=titleCategory(title);method="exactTitle";
  }else{
    const family=majority(familyVotes.get(numericFamily(id)),3,0.60);
    const prefix=alphaPrefix(id);
    const learned=majority(prefixVotes.get(prefix),5,0.78);
    if(family){
      category=family.category;score=Math.min(52,Math.round(27+family.purity*18+Math.log10(family.count+1)*2));method="numericFamily";
    }else if(prefixDefaults[prefix]){
      category=prefixDefaults[prefix];score=42;method="knownPrefix";
    }else if(learned){
      category=learned.category;score=Math.min(42,Math.round(22+learned.purity*14));method="learnedPrefix";
    }else{
      category="generic";score=10;method="generic";
    }
  }
  methods[method]++;
  output.push([id,...valuesFor(category,score,title||"")].join(","));
}

fs.writeFileSync("parts-completed.csv",output.join("\n")+"\n");
console.log(JSON.stringify({records:ids.length,methods,
  familyModel:{evaluated:familyEvaluated,agreementPercent:Math.round(familyAgreed/familyEvaluated*1000)/10}},null,2));
