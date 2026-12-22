import { circle, pair, sym, type Seg } from "./shapes";

export type Slot = "top" | "bottom" | "dress" | "outer" | "shoes" | "hat" | "eyes" | "neck" | "bag";

export type Trim = { d: string; tone: "light" | "dark" | "metal"; mirror?: boolean };

export type Garment = {
  id: string;
  name: string;
  slot: Slot;
  /** Default colour. */
  color: string;
  /** Filled outline. Takes the colour and fabric. */
  shape?: string;
  /** Coloured strokes: bag handles, chains, frames. */
  straps?: { d: string; width: number; beads?: boolean }[];
  /** Seams and folds. `mlines` are mirrored to the other side. */
  lines?: string[];
  mlines?: string[];
  trims?: Trim[];
  buttons?: [number, number][];
  /** Paper fold tabs [x, y, angle], mirrored. Only shown while the piece is on the sheet. */
  tabs?: [number, number, number][];
  /** Close-fitting trousers: tall boots go over them. */
  slim?: boolean;
  tall?: boolean;
};

const SHOULDER_TABS: Garment["tabs"] = [[160, 183, -14]];
const WAIST_TABS: Garment["tabs"] = [[178, 311, 0]];

// Reusable half-outlines -----------------------------------------------------
const shortSleeve: Seg[] = [[136, 188, 132, 204], [126, 228, 118, 248, 114, 268], [147, 276], [156, 256, 160, 240]];
const longSleeve: Seg[] = [
  [136, 187, 131, 204], [124, 245, 112, 275, 106, 305], [98, 340, 92, 365, 88, 392],
  [115, 398], [122, 362, 134, 335, 140, 308], [148, 285, 158, 262, 161, 240],
];
const coatSleeve: Seg[] = [
  [130, 184, 124, 204], [116, 245, 105, 275, 98, 305], [90, 340, 84, 368, 80, 400],
  [118, 407], [125, 365, 138, 335, 144, 310], [151, 288, 159, 265, 161, 246],
];
const waist: Seg = [163, 265, 167, 285, 166, 308];
const hem = (x: number, y: number): Seg[] => [waist, [163, 325, x + 2, y - 18, x, y], [176, y + 5, 200, y + 6]];

const crewNeck: Seg[] = [[184, 190, 181, 173], [162, 182, 148, 184]];
const rollNeck: Seg[] = [[182, 151], [181, 173], [162, 182, 148, 184]];
const collar = "M181 168L200 190L186 204L172 176Z";
const lapel = "M181 167L163 184L157 226L170 224L184 292Z";

