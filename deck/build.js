const pptxgen = require("pptxgenjs");
const fs = require("fs");
// Optional: a helper that rewrites the PowerPoint theme colours/fonts. Point THEME_SCRIPT at apply_theme.js to use it.
const path_ = require("path");
const applyTheme = process.env.THEME_SCRIPT ? require(process.env.THEME_SCRIPT).applyTheme : null;
const DIMS = JSON.parse(fs.readFileSync(path_.join(__dirname, "dims.json")));
// Usage: node build.js [output.pptx]   (default: Rocket_Atlas_walkthrough.pptx next to this script)
const OUT = process.argv[2] || path_.join(__dirname, "Rocket_Atlas_walkthrough.pptx");

const F = "Segoe UI";
const NAVY = "1B2A4A", GREY = "56637F", PAPER = "F1F5F7", LINE = "DBE2E9";
const ORANGE = "F4A520", TEAL = "13A88A";
const KERO = "D98A0F", HYDRO = "3B7FC4", METH = "13A88A", SOLID = "7C69C9", STOR = "D94A68";
const LINK = process.env.TOOL_LINK || "https://deanpenner.github.io/Rocket-Atlas/";

const THEME = {
  name: "Orbital Breeze", headFontFace: F, bodyFontFace: F,
  colors: { dk1: NAVY, lt1: "FFFFFF", dk2: GREY, lt2: PAPER, accent1: ORANGE, accent2: TEAL, accent3: KERO,
    accent4: HYDRO, accent5: SOLID, accent6: STOR, hlink: "2F6FB0", folHlink: GREY },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
pres.theme = { headFontFace: F, bodyFontFace: F };
pres.title = "Rocket Atlas: what makes rockets different";

const titlePh = (y, h, size, w) => ({ placeholder: { options: { name: "title", type: "title", x: 0.6, y, w: w || 12.13, h,
  fontFace: F, fontSize: size, bold: true, color: NAVY, align: "left", valign: "top", margin: 0 }, text: "" } });
pres.defineSlideMaster({ title: "CONTENT", background: { color: PAPER },
  objects: [titlePh(0.66, 0.6, 30)],
  slideNumber: { x: 11.9, y: 7.0, w: 0.83, h: 0.3, fontFace: F, fontSize: 12, color: GREY, align: "right" } });
pres.defineSlideMaster({ title: "TITLE", background: { color: PAPER },
  objects: [titlePh(1.2, 2.5, 36, 4.6)] });

// ---------- helpers
function panel(s, x, y, w, h, name) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: "FFFFFF" },
    line: { color: LINE, width: 1.1 }, objectName: name || "Panel" });
}
// image inside a white panel; panel hugs the image unless ph given. returns {x,y,w,h} of panel
function shot(s, key, x, y, w, alt, ph, pw) {
  const [rel, iw, ih] = DIMS[key];
  const path = path_.join(__dirname, rel);
  const pad = 0.12;
  const imgW = w - 2 * pad, imgH = imgW * ih / iw;
  const H = ph || imgH + 2 * pad;
  panel(s, x, y, w, H, "Panel: " + alt);
  s.addImage({ path, x: x + pad, y: y + (H - imgH) / 2, w: imgW, h: imgH, altText: alt });
  return { x, y, w, h: H };
}
function lesson(s, n, title) {
  s.addText(`Lesson ${n} of 9`, { x: 0.6, y: 0.36, w: 4, h: 0.28, fontFace: F, fontSize: 13, color: GREY, margin: 0,
    isTextBox: true, objectName: "Lesson label" });
  s.addText(title, { placeholder: "title" });
}
function big(s, num, cap, x, y, wNum, wCap, size, color) {
  const h = size / 72 * 1.3;
  s.addText(num, { x, y, w: wNum, h, fontFace: F, fontSize: size, bold: true, color: color || ORANGE, margin: 0,
    valign: "middle", isTextBox: true, objectName: "Key number" });
  s.addText(cap, { x: x + wNum + 0.15, y, w: wCap, h, fontFace: F, fontSize: 14, color: GREY, margin: 0,
    valign: "middle", isTextBox: true, objectName: "Key number caption" });
}
// items: array of strings or [boldLead, rest]
function points(s, items, x, y, w, h, size) {
  const runs = [];
  items.forEach((it, i) => {
    const last = i === items.length - 1;
    const base = { bullet: { indent: 16 }, paraSpaceAfter: 8, breakLine: false };
    if (Array.isArray(it)) {
      runs.push({ text: it[0], options: { ...base, bold: true } });
      runs.push({ text: it[1], options: { breakLine: !last } });
    } else {
      runs.push({ text: it, options: { ...base, breakLine: !last } });
    }
  });
  s.addText(runs, { x, y, w, h, fontFace: F, fontSize: size || 15, color: NAVY, margin: 0, valign: "top",
    isTextBox: true, objectName: "Points" });
}
function chartBase(title) {
  return {
    showTitle: true, title, titleFontFace: F, titleFontSize: 14, titleColor: NAVY, titleBold: true,
    showLegend: false, showValue: true, dataLabelFontFace: F, dataLabelFontSize: 14, dataLabelColor: NAVY,
    dataLabelFontBold: true, catAxisLabelFontFace: F, catAxisLabelFontSize: 13, catAxisLabelColor: GREY,
    valAxisLabelFontFace: F, valAxisLabelFontSize: 13, valAxisLabelColor: GREY, valAxisHidden: true,
    valGridLine: { style: "none" }, catGridLine: { style: "none" }, valAxisMinVal: 0, barGapWidthPct: 45,
    catAxisLineShow: true,
  };
}
function notes(s, t) { s.addNotes(t); }