export const WARDROBE: Garment[] = [
  // Tops
  { id: "tee", name: "Crew tee", slot: "top", color: "#f4f4ee", tabs: SHOULDER_TABS,
    shape: sym([200, 191], ...crewNeck, ...shortSleeve, ...hem(154, 356)),
    lines: ["M177 175Q183 197 200 197Q217 197 223 175"], mlines: ["M117 260L149 268"] },
  { id: "shirt", name: "Button-up shirt", slot: "top", color: "#a9c8e8", tabs: SHOULDER_TABS,
    shape: sym([200, 188], ...crewNeck, ...longSleeve, waist, [162, 330, 152, 350, 154, 368], [170, 384, 200, 380]),
    lines: ["M200 190V380"], mlines: ["M91 376L118 382", "M166 214H188V236H166Z"],
    trims: [{ d: collar, tone: "light", mirror: true }],
    buttons: [[204, 216], [204, 246], [204, 276], [204, 306], [204, 336]] },
  { id: "rollneck", name: "Roll neck", slot: "top", color: "#2f3b52", tabs: SHOULDER_TABS,
    shape: sym([200, 149], ...rollNeck, ...longSleeve, ...hem(154, 352)),
    lines: ["M182 162Q200 167 218 162", "M155 342Q200 351 245 342"], mlines: ["M91 380L117 386"] },
  { id: "tank", name: "Ribbed tank", slot: "top", color: "#e8a13a", tabs: [[171, 179, 0]],
    shape: sym([200, 212], [180, 211, 178, 178], [164, 180], [166, 206, 163, 222, 160, 238], ...hem(155, 350)),
    lines: ["M200 212V356"], mlines: ["M186 206V355", "M173 215V353"] },
  { id: "crop", name: "Square crop top", slot: "top", color: "#e4572e", tabs: [[168, 180, 0]],
    shape: sym([200, 214], [178, 214], [175, 178], [162, 180], [164, 206, 162, 222, 160, 238], [162, 262, 165, 280, 166, 298], [182, 302, 200, 302]),
    mlines: ["M176 214Q180 252 178 300"] },
  { id: "puff", name: "Puff-sleeve blouse", slot: "top", color: "#f3b6c4", tabs: SHOULDER_TABS,
    shape: sym([200, 206], [180, 204, 177, 175], [160, 182, 150, 183], [131, 185, 116, 216, 113, 250], [128, 272, 148, 262], [156, 254, 160, 240], ...hem(152, 344)),
    lines: ["M166 300Q200 306 234 300"], mlines: ["M116 246Q132 258 146 254", "M146 184Q132 204 126 246", "M152 186Q146 210 140 252", "M178 304L174 346"],
    buttons: [[200, 222], [200, 244], [200, 266], [200, 288]] },
  { id: "hoodie", name: "Hoodie", slot: "top", color: "#7fa88b", tabs: SHOULDER_TABS,
    shape: sym([200, 200], [184, 192, 180, 158], [166, 164, 160, 181], [152, 182, 146, 182], [132, 185, 127, 204], [120, 245, 108, 275, 102, 305], [94, 340, 90, 365, 86, 392], [117, 399], [124, 362, 136, 335, 142, 308], [150, 285, 158, 262, 161, 242], [160, 275, 154, 320, 152, 366], [176, 371, 200, 372]),
    lines: ["M153 352Q200 361 247 352", "M170 340L178 300H222L230 340Z"], mlines: ["M89 378L118 385", "M162 180Q178 204 200 206", "M190 204V234"] },
  { id: "vest", name: "Sweater vest", slot: "top", color: "#8c3b4a", tabs: [[164, 181, -10]],
    shape: sym([200, 232], [176, 174], [152, 183], [158, 208, 156, 224, 157, 240], waist, [163, 325, 156, 336, 155, 352], [176, 357, 200, 358]),
    lines: ["M170 177L200 243L230 177", "M156 341Q200 350 244 341"], mlines: ["M158 183Q165 210 163 242"] },

  // Bottoms
  { id: "jeans", name: "Straight jeans", slot: "bottom", color: "#4a6f9c", tabs: WAIST_TABS,
    shape: sym([200, 310], [184, 310, 167, 307], [163, 335, 147, 355, 146, 390], [143, 480, 146, 600, 147, 706], [186, 708], [189, 600, 193, 500, 200, 422]),
    lines: ["M165 322Q200 327 235 322", "M200 325V420"], mlines: ["M160 332Q166 350 184 324", "M147 694L186 696"], buttons: [[200, 317]] },
  { id: "wide", name: "Wide-leg trousers", slot: "bottom", color: "#b79a78", tabs: WAIST_TABS,
    shape: sym([200, 306], [184, 306, 167, 304], [163, 335, 146, 355, 144, 390], [138, 500, 130, 620, 124, 718], [190, 722], [192, 610, 194, 510, 200, 424]),
    lines: ["M165 320Q200 325 235 320", "M200 323V424"], mlines: ["M176 324Q164 500 158 718"], buttons: [[200, 313]] },
  { id: "skinny", name: "Slim trousers", slot: "bottom", color: "#22262e", tabs: WAIST_TABS, slim: true,
    shape: sym([200, 310], [184, 310, 167, 307], [163, 335, 147, 355, 146, 390], [144, 440, 147, 500, 150, 545], [147, 600, 155, 655, 160, 694], [183, 695], [189, 650, 192, 600, 190, 545], [193, 500, 197, 460, 200, 420]),
    lines: ["M165 321Q200 326 235 321", "M200 324V420"], mlines: ["M174 330Q168 500 171 694"] },
  { id: "shorts", name: "Tailored shorts", slot: "bottom", color: "#d9c7a0", tabs: WAIST_TABS,
    shape: sym([200, 306], [184, 306, 167, 304], [163, 335, 146, 355, 143, 390], [140, 430, 138, 482], [194, 486], [197, 450, 200, 420]),
    lines: ["M165 320Q200 325 235 320", "M200 323V420"], mlines: ["M139 470L195 474", "M178 324Q172 400 168 472"], buttons: [[200, 313]] },
  { id: "mini", name: "A-line mini", slot: "bottom", color: "#c8413b", tabs: WAIST_TABS,
    shape: sym([200, 306], [184, 306, 167, 304], [160, 345, 140, 400, 130, 462], [164, 474, 200, 474]),
    lines: ["M165 320Q200 325 235 320", "M131 452Q200 474 269 452"], buttons: [[200, 340], [200, 372], [200, 404], [200, 436]] },
  { id: "pleated", name: "Pleated midi", slot: "bottom", color: "#55785a", tabs: WAIST_TABS,
    shape: sym([200, 304], [184, 304, 167, 302], [160, 350, 128, 460, 112, 592], [122, 602], [134, 596], [146, 607], [158, 600], [172, 610], [186, 602], [200, 611]),
    lines: ["M165 318Q200 323 235 318", "M200 321V610"], mlines: ["M168 320L122 601", "M174 321L146 606", "M182 322L172 609", "M171 320L134 596", "M178 321L158 600", "M191 322L186 602"] },
  { id: "satin", name: "Bias slip skirt", slot: "bottom", color: "#c9b3d6", tabs: WAIST_TABS,
    shape: sym([200, 308], [184, 308, 167, 306], [158, 345, 144, 370, 143, 410], [141, 500, 134, 590, 128, 664], [164, 676, 200, 676]),
    lines: ["M210 330Q236 480 206 660"], mlines: ["M160 350Q178 480 158 640"] },
  { id: "cargo", name: "Cargo trousers", slot: "bottom", color: "#7b7d56", tabs: WAIST_TABS,
    shape: sym([200, 308], [184, 308, 167, 306], [163, 335, 145, 355, 143, 390], [137, 480, 136, 600, 142, 700], [152, 710, 188, 706], [192, 600, 193, 510, 200, 424]),
    lines: ["M165 321Q200 326 235 321", "M200 324V422"], mlines: ["M143 480L172 482L172 534L139 532Z", "M142 494L172 496", "M142 690L188 694", "M160 332Q166 350 184 324"], buttons: [[200, 315]] },

  // Dresses and all-in-ones
  { id: "slip", name: "Slip dress", slot: "dress", color: "#1f5f58", tabs: [[170, 179, 0]],
    shape: sym([200, 218], [186, 216, 174, 204], [172, 177], [166, 178], [167, 205, 163, 220, 160, 238], waist, [158, 345, 143, 370, 142, 420], [139, 480, 136, 540, 132, 592], [166, 602, 200, 602]),
    lines: ["M212 330Q234 440 212 594"], mlines: ["M160 236Q180 246 198 220", "M164 340Q176 460 158 580"] },
  { id: "sundress", name: "Sundress", slot: "dress", color: "#f0c53c", tabs: [[166, 180, 0]],
    shape: sym([200, 212], [178, 212], [174, 177], [159, 180], [164, 206, 162, 222, 160, 238], [163, 265, 167, 280, 167, 300], [140, 370, 116, 440, 106, 500], [128, 516, 146, 508], [172, 524, 200, 512]),
    lines: ["M167 300Q200 306 233 300"], mlines: ["M176 212Q184 256 180 302", "M176 306Q156 400 146 506", "M190 308Q184 410 178 514"] },
  { id: "shirtdress", name: "Shirt dress", slot: "dress", color: "#d98b5f", tabs: SHOULDER_TABS,
    shape: sym([200, 188], ...crewNeck, ...shortSleeve, waist, [152, 370, 138, 440, 134, 518], [166, 530, 200, 530]),
    lines: ["M200 190V530"], mlines: ["M117 260L149 268", "M152 372L172 362"],
    trims: [{ d: collar, tone: "light", mirror: true }, { d: "M166 300L234 300L235 314L165 314Z", tone: "dark" }, { d: "M192 298L208 298L208 316L192 316Z", tone: "metal" }],
    buttons: [[200, 216], [200, 246], [200, 276], [200, 344], [200, 384], [200, 424], [200, 464]] },
  { id: "shift", name: "Knit mini dress", slot: "dress", color: "#b5525f", tabs: SHOULDER_TABS,
    shape: sym([200, 149], ...rollNeck, ...longSleeve, [162, 275, 160, 310, 154, 345], [145, 375, 142, 420, 141, 466], [170, 474, 200, 474]),
    lines: ["M182 162Q200 167 218 162", "M142 454Q200 466 258 454"], mlines: ["M91 380L117 386"] },
  { id: "gown", name: "Ball gown", slot: "dress", color: "#5a4a8a", tabs: [[172, 214, 0]],
    shape: sym([200, 224], [180, 204, 162, 216], [161, 238], [163, 265, 167, 285, 167, 304], [130, 370, 92, 540, 70, 716], [130, 746, 200, 746]),
    lines: ["M167 304Q200 314 233 304", "M200 226V308"], mlines: ["M178 218Q184 260 182 306", "M176 310Q138 480 112 730", "M189 311Q172 500 160 742"] },
  { id: "jumpsuit", name: "Wide jumpsuit", slot: "dress", color: "#2d4a6e", tabs: [[166, 180, 0]],
    shape: sym([200, 246], [174, 176], [158, 181], [164, 206, 162, 222, 160, 238], waist, [160, 335, 145, 355, 143, 390], [137, 500, 132, 620, 127, 716], [190, 720], [192, 610, 194, 510, 200, 426]),
    lines: ["M200 318V424"], mlines: ["M176 318Q164 500 160 716", "M150 352L170 340"],
    trims: [{ d: "M166 302L234 302L235 316L165 316Z", tone: "dark" }] },

  // Outerwear: open at the front so the layers underneath show
  { id: "blazer", name: "Blazer", slot: "outer", color: "#30343f", tabs: SHOULDER_TABS,
    shape: pair([181, 167], [164, 178, 144, 180], ...coatSleeve, [163, 268, 163, 290, 160, 315], [152, 345, 143, 370, 140, 404], [160, 412, 172, 410], [184, 406, 184, 388], [184, 292]),
    mlines: ["M150 350L174 354", "M84 384L119 390"], trims: [{ d: lapel, tone: "light", mirror: true }], buttons: [[178, 306], [178, 330]] },
  { id: "trench", name: "Trench coat", slot: "outer", color: "#c6a779", tabs: SHOULDER_TABS,
    shape: pair([181, 165], [162, 176, 142, 178], ...coatSleeve, [162, 268, 162, 290, 160, 312], [146, 380, 132, 480, 124, 590], [150, 600, 176, 598], [180, 450, 182, 292]),
    mlines: ["M84 384L119 390", "M148 372L166 398", "M160 206L156 240L178 246", "M152 318Q144 450 144 594"],
    trims: [{ d: lapel, tone: "light", mirror: true }, { d: "M161 304L183 306L183 320L159 318Z", tone: "dark", mirror: true }], buttons: [[174, 266], [226, 266], [174, 344], [226, 344], [174, 384], [226, 384]] },
  { id: "denim", name: "Denim jacket", slot: "outer", color: "#6b93bf", tabs: SHOULDER_TABS,
    shape: pair([181, 167], [164, 178, 144, 180], ...coatSleeve, [162, 275, 158, 310, 154, 346], [168, 351, 183, 351], [182, 200]),
    mlines: ["M155 332L183 336", "M84 384L119 390", "M142 218L182 220", "M150 222H174V246L162 252L150 246Z", "M162 254L166 332"],
    trims: [{ d: "M181 166L168 176L172 202L186 192Z", tone: "light", mirror: true }], buttons: [[179, 234], [179, 264], [179, 294], [179, 322]] },
  { id: "puffer", name: "Puffer", slot: "outer", color: "#e2643b", tabs: SHOULDER_TABS,
    shape: pair([183, 152], [170, 156, 169, 172], [154, 178, 144, 178], [124, 180, 118, 206], [104, 232, 107, 250], [92, 278, 97, 298], [82, 326, 87, 346], [74, 376, 80, 400], [98, 412, 120, 405], [132, 376, 128, 354], [142, 330, 138, 312], [154, 286, 160, 248], [150, 272, 155, 290], [146, 312, 151, 330], [142, 352, 148, 374], [166, 380, 184, 378]),
    mlines: ["M118 206Q140 214 160 208L183 208", "M160 248L184 248", "M155 290L184 290", "M151 330L184 330", "M107 250Q128 262 150 262", "M97 298Q118 310 138 312", "M87 346Q108 356 128 354", "M169 172L183 174"] },
  { id: "cardigan", name: "Long cardigan", slot: "outer", color: "#a7b7a0", tabs: SHOULDER_TABS,
    shape: pair([179, 168], [164, 178, 144, 180], ...coatSleeve, [162, 280, 158, 320, 150, 360], [143, 410, 140, 486], [160, 492, 182, 491], [184, 370, 184, 280], [184, 220, 179, 168]),
    mlines: ["M171 173Q175 220 174 290L172 490", "M141 474L172 478", "M145 396H168V440H142", "M84 384L119 390"] },

  // Shoes
  { id: "sneakers", name: "Sneakers", slot: "shoes", color: "#f7f7f4",
    shape: pair([160, 700], [156, 716, 149, 726, 149, 748], [187, 748], [187, 724, 182, 712, 182, 700]),
    mlines: ["M162 714L179 714", "M161 721L180 721", "M160 728L181 728"], trims: [{ d: "M149 740L187 740L187 749L149 749Z", tone: "light", mirror: true }] },
  { id: "chelsea", name: "Chelsea boots", slot: "shoes", color: "#4b3325",
    shape: pair([157, 662], [160, 690, 150, 722, 150, 748], [187, 748], [187, 722, 182, 690, 185, 662]),
    mlines: ["M164 664L167 700L176 700L179 664"], trims: [{ d: "M150 742L187 742L187 749L150 749Z", tone: "dark", mirror: true }] },
  { id: "tallboots", name: "Knee boots", slot: "shoes", color: "#26201f", tall: true,
    shape: pair([146, 556], [147, 610, 156, 660, 158, 700], [150, 726, 150, 748], [187, 748], [187, 726, 183, 700], [190, 650, 193, 600, 193, 554]),
    mlines: ["M147 568L193 566", "M159 700Q170 708 183 700"], trims: [{ d: "M150 742L187 742L187 749L150 749Z", tone: "dark", mirror: true }] },
  { id: "maryjanes", name: "Mary Janes", slot: "shoes", color: "#a32a36",
    shape: pair([155, 722], [148, 734, 151, 749], [186, 749], [189, 734, 183, 722], [180, 738, 169, 738], [158, 738, 155, 722]),
    straps: [{ d: "M156 720L182 718", width: 5 }, { d: "M244 720L218 718", width: 5 }] },
  { id: "loafers", name: "Loafers", slot: "shoes", color: "#6d4128",
    shape: pair([157, 714], [148, 730, 150, 749], [187, 749], [188, 730, 182, 714], [170, 722, 157, 714]),
    mlines: ["M154 738Q169 722 184 738"], trims: [{ d: "M157 724L182 724L183 731L156 731Z", tone: "metal", mirror: true }] },
  { id: "sandals", name: "Strappy sandals", slot: "shoes", color: "#cf9f3e",
    shape: pair([152, 743], [169, 741, 186, 743], [186, 750], [152, 750]),
    straps: [{ d: "M162 702L181 702", width: 4 }, { d: "M238 702L219 702", width: 4 }, { d: "M155 730L183 736", width: 4 }, { d: "M245 730L217 736", width: 4 }, { d: "M183 726L155 738", width: 4 }, { d: "M217 726L245 738", width: 4 }] },

  // Hats
  { id: "beret", name: "Beret", slot: "hat", color: "#b3303a",
    shape: "M162 84C140 78 138 52 166 42C196 30 246 36 256 58C262 74 246 84 236 84C214 87 184 87 162 84Z",
    lines: ["M166 77Q200 81 236 77", "M206 38Q208 32 212 29"] },
  { id: "bucket", name: "Bucket hat", slot: "hat", color: "#6f9a8d",
    shape: sym([200, 38], [176, 37, 170, 44], [164, 74], [148, 84, 142, 100], [170, 91, 200, 91]),
    lines: ["M164 74Q200 68 236 74"], mlines: ["M155 84Q176 80 200 80"] },
  { id: "cap", name: "Baseball cap", slot: "hat", color: "#2c5aa0",
    shape: sym([200, 38], [168, 38, 160, 58, 160, 84], [156, 94, 166, 100], [180, 92, 200, 92]),
    lines: ["M160 83Q200 70 240 83", "M200 40V75"], mlines: ["M182 42Q174 58 174 78"] },
  { id: "sunhat", name: "Wide-brim hat", slot: "hat", color: "#dcc08a",
    shape: sym([200, 34], [172, 34, 167, 48, 164, 72], [126, 74, 108, 86], [130, 98, 200, 95]),
    trims: [{ d: "M166 62Q200 56 234 62L236 74Q200 68 164 74Z", tone: "dark" }] },

  // Eyewear
  { id: "round", name: "Round glasses", slot: "eyes", color: "#33291f",
    straps: [{ d: circle(185, 111, 11), width: 2.6 }, { d: circle(215, 111, 11), width: 2.6 }, { d: "M196 110Q200 107 204 110", width: 2.6 }, { d: "M174 109L167 107", width: 2.6 }, { d: "M226 109L233 107", width: 2.6 }] },
  { id: "shades", name: "Square shades", slot: "eyes", color: "#1b1d22",
    shape: pair([172, 102], [197, 103], [197, 116, 192, 121], [180, 123, 174, 118], [171, 111, 172, 102]),
    straps: [{ d: "M196 106L204 106", width: 3 }, { d: "M173 105L166 106", width: 3 }, { d: "M227 105L234 106", width: 3 }] },
  { id: "cateye", name: "Cat-eye shades", slot: "eyes", color: "#c23a4b",
    shape: pair([168, 98], [182, 103, 197, 105], [198, 120, 185, 121], [173, 121, 168, 98]),
    straps: [{ d: "M196 108L204 108", width: 3 }] },

  // Neck
  { id: "scarf", name: "Knit scarf", slot: "neck", color: "#d1495b",
    shape: "M176 154C168 164 166 178 174 188C184 196 196 197 204 196L200 286L226 288L224 192C234 184 236 166 224 154C210 164 190 164 176 154Z",
    lines: ["M172 172Q200 188 230 170", "M206 196Q214 194 224 190", "M201 276L226 278", "M206 278V287", "M213 278V287", "M220 278V288"] },
  { id: "pearls", name: "Pearls", slot: "neck", color: "#f5efe2",
    straps: [{ d: "M181 172Q184 206 200 208Q216 206 219 172", width: 7, beads: true }] },
  { id: "pendant", name: "Pendant", slot: "neck", color: "#d9a92f",
    shape: circle(200, 230, 7), straps: [{ d: "M183 172Q188 206 200 223Q212 206 217 172", width: 2 }] },
  { id: "kerchief", name: "Neckerchief", slot: "neck", color: "#2f6f9f",
    shape: "M178 160C190 168 210 168 222 160L226 174C218 182 212 184 208 184L220 210L204 200L196 212L192 185C186 184 178 180 174 174Z",
    lines: ["M176 172Q192 182 200 182Q210 182 224 172"] },

  // Bags
  { id: "tote", name: "Canvas tote", slot: "bag", color: "#eadfc6",
    shape: "M270 462L342 462L348 548L264 548Z", straps: [{ d: "M286 464C286 424 298 418 306 418C314 418 326 424 326 464", width: 5 }],
    lines: ["M269 474L343 474"] },
  { id: "crossbody", name: "Crossbody", slot: "bag", color: "#94523a",
    shape: "M232 372C232 368 234 366 238 366L284 366C288 366 290 368 290 372L290 402C290 410 284 414 278 414L244 414C238 414 232 410 232 402Z",
    straps: [{ d: "M152 184Q206 270 240 368", width: 4 }], lines: ["M232 374Q261 406 290 374"], buttons: [[261, 392]] },
  { id: "handbag", name: "Top-handle bag", slot: "bag", color: "#2e6b57",
    shape: "M276 446L336 446L346 500L266 500Z", straps: [{ d: "M288 448C288 414 324 414 324 448", width: 5 }],
    lines: ["M274 462L338 462"], trims: [{ d: "M300 456L312 456L312 470L300 470Z", tone: "metal" }] },
];