// ---------- 1 Title
{
  const s = pres.addSlide({ masterName: "TITLE" });
  s.addText("Rocket Atlas: what makes rockets different", { placeholder: "title" });
  s.addText("A walkthrough of the tool's nine lessons. Figures as of December 2026.", { x: 0.6, y: 3.95, w: 4.6, h: 1.2,
    fontFace: F, fontSize: 18, color: GREY, margin: 0, valign: "top", isTextBox: true });
  s.addText([{ text: "Open the tool", options: { bold: true, color: NAVY, breakLine: true } },
    { text: LINK, options: { hyperlink: { url: LINK }, color: "2F6FB0", fontSize: 13 } }],
    { x: 0.6, y: 5.3, w: 4.7, h: 0.9, fontFace: F, fontSize: 14, margin: 0, valign: "top", isTextBox: true,
      objectName: "Tool link" });
  shot(s, "title_lineup.png", 5.5, 1.25, 7.23, "Rocket Atlas lineup: every rocket drawn to the same scale, coloured by propellant");
  notes(s, "Rocket Atlas draws every rocket to one scale. This deck follows its nine lessons.");
}

// ---------- 2 Overview
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  s.addText("Five views and nine guided lessons", { placeholder: "title" });
  shot(s, "tool_overview.png", 0.6, 1.6, 7.1, "Rocket Atlas overview screen with the five views along the top");
  big(s, "29", "rocket families, from Saturn V (1967) to rockets still in development", 8.1, 1.55, 1.55, 3.0, 54);
  points(s, [
    ["Lineup: ", "every rocket to scale, coloured by propellant"],
    ["Compare: ", "two to four side by side"],
    ["Orbits: ", "where rockets go and what it costs"],
    ["Configure: ", "published versions: boosters, stages, reuse"],
    ["Physics lab: ", "build your own; a step-by-step flight model"],
  ], 8.1, 2.95, 4.63, 3.0, 15);
  s.addText("The Lessons button walks through the nine lessons that follow.", { x: 8.1, y: 6.05, w: 4.63, h: 0.7,
    fontFace: F, fontSize: 15, bold: true, color: TEAL, margin: 0, valign: "top", isTextBox: true });
}

// ---------- 3 Lesson 1
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  lesson(s, 1, "Size says little about lift");
  shot(s, "lineup_height.png", 0.6, 1.5, 12.13, "Lineup of all rockets to scale, each stage coloured by what it burns; dashed line marks the Statue of Liberty at 93 m");
  const y = 6.2, h = 0.6;
  const stat = (x, w, num, lab, col) => s.addText([
    { text: num + "  ", options: { fontSize: 26, bold: true, color: col || NAVY } },
    { text: lab, options: { fontSize: 14, color: GREY } }],
    { x, y, w, h, fontFace: F, margin: 0, valign: "middle", isTextBox: true });
  stat(0.6, 3.9, "124.4 m", "Starship, the tallest", ORANGE);
  stat(4.6, 3.6, "110.6 m", "Saturn V");
  stat(8.3, 4.4, "18 m", "Electron, the smallest");
  s.addText("Each stage is coloured by what it burns; the dashed line is the Statue of Liberty (93 m).",
    { x: 0.6, y: 6.78, w: 10.8, h: 0.25, fontFace: F, fontSize: 12, color: GREY, margin: 0, isTextBox: true });
}

// ---------- 4 Lesson 2
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  lesson(s, 2, "Thrust lifts the rocket, not the payload");
  shot(s, "compare_thrust.png", 0.6, 1.6, 6.74, "Compare view of N1, Saturn V, SLS and Starship");
  big(s, "4.8%", "of Saturn V's liftoff mass reaches low orbit, the highest share of the four", 7.6, 1.55, 2.2, 2.9, 50);
  panel(s, 7.6, 2.95, 5.13, 2.3, "Panel: chart");
  s.addChart(pres.charts.BAR, [{ name: "Share of liftoff mass reaching low orbit (%)",
    labels: ["Saturn V", "N1 (design)", "SLS", "Starship (reusable)"], values: [4.8, 3.5, 3.6, 2.0] }],
    { x: 7.7, y: 3.0, w: 4.93, h: 2.2, barDir: "bar", chartColors: [ORANGE, GREY, GREY, GREY], catAxisOrientation: "maxMin",
      dataLabelPosition: "outEnd", dataLabelFormatCode: '0.0"%"', valAxisMaxVal: 6,
      ...chartBase("Share of liftoff mass reaching low orbit"), titleFontSize: 13 });
  points(s, [
    "N1 had 45.4 MN of thrust, more than Saturn V's 34.5 MN, yet all four launches failed (1969-1972).",
    "Starship's 2.0% is for a fully reusable rocket.",
  ], 7.6, 5.45, 5.13, 1.4, 14);
}

// ---------- 5 Lesson 3
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  lesson(s, 3, "Thrust-to-weight: why rockets leave the pad slowly");
  shot(s, "compare_twr.png", 0.6, 1.6, 6.4, "Compare view of Atlas V 401, Atlas V 551, Falcon 9 and LVM3");
  big(s, "1.17×", "Atlas V 401 has the least spare thrust of the four, so it climbs slowest", 7.4, 1.55, 2.5, 2.7, 50);
  panel(s, 7.4, 2.95, 5.33, 2.3, "Panel: chart");
  s.addChart(pres.charts.BAR, [{ name: "Thrust divided by weight at liftoff",
    labels: ["Atlas V 401", "Falcon 9", "LVM3", "Atlas V 551"], values: [1.17, 1.41, 1.64, 2.09] }],
    { x: 7.5, y: 3.0, w: 5.13, h: 2.2, barDir: "col", chartColors: [ORANGE, GREY, GREY, GREY],
      dataLabelPosition: "outEnd", dataLabelFormatCode: '0.00"×"', valAxisMaxVal: 2.5,
      ...chartBase("Thrust divided by weight at liftoff"), titleFontSize: 13 });
  points(s, [
    "Below 1, a rocket cannot leave the pad.",
    "Just above 1, it climbs slowly and spends thrust holding itself up against gravity.",
  ], 7.4, 5.45, 5.33, 1.4, 14);
}

// ---------- 6 Lesson 4
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  lesson(s, 4, "Higher orbits cost payload");
  const pw = 5.95;
  shot(s, "orbits_gto.png", 0.6, 1.5, pw, "Orbits view showing the geostationary transfer orbit and the heaviest payloads to it", 3.5);
  shot(s, "cliff_left.png", 0.6 + pw + 0.23, 1.5, pw, "Payload cliff chart: Falcon Heavy falls from 63.8 t to low orbit to 26.7 t at transfer orbit and 16.8 t toward Mars", 3.5);
  big(s, "46%", "of low-orbit payload kept at transfer orbit by hydrogen top stages (kerosene: about 39%)", 0.6, 5.2, 1.9, 2.3, 42);
  points(s, [
    "About 9.4 km/s from the ground to low orbit; then +2.4 km/s to transfer orbit, +3.1 to the Moon, +3.6 to Mars.",
  ], 5.6, 5.2, 3.5, 1.65, 14);
  points(s, [
    "Falcon Heavy, expendable: 63.8 t to low orbit, 26.7 t to transfer orbit, 16.8 t toward Mars.",
  ], 9.35, 5.2, 3.38, 1.65, 14);
}