export const byId = new Map(WARDROBE.map((g) => [g.id, g]));

export const SLOTS: { id: Slot; label: string }[] = [
  { id: "top", label: "Tops" }, { id: "bottom", label: "Bottoms" }, { id: "dress", label: "Dresses" },
  { id: "outer", label: "Coats" }, { id: "shoes", label: "Shoes" }, { id: "hat", label: "Hats" },
  { id: "eyes", label: "Eyewear" }, { id: "neck", label: "Neck" }, { id: "bag", label: "Bags" },
];

export const FABRICS = ["solid", "stripe", "gingham", "dot", "floral"] as const;
export type Fabric = (typeof FABRICS)[number];
export const FABRIC_LABEL: Record<Fabric, string> = { solid: "Solid", stripe: "Stripe", gingham: "Gingham", dot: "Polka dot", floral: "Floral" };
/** Slots big enough for a print to read. */
export const PRINTABLE: Slot[] = ["top", "bottom", "dress", "outer", "hat", "neck", "bag"];

export const COLORS: [string, string][] = [
  ["#f7f7f2", "White"], ["#22262e", "Black"], ["#8a9099", "Grey"], ["#2f3b52", "Navy"], ["#4a6f9c", "Denim"],
  ["#a9c8e8", "Sky"], ["#2e6b57", "Forest"], ["#9ab08a", "Sage"], ["#f0c53c", "Yellow"], ["#e2643b", "Orange"],
  ["#c8313b", "Red"], ["#f3b6c4", "Pink"], ["#8c3b4a", "Wine"], ["#8a72b8", "Violet"], ["#c6a779", "Camel"], ["#5e3d2a", "Brown"],
];