// ---------- 7 Lesson 5
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  lesson(s, 5, "Why rockets have stages");
  shot(s, "lab_saturn.png", 0.6, 1.6, 6.4, "Physics lab with Saturn V: three stages and the rocket equation worked stage by stage");
  s.addText("delta-v = Isp × 9.81 × ln(full mass ÷ empty mass)", { x: 7.4, y: 1.6, w: 5.33, h: 0.75,
    fontFace: F, fontSize: 17, bold: true, color: NAVY, margin: 0, valign: "top", isTextBox: true, objectName: "Rocket equation" });
  big(s, "9.82", "km/s ideal for Saturn V's three stages: 3.64 + 3.84 + 2.34", 7.4, 2.5, 1.95, 3.1, 50);
  points(s, [
    "Speed grows only with the logarithm of the mass ratio, so dropping empty tanks resets it.",
    "Remove the third stage and what Saturn V can send toward the Moon falls by nearly half (model: about 49 t to about 27 t), too little for Apollo's 44 t of spacecraft.",
  ], 7.4, 4.05, 5.33, 2.8, 15);
}

// ---------- 8 Lesson 6
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  lesson(s, 6, "Boosters, and diminishing returns");
  panel(s, 0.6, 1.6, 7.7, 5.2, "Panel: chart");
  s.addChart(pres.charts.BAR, [{ name: "Payload to low orbit (t)", labels: ["0", "1", "2", "3", "4", "5"],
    values: [8.12, 10.99, 13.49, 15.58, 17.44, 18.81] }],
    { x: 0.75, y: 1.7, w: 7.4, h: 5.0, barDir: "col", chartColors: [SOLID], dataLabelPosition: "outEnd",
      dataLabelFormatCode: "0.00", valAxisMaxVal: 22, showCatAxisTitle: true, catAxisTitle: "Solid boosters on Atlas V (5 m fairing)",
      catAxisTitleFontFace: F, catAxisTitleFontSize: 13, catAxisTitleColor: GREY,
      ...chartBase("Payload to low orbit (t), by number of solid boosters"), dataLabelFontSize: 15, catAxisLabelFontSize: 14 });
  s.addText("+1.37 t", { x: 8.7, y: 1.6, w: 4.03, h: 0.8, fontFace: F, fontSize: 44, bold: true, color: ORANGE, margin: 0, valign: "middle", isTextBox: true, objectName: "Key number" });
  s.addText("from the fifth booster, against +2.86 t from the first", { x: 8.7, y: 2.45, w: 4.03, h: 0.6, fontFace: F, fontSize: 14, color: GREY, margin: 0, valign: "top", isTextBox: true });
  points(s, [
    "Each booster adds less: +2.86, +2.50, +2.08, +1.87, +1.37 t.",
    "Every booster adds thrust when the rocket is heaviest and slowest, but is also 49 t more to lift.",
  ], 8.7, 3.4, 4.03, 3.4, 15);
}

// ---------- 9 Lesson 7
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  lesson(s, 7, "An extra stage opens new orbits");
  shot(s, "config_cz5.png", 0.6, 1.6, 7.5, "Configure view of Long March 5B, Long March 5 and the YZ-2 third stage with payload by destination");
  big(s, "14 t", "to transfer orbit once Long March 5 gains a hydrogen upper stage", 8.5, 1.55, 1.9, 2.3, 44);
  points(s, [
    ["Long March 5B ", "has no upper stage: 25 t to low orbit and nowhere higher."],
    ["Long March 5 ", "with its hydrogen upper stage: 14 t to transfer orbit, 9.4 t toward the Moon, 6 t toward Mars."],
    ["Add the YZ-2 third stage: ", "4.5 t straight to geostationary orbit."],
  ], 8.5, 3.05, 4.23, 3.8, 15);
}

// ---------- 10 Lesson 8
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  lesson(s, 8, "Reuse costs payload");
  const p = shot(s, "config_f9.png", 0.6, 1.6, 7.5, "Configure view of Falcon 9 with payload by destination for pad return, ship landing and expendable");
  big(s, "13.0 t", "to low orbit when the Falcon 9 booster flies back to the pad", 8.5, 1.55, 2.5, 1.7, 36);
  points(s, [
    "Falcon 9 to low orbit: 13.0 t with a flight back to the pad, about 18.5 t with a landing on a ship, 22.8 t thrown away.",
    "Reuse pays because the booster is the expensive part.",
  ], 8.5, 3.05, 4.23, 3.8, 15);
  s.addText([
    { text: "Falcon Heavy to transfer orbit: ", options: { bold: true } },
    { text: "about 8 t with all three cores recovered, 26.7 t expendable." }],
    { x: 0.6, y: p.y + p.h + 0.3, w: 7.5, h: 0.9, fontFace: F, fontSize: 16, color: NAVY, margin: 0, valign: "top", isTextBox: true });
}

// ---------- 11 Lesson 9
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  lesson(s, 9, "Five ways to burn");
  const items = [
    [KERO, "Kerosene", "dense and punchy, compact tanks, a little sooty for reuse"],
    [HYDRO, "Hydrogen", "the most efficient (highest exhaust speed) but bulky and stored at -253 °C"],
    [METH, "Methane", "between the two, burns clean, the choice for new reusable rockets"],
    [SOLID, "Solid", "simple and powerful, less efficient, cannot be shut down once lit"],
    [STOR, "Storable (hypergolic)", "ignites on contact, keeps for long periods, toxic"],
  ];
  let y = 1.65;
  items.forEach(([c, n, d]) => {
    s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: y + 0.07, w: 0.2, h: 0.2, fill: { color: c }, line: { color: c, width: 0 },
      objectName: "Propellant key " + n });
    s.addText([{ text: n, options: { bold: true, fontSize: 17, breakLine: true } },
      { text: d, options: { fontSize: 15, color: GREY } }],
      { x: 1.0, y, w: 5.6, h: 0.98, fontFace: F, color: NAVY, margin: 0, valign: "top", isTextBox: true });
    y += 1.03;
  });
  big(s, "450 s", "hydrogen: the highest specific impulse of the five", 7.2, 1.55, 2.5, 2.8, 40);
  panel(s, 7.2, 2.85, 5.53, 3.95, "Panel: chart");
  s.addChart(pres.charts.BAR, [{ name: "Specific impulse (s)", labels: ["Kerosene", "Hydrogen", "Methane", "Solid", "Storable"],
    values: [348, 450, 375, 290, 325] }],
    { x: 7.3, y: 2.95, w: 5.33, h: 3.75, barDir: "col", chartColors: [KERO, HYDRO, METH, SOLID, STOR],
      dataLabelPosition: "outEnd", dataLabelFormatCode: "0", valAxisMaxVal: 520,
      ...chartBase("Typical upper-stage specific impulse (seconds)"), titleFontSize: 14 });
}

// ---------- 12 Try it yourself
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  s.addText("Try it yourself in the Physics lab", { placeholder: "title" });
  shot(s, "lab_controls.png", 0.6, 1.5, 4.3, "Physics lab controls for stages, strap-on boosters and first-stage landing");
  s.addText("Three experiments", { x: 5.3, y: 1.5, w: 7.43, h: 0.35, fontFace: F, fontSize: 18, bold: true, color: NAVY, margin: 0, isTextBox: true });
  points(s, [
    ["Boosters: ", "add four GEM 63 boosters to Falcon 9 and watch each add less."],
    ["Stages: ", "remove Saturn V's third stage and compare the Moon payload."],
    ["Landing: ", "land Falcon 9's booster on a ship, then fly it back to the pad."],
  ], 5.3, 1.95, 7.43, 1.9, 15);
  s.addText("Five takeaways", { x: 5.3, y: 3.95, w: 7.43, h: 0.35, fontFace: F, fontSize: 18, bold: true, color: NAVY, margin: 0, isTextBox: true });
  points(s, [
    "Height says little about lift; thrust and mass ratio matter.",
    "Only a few percent of liftoff mass reaches orbit.",
    "Higher orbits, boosters and reuse all trade against payload.",
    "Stages and boosters help, with diminishing returns.",
    "Propellant sets efficiency: hydrogen most, methane for new reusable rockets.",
  ], 5.3, 4.4, 7.43, 2.2, 14);
  s.addText([{ text: "Rocket Atlas: ", options: { bold: true, color: NAVY } },
    { text: LINK, options: { hyperlink: { url: LINK }, color: "2F6FB0" } }],
    { x: 0.6, y: 6.75, w: 8.5, h: 0.3, fontFace: F, fontSize: 13, margin: 0, isTextBox: true, objectName: "Tool link" });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  if (applyTheme) await applyTheme(OUT, THEME);
  console.log("ok");
})();