export const SKINS = ["#f7d9c4", "#edbf9d", "#d99f74", "#b97a50", "#8a5535", "#5c3826"];
export const HAIR_COLORS = ["#1f1a1a", "#4a2c1d", "#8a4f2a", "#c98a3c", "#ead09a", "#b5452c", "#a9adb5", "#d96c93"];
export const HAIRS = ["bob", "long", "bun", "afro", "crop", "braids"] as const;
export type Hair = (typeof HAIRS)[number];
export const HAIR_LABEL: Record<Hair, string> = { bob: "Bob", long: "Long", bun: "Top bun", afro: "Afro", crop: "Short crop", braids: "Two braids" };

export const BACKDROPS = {
  mat: { label: "Cutting mat", color: "#1b5e4f", ink: "#f3dc6b", kind: "grid" },
  blush: { label: "Pink paper", color: "#f2a9b4", ink: "#ffffff", kind: "dot" },
  sky: { label: "Blue stripe", color: "#9cc7e6", ink: "#ffffff", kind: "stripe" },
  lemon: { label: "Lemon check", color: "#f3d65c", ink: "#ffffff", kind: "check" },
  night: { label: "Night", color: "#252a4a", ink: "#f3dc6b", kind: "dot" },
  studio: { label: "Plain grey", color: "#d5dadc", ink: "#d5dadc", kind: "none" },
} as const;
export type Backdrop = keyof typeof BACKDROPS;
