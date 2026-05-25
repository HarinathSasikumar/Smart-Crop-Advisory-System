// ============================================================
// CRiT Engine — Crop Risk & Intervention Timeline
// RT-SCAS v2: Full 22-crop support + weather-dynamic risks
// ============================================================
import { useState, useEffect, useMemo } from 'react';
import { useApp } from '../store/appStore.jsx';
import cropsData from '../data/crops.js';
import './CritEngine.css';

// ── Per-crop event blueprints (all 22 crops) ─────────────────
const CROP_EVENTS = {
  rice: [
    { d: 0,   icon:'🌱', title:'Transplanting / Sowing',    desc:'Transplant 25–30 day old seedlings at 20×15 cm. Maintain 2 cm standing water.',         type:'growth' },
    { d: 15,  icon:'🌿', title:'Vegetative Phase Start',    desc:'Early tillering begins. Apply first nitrogen split (Basal dose: DAP + Urea).',          type:'action' },
    { d: 30,  icon:'🌾', title:'Active Tillering Stage',    desc:'Apply 2nd nitrogen split. Maintain 5 cm water depth. Scout for stem borer eggs.',        type:'action' },
    { d: 45,  icon:'🐛', title:'Stem Borer Risk Window',    desc:'High humidity accelerates stem borer outbreak. Apply chlorpyrifos if >10% whiteheads.',   type:'risk'   },
    { d: 55,  icon:'🌾', title:'Panicle Initiation',        desc:'Critical stage — protect from blast disease with tricyclazole spray.',                    type:'action' },
    { d: 65,  icon:'💧', title:'Heading & Flowering',       desc:'Maintain constant water. Do NOT let field dry during grain filling.',                      type:'action' },
    { d: 80,  icon:'🦠', title:'Sheath Blight Risk',        desc:'High humidity + dense crop favours sheath blight. Apply hexaconazole preventively.',      type:'risk'   },
    { d: 100, icon:'☀️', title:'Grain Ripening',            desc:'Drain field 15 days before harvest. Apply potassium if grains are chalky.',               type:'action' },
    { d: 110, icon:'🚜', title:'Pre-Harvest Preparation',   desc:'Arrange harvester. Keep storage ready. Moisture should be 18–20%.',                       type:'action' },
    { d: 120, icon:'🏆', title:'Harvest Window',            desc:'Optimum harvest when 80% grains are golden-yellow. Avoid over-ripening.',                 type:'growth' },
  ],
  wheat: [
    { d: 0,   icon:'🌱', title:'Sowing',                    desc:'Sow at 100–125 kg/ha at 4–5 cm depth. Ensure proper seed-soil contact.',                   type:'growth' },
    { d: 7,   icon:'🌿', title:'Germination Check',          desc:'Verify uniform germination. Gap fill if less than 70% emergence.',                         type:'action' },
    { d: 21,  icon:'💧', title:'CRI Irrigation (Critical)',  desc:'Crown Root Initiation stage — most critical irrigation of the season.',                    type:'action' },
    { d: 30,  icon:'🌿', title:'Tillering Stage',            desc:'Apply 2nd nitrogen split. Top-dress with urea at 65 kg/ha.',                              type:'action' },
    { d: 40,  icon:'🐛', title:'Aphid Threat Window',        desc:'Aphids intensify as temperatures cool. Use dimethoate spray if >5 aphids/shoot.',         type:'risk'   },
    { d: 60,  icon:'🦠', title:'Yellow Rust Risk',          desc:'Cool, humid conditions favour rust. Apply propiconazole immediately if yellow pustules.',   type:'risk'   },
    { d: 75,  icon:'💧', title:'Boot Stage Irrigation',      desc:'Apply irrigation at boot stage (flag leaf fully emerged). Crucial for grain weight.',     type:'action' },
    { d: 85,  icon:'🌡️', title:'Heat Stress Risk',           desc:'Grain filling sensitive to temperatures >35°C. Early morning irrigation helps.',          type:'risk'   },
    { d: 105, icon:'🚜', title:'Pre-Harvest',               desc:'Lodging risk in heavy crop. Avoid irrigation. Arrange thresher.',                          type:'action' },
    { d: 115, icon:'🏆', title:'Harvest Ready',             desc:'Harvest at 12–14% grain moisture. Avoid harvesting in dew/rain.',                          type:'growth' },
  ],
  maize: [
    { d: 0,   icon:'🌱', title:'Sowing',                    desc:'Sow at 60×25 cm. Apply Atrazine for weed control pre-emergence.',                         type:'growth' },
    { d: 10,  icon:'🌿', title:'Emergence',                  desc:'Ensure 75%+ emergence. Zinc deficiency shows as white striping — apply ZnSO4.',           type:'action' },
    { d: 25,  icon:'💧', title:'Knee-High Stage',            desc:'Critical irrigation if dry spell. Apply nitrogen top-dressing (Urea 60 kg/ha).',          type:'action' },
    { d: 35,  icon:'🐛', title:'Fall Armyworm Alert',        desc:'Inspect whorl for egg masses. Apply emamectin benzoate if ≥2 larvae/plant.',              type:'risk'   },
    { d: 50,  icon:'🌸', title:'Tasseling / Silking',        desc:'Most critical stage for water. Even 1-day drought causes 25% yield loss.',                type:'action' },
    { d: 65,  icon:'🍌', title:'Cob Development',            desc:'Avoid any water stress. Apply DAP spray to boost grain filling.',                          type:'action' },
    { d: 80,  icon:'🚜', title:'Pre-Harvest',               desc:'Check ear for black layer formation. Field dry if using combine.',                         type:'action' },
    { d: 90,  icon:'🏆', title:'Harvest',                   desc:'Harvest at 18–20% moisture. Dry to <12% before storage.',                                  type:'growth' },
  ],
  cotton: [
    { d: 0,   icon:'🌱', title:'Planting',                  desc:'Plant Bt hybrid at 90×60 cm. Apply Thiram seed treatment.',                                 type:'growth' },
    { d: 20,  icon:'🌿', title:'Squaring Begins',           desc:'Plants grow rapidly. Apply nitrogen split. Control weeds aggressively.',                    type:'action' },
    { d: 35,  icon:'🌸', title:'Flowering Stage',           desc:'Apply potassium (MOP 60 kg/ha) to prevent boll shedding. Critical period.',                type:'action' },
    { d: 50,  icon:'🐛', title:'Bollworm Risk — CRITICAL', desc:'Peak risk for American bollworm. Use pheromone traps. Spray Bt or spinosad.',               type:'risk'   },
    { d: 60,  icon:'🐛', title:'Pink Bollworm Alert',       desc:'Late-season threat. Use delta traps. Avoid broad-spectrum pesticides — protect natural enemies.', type:'risk' },
    { d: 80,  icon:'💧', title:'Water Stress Danger',       desc:'Boll swelling critical stage. Maintain moisture to prevent cracking and shedding.',         type:'risk'   },
    { d: 120, icon:'🌿', title:'Peak Boll Opening',         desc:'First picking possible. Harvest opened bolls every 15 days.',                              type:'growth' },
    { d: 150, icon:'💧', title:'Stop Irrigation',           desc:'Cut off irrigation 3 weeks before final harvest. Allows complete boll opening.',            type:'action' },
    { d: 180, icon:'🏆', title:'Final Harvest',             desc:'Pick all remaining opened bolls. Chop and incorporate plant residues to control bollworm.', type:'growth' },
  ],
  sugarcane: [
    { d: 0,   icon:'🌱', title:'Planting',                  desc:'Plant 3-budded sets in furrows at 75 cm. Apply FYM 25 t/ha basal.',                       type:'growth' },
    { d: 15,  icon:'🌿', title:'Germination Phase',          desc:'Maintain moisture for even sprouting. Fill gaps at 30 days.',                              type:'action' },
    { d: 45,  icon:'🌿', title:'Tillering Stage',            desc:'Apply nitrogen split (Urea 80 kg/ha). Earthing-up first pass.',                            type:'action' },
    { d: 90,  icon:'🌱', title:'Grand Growth Phase',         desc:'Second earthing-up. Propping sticks for lodging prevention. Sucker removal.',              type:'action' },
    { d: 120, icon:'🐛', title:'Early Shoot Borer Risk',    desc:'Inspect for dead hearts. Apply Carbofuran in leaf axils.',                                  type:'risk'   },
    { d: 180, icon:'🐛', title:'Top Borer Risk',            desc:'Peak top borer season. Use trichogramma cards for bio-control.',                            type:'risk'   },
    { d: 240, icon:'🌾', title:'Maturation Phase',          desc:'Stop nitrogen application. Reduce irrigation to boost sucrose content.',                    type:'action' },
    { d: 300, icon:'🏭', title:'Juice Testing',             desc:'Test Brix (>20) and Purity (>85%) before harvest. Coordinate with sugar mill.',             type:'action' },
    { d: 365, icon:'🏆', title:'Harvest',                   desc:'Harvest at optimum maturity. File indent with mill 2 weeks before.',                        type:'growth' },
  ],
  soybean: [
    { d: 0,   icon:'🌱', title:'Sowing',                    desc:'Sow at 45×5 cm with Rhizobium + PSB seed treatment. Avoid waterlogging.',                  type:'growth' },
    { d: 10,  icon:'🌿', title:'Emergence',                  desc:'Monitor for charcoal rot — avoid late sowing. Verify population (270,000/ha).',           type:'action' },
    { d: 20,  icon:'🌿', title:'Weed Window (Critical)',     desc:'First 30–40 days: critical for weed control. Apply imazethapyr at V2 stage.',              type:'action' },
    { d: 35,  icon:'🌸', title:'Flowering Stage (R1)',       desc:'Do not stress with drought. Apply sulfur fertilizer if not applied at sowing.',            type:'action' },
    { d: 45,  icon:'🦠', title:'Yellow Mosaic Alert',       desc:'Whitefly-transmitted virus. Control whitefly with thiamethoxam. Remove infected plants.',   type:'risk'   },
    { d: 60,  icon:'🫘', title:'Pod Filling (R5)',           desc:'Yield is determined now. Maintain soil moisture. Scout for pod borer.',                    type:'action' },
    { d: 85,  icon:'🚜', title:'Pre-Harvest',               desc:'Desiccation possible if weeds are heavy. Stop irrigation.',                                 type:'action' },
    { d: 95,  icon:'🏆', title:'Harvest Ready',             desc:'Harvest when 95% pods are brown + moisture <16%. Avoid pod shatter.',                       type:'growth' },
  ],
  tomato: [
    { d: 0,   icon:'🌱', title:'Transplanting',             desc:'Transplant 30-day healthy seedlings at 60×45 cm. Install drip system.',                    type:'growth' },
    { d: 10,  icon:'🌿', title:'Establishment',              desc:'Foliar spray of seaweed extract / humic acid to reduce transplant shock.',                  type:'action' },
    { d: 20,  icon:'🌸', title:'Flowering Start',            desc:'Apply calcium nitrate + boron to prevent blossom-end rot.',                               type:'action' },
    { d: 25,  icon:'🦠', title:'Early Blight Risk',          desc:'Humid conditions trigger early blight. Apply mancozeb at 10-day intervals.',               type:'risk'   },
    { d: 35,  icon:'🍅', title:'Fruit Set',                  desc:'Maintain steady irrigation. Avoid dry-wet cycles to prevent fruit cracking.',              type:'action' },
    { d: 45,  icon:'🐛', title:'Fruit Borer Alert',          desc:'Fruit borer eggs on calyx. Spray spinosad or emamectin benzoate.',                        type:'risk'   },
    { d: 55,  icon:'🏆', title:'First Harvest',              desc:'Harvest breaker-stage fruits for distant markets. Mature-green for local markets.',         type:'growth' },
    { d: 70,  icon:'🏆', title:'Final Harvest',              desc:'2–4 more picking rounds. Remove old plants and sanitize field.',                            type:'growth' },
  ],
  groundnut: [
    { d: 0,   icon:'🌱', title:'Sowing',                    desc:'Sow shelled kernels at 30×10 cm at 4 cm depth. Apply basal P + K fertilizer.',             type:'growth' },
    { d: 15,  icon:'🌿', title:'Establishment',              desc:'Gap filling at 2 weeks. Apply 20 kg N/ha as top-dress on light soils.',                    type:'action' },
    { d: 30,  icon:'🌸', title:'Flowering (50% bloom)',      desc:'Critical water period. Any drought here reduces pegs drastically.',                         type:'action' },
    { d: 40,  icon:'🥜', title:'Pegging Stage (Critical)',   desc:'Apply gypsum 250 kg/ha — calcium goes directly to developing pods via pegs.',              type:'action' },
    { d: 50,  icon:'🦠', title:'Tikka Disease Risk',         desc:'Humid conditions favor leaf spot. Apply copper oxychloride as preventive.',                 type:'risk'   },
    { d: 70,  icon:'💧', title:'Pod Development',            desc:'Soil should be soft for peg penetration. Avoid hard crusting.',                            type:'action' },
    { d: 95,  icon:'🏆', title:'Harvest Ready',             desc:'Pull test: inner shell shows dark vein markings. Harvest before pods shatter underground.', type:'growth' },
  ],
  onion: [
    { d: 0,   icon:'🌱', title:'Transplanting',             desc:'Transplant 45-day seedlings (15 cm height) at 15×10 cm spacing.',                          type:'growth' },
    { d: 15,  icon:'🌿', title:'Establishment',              desc:'Apply nitrogen (Urea 40 kg/ha). Control weeds manually at this stage.',                     type:'action' },
    { d: 30,  icon:'🐛', title:'Thrips Alert (Critical)',    desc:'Thrips cause silvery-streaked leaves. Spray spinosad or dimethoate immediately.',           type:'risk'   },
    { d: 45,  icon:'🌿', title:'Bulb Initiation',           desc:'Apply potassium (MOP 50 kg/ha) to boost bulb size and shelf life.',                         type:'action' },
    { d: 60,  icon:'🦠', title:'Purple Blotch Risk',        desc:'Purple blotch spreads fast in humid conditions. Apply mancozeb + iprodione.',               type:'risk'   },
    { d: 75,  icon:'💧', title:'Stop Irrigation',           desc:'Stop all irrigation 15 days before harvest for good storage quality.',                       type:'action' },
    { d: 90,  icon:'🏆', title:'Harvest',                   desc:'Harvest when 50% tops fall. Cure in field for 5–7 days before storage.',                    type:'growth' },
  ],
  mustard: [
    { d: 0,   icon:'🌱', title:'Sowing',                    desc:'Sow in Oct–Nov at 4 kg/ha seed rate. Treat with Thiram fungicide.',                         type:'growth' },
    { d: 20,  icon:'🌿', title:'Branching Stage',           desc:'Thinning to 15 cm spacing. Apply sulfur fertilizer (gypsum) for oil quality.',              type:'action' },
    { d: 35,  icon:'🌸', title:'Flowering (Boom Stage)',    desc:'Critical period. Apply irrigation #2. Bees improve pollination by 20%.',                    type:'action' },
    { d: 40,  icon:'🐛', title:'Aphid Attack (Critical)',   desc:'Mustard aphids explode at flowering. Spray dimethoate or thiamethoxam immediately.',         type:'risk'   },
    { d: 60,  icon:'🦠', title:'Alternaria Blight Risk',    desc:'Dark concentric ring lesions on leaves/pods. Apply mancozeb + KH2PO4 spray.',               type:'risk'   },
    { d: 75,  icon:'🚜', title:'Pre-Harvest',               desc:'Harvest when 75% pods turn golden-yellow. Avoid rain at this stage.',                       type:'action' },
    { d: 110, icon:'🏆', title:'Harvest & Threshing',       desc:'Thresh when dry. Clean seed before storage. Test oil content before sale.',                  type:'growth' },
  ],
  jowar: [
    { d: 0,  icon:'🌱', title:'Sowing',                     desc:'Sow at onset of monsoon (June). 45×15 cm for grain crop.',                                  type:'growth' },
    { d: 20, icon:'🌿', title:'Thinning',                   desc:'Thin to single plant per hill at 15 days. Apply nitrogen split dose.',                       type:'action' },
    { d: 40, icon:'🐛', title:'Shoot Fly Risk',             desc:'Shoot fly causes dead hearts. Seed treatment with imidacloprid reduces 70% damage.',         type:'risk'   },
    { d: 55, icon:'🌸', title:'Boot Leaf Stage',            desc:'Apply last nitrogen dose. Irrigate if dry (jowar is drought tolerant but yields better with water).', type:'action' },
    { d: 70, icon:'🦠', title:'Grain Mold Risk',            desc:'Cool, humid weather at grain fill causes grain mould. Harvest promptly when ripe.',          type:'risk'   },
    { d: 90, icon:'🏆', title:'Harvest Ready',              desc:'Harvest when grain is hard and black layer visible. Straw equally valuable as fodder.',       type:'growth' },
  ],
  bajra: [
    { d: 0,  icon:'🌱', title:'Sowing',                     desc:'Drill or broadcast at 3–4 kg/ha at onset of rains. Very low water need.',                   type:'growth' },
    { d: 15, icon:'🌿', title:'Thinning',                   desc:'Thin to 15 cm at 15 days. No irrigation usually needed in rainfed areas.',                  type:'action' },
    { d: 30, icon:'🐛', title:'Downy Mildew Alert',         desc:'Blue fuzz under leaves. Use metalaxyl seed treatment next season. Remove infected plants.',  type:'risk'   },
    { d: 45, icon:'🌸', title:'Earhead Formation',          desc:'Drought tolerance highest here — but one irrigatiion boosts yield significantly.',            type:'action' },
    { d: 65, icon:'🏆', title:'Harvest',                    desc:'Harvest when earhead fully mature at 20% moisture. Thresh immediately to avoid bird damage.', type:'growth' },
  ],
  ragi: [
    { d: 0,   icon:'🌱', title:'Transplanting / Sowing',    desc:'Transplant at 22.5×10 cm or direct seed at 5 kg/ha. Strong drought tolerance.',             type:'growth' },
    { d: 20,  icon:'🌿', title:'Vegetative Phase',           desc:'Apply 30 kg N/ha as top-dress. Weed once manually.',                                        type:'action' },
    { d: 40,  icon:'🦠', title:'Blast Disease Alert',        desc:'Most damaging disease of ragi. Apply tricyclazole at collar and neck blast stages.',         type:'risk'   },
    { d: 70,  icon:'🌾', title:'Earhead Emergence',          desc:'Spray boron for good seed setting. Maintain moisture at this stage.',                        type:'action' },
    { d: 100, icon:'🏆', title:'Harvest',                   desc:'Harvest when 80% ears are ripe. Thresh on tarpaulins — seeds are tiny and scatter easily.',  type:'growth' },
  ],
  chickpea: [
    { d: 0,   icon:'🌱', title:'Sowing',                    desc:'Sow in Oct–Nov at 25 kg/ha after Rhizobium + fungicide seed treatment.',                    type:'growth' },
    { d: 15,  icon:'🌿', title:'Seedling Stage',             desc:'Weed early — critical period. Thin to 15 cm if needed.',                                    type:'action' },
    { d: 35,  icon:'💧', title:'Pre-flowering Irrigation',  desc:'Only 1 irrigation needed here. Avoid excessive moisture — promotes wilt.',                   type:'action' },
    { d: 45,  icon:'🐛', title:'Pod Borer (Helicoverpa)',    desc:'Most destructive pest of gram. Use NPV spray (250 LE/ha) or chlorantraniliprole.',           type:'risk'   },
    { d: 60,  icon:'🦠', title:'Wilt / Root Rot Risk',      desc:'Verticillium wilt shows sudden wilting. No chemical cure — remove infected plants.',         type:'risk'   },
    { d: 90,  icon:'🚜', title:'Pre-Harvest',               desc:'Stop irrigation. Harvest when 90% pods dry. Thresh with care to avoid splitting.',            type:'action' },
    { d: 120, icon:'🏆', title:'Harvest Ready',             desc:'Harvest in morning when dew is present to reduce pod shatter losses.',                        type:'growth' },
  ],
  lentil: [
    { d: 0,   icon:'🌱', title:'Sowing',                    desc:'Sow at 30 kg/ha in Oct–Nov. Inoculate with Rhizobium culture for nitrogen fixation.',        type:'growth' },
    { d: 20,  icon:'🌿', title:'Vegetative Growth',          desc:'Thin if needed. Light irrigation if extremely dry.',                                          type:'action' },
    { d: 45,  icon:'🦠', title:'Rust Disease Alert',         desc:'Cool humid weather triggers rust. Apply propiconazole at first sign of orange pustules.',     type:'risk'   },
    { d: 60,  icon:'🫘', title:'Pod Filling',               desc:'Critical pod-filling irrigation (only if deficit). Over-irrigation causes lodging.',           type:'action' },
    { d: 90,  icon:'🏆', title:'Harvest',                   desc:'Harvest before pods shatter. Cut and dry on tarpaulin. Thresh after 3–4 days.',              type:'growth' },
  ],
  turmeric: [
    { d: 0,   icon:'🌱', title:'Planting',                  desc:'Plant rhizomes at 45×30 cm with 5 cm mulch of dry leaves. April–June planting.',             type:'growth' },
    { d: 30,  icon:'🌿', title:'Earthing-Up #1',            desc:'First earthing-up. Apply FYM + neem cake. Mulch replenishment.',                              type:'action' },
    { d: 60,  icon:'💧', title:'Irrigation Establishment',  desc:'Maintain soil moisture. Turmeric needs 900–1500mm water season-long.',                        type:'action' },
    { d: 90,  icon:'🌿', title:'Earthing-Up #2',            desc:'Second earthing-up. Apply potassium + zinc sulfate foliar spray.',                            type:'action' },
    { d: 120, icon:'🦠', title:'Leaf Blotch Risk',          desc:'Brown lesions on leaves in humid weather. Apply mancozeb + copper.',                          type:'risk'   },
    { d: 180, icon:'🐛', title:'Shoot Borer Alert',         desc:'Larvae bore into pseudostem. Apply Malathion or neem oil in leaf axils.',                    type:'risk'   },
    { d: 240, icon:'🌾', title:'Maturation Phase',          desc:'Leaves start yellowing — maturity approaching. Reduce irrigation.',                           type:'action' },
    { d: 270, icon:'🏆', title:'Harvest',                   desc:'Harvest when leaves and stem dry completely. Boil and dry rhizomes for best curcumin content.', type:'growth' },
  ],
  ginger: [
    { d: 0,   icon:'🌱', title:'Planting',                  desc:'Plant seed rhizomes at 25×25 cm with 5 cm mulch. Shade nets recommended.',                   type:'growth' },
    { d: 30,  icon:'🌿', title:'Sprout Emergence',           desc:'Gap filling at 30 days. Apply Trichoderma as soil drench for soft rot prevention.',          type:'action' },
    { d: 60,  icon:'🦠', title:'Soft Rot (Critical Risk)',   desc:'Rhizome rot from Pythium — most damaging disease. Drench with metalaxyl + copper fungicide.', type:'risk'  },
    { d: 90,  icon:'🌿', title:'Active Growth',             desc:'Earthing-up. Apply 60 kg N/ha split dose. Maintain high humidity.',                           type:'action' },
    { d: 150, icon:'🐛', title:'Shoot Borer / Mite Alert',  desc:'Rhizome scale and mites attack in dry spells. Apply abamectin + neem oil.',                  type:'risk'   },
    { d: 180, icon:'💧', title:'Heavy Irrigation Management',desc:'Prevent waterlogging in high rainfall areas. Ensure raised-bed drainage.',                   type:'action' },
    { d: 240, icon:'🏆', title:'Fresh Ginger Harvest',      desc:'Harvest fresh (green) at 5–6 months for vegetable market. Higher price but shorter storage.', type:'growth' },
  ],
  banana: [
    { d: 0,   icon:'🌱', title:'Planting TC Plantlets',     desc:'Plant 3-month tissue culture plantlet at 1.8×1.5 m spacing. Install drip system.',           type:'growth' },
    { d: 30,  icon:'🌿', title:'Establishment Phase',        desc:'Protect from wind. Fertigation: 200g N, 100g P, 200g K per plant per year split.',           type:'action' },
    { d: 90,  icon:'🐛', title:'Sigatoka Disease Alert',     desc:'Yellow sigatoka spread in cool wet weather. Deleaf infected leaves + spray propiconazole.',   type:'risk'   },
    { d: 150, icon:'🌸', title:'Shooting (Flower Emergence)',desc:'Remove male buds (denaveling) after last hand. Bag bunch with blue polybags.',               type:'action' },
    { d: 180, icon:'🦠', title:'Panama Wilt Alert',          desc:'Fusarium wilt has no cure. Use Cavendish variety. Remove and burn infected mats.',            type:'risk'   },
    { d: 270, icon:'🍌', title:'Pre-Harvest / Harvest',     desc:'Harvest when fingers develop fulness and angularity diminishes. For export, harvest 75% maturity.', type:'growth' },
    { d: 365, icon:'🏆', title:'Ratoon Crop Setup',         desc:'Select best sucker as ratoon. Remove others. Ratoon plants yield 20% more.',                  type:'growth' },
  ],
  potato: [
    { d: 0,   icon:'🌱', title:'Planting',                  desc:'Plant certified seed tubers at 60×25 cm with 5 cm depth. Treat cuts with Thiram.',           type:'growth' },
    { d: 10,  icon:'🌿', title:'Emergence',                  desc:'Check emergence. Apply pre-emergence herbicide (Metribuzin) for weed control.',              type:'action' },
    { d: 25,  icon:'🌿', title:'Earthing-Up',               desc:'First earthing-up at 25 days. Critical for tuber development. Apply nitrogen top-dress.',     type:'action' },
    { d: 35,  icon:'🦠', title:'Late Blight (Critical)',     desc:'Most deadly potato disease. At first sign of dark water-soaked lesions, spray mancozaeb+cymoxanil immediately.', type:'risk' },
    { d: 50,  icon:'💧', title:'Tuber Bulking Stage',        desc:'Heavy irrigation demand. Maintain uniform moisture — dry-wet cycles cause cracking.',          type:'action' },
    { d: 70,  icon:'🐛', title:'Aphid & Virus Alert',        desc:'Aphids vector potato virus Y. Control with imidacloprid. Remove infected plants immediately.', type:'risk'  },
    { d: 80,  icon:'🚜', title:'Pre-Harvest',               desc:'Stop irrigation 15 days before harvest. Let vines die naturally for skin set.',               type:'action' },
    { d: 90,  icon:'🏆', title:'Harvest',                   desc:'Harvest when vines are fully dead. Store in cool, dark ventilated conditions.',               type:'growth' },
  ],
  sunflower: [
    { d: 0,   icon:'🌱', title:'Sowing',                    desc:'Sow 2–3 seeds/hill at 60×30 cm. Thin to 1 plant at 10 days.',                                type:'growth' },
    { d: 20,  icon:'🌿', title:'Vegetative Phase',           desc:'Apply nitrogen (Urea 40 kg/ha). Weed once.',                                                  type:'action' },
    { d: 40,  icon:'🌻', title:'Bud Stage',                  desc:'Critical irrigation. Apply potassium to improve oil content.',                                type:'action' },
    { d: 50,  icon:'🐝', title:'Pollination Window',         desc:'Hand pollination with palm pad increases seed setting by 30%.',                               type:'action' },
    { d: 60,  icon:'🦠', title:'Charcoal Rot Risk',          desc:'Drought stress during grain fill triggers charcoal rot. Maintain irrigation schedule.',       type:'risk'   },
    { d: 80,  icon:'🚜', title:'Pre-Harvest',               desc:'When back of head turns yellow-brown and seeds hard — harvest is imminent.',                   type:'action' },
    { d: 95,  icon:'🏆', title:'Harvest Ready',             desc:'Cut heads 15 cm below. Dry to 9% moisture before storage to prevent aflatoxin.',              type:'growth' },
  ],
  moong: [
    { d: 0,  icon:'🌱', title:'Sowing',                     desc:'Sow at 30×10 cm at 20 kg/ha seed rate. Inoculate seed with Rhizobium.',                      type:'growth' },
    { d: 10, icon:'🌿', title:'Emergence',                   desc:'Apply pre-emergent herbicide (pendimethalin). Thin if dense.',                                type:'action' },
    { d: 25, icon:'🌸', title:'Flowering',                   desc:'Do NOT apply nitrogenous fertilizers — plant already fixing N. Spray micro-nutrients.',       type:'action' },
    { d: 35, icon:'🦠', title:'Yellow Mosaic Alert',         desc:'Whitefly-vectored virus. Control whitefly with thiamethoxam immediately at first sign.',      type:'risk'   },
    { d: 50, icon:'🫘', title:'Pod Filling',                 desc:'Spray boron (0.2%) for pod filling. Avoid excess water.',                                     type:'action' },
    { d: 60, icon:'🏆', title:'Harvest (Multiple Picks)',    desc:'Pick pods in 3–4 rounds as they mature. Green pods for vegetable; dry for dal.',              type:'growth' },
  ],
  capsicum: [
    { d: 0,  icon:'🌱', title:'Transplanting',              desc:'Transplant 40-day nursery seedlings at 60×45 cm. Install drip + trellis.',                   type:'growth' },
    { d: 15, icon:'🌿', title:'Establishment',               desc:'Apply starter fertigation: 19:19:19 (NPK) at 2.5 g/L. Stake plants if needed.',              type:'action' },
    { d: 25, icon:'🌸', title:'Flower Bud Initiation',       desc:'Spray boron + calcium nitrate to prevent blossom drop.',                                      type:'action' },
    { d: 35, icon:'🦠', title:'Anthracnose Risk',            desc:'Dark sunken lesions on fruit. Apply copper oxychloride at 7-day intervals.',                  type:'risk'   },
    { d: 45, icon:'🐛', title:'Thrips & Aphid Alert',        desc:'Insect vectors causing fruit deformity. Spray spinosad + neem oil combo.',                   type:'risk'   },
    { d: 60, icon:'🫑', title:'First Harvest',              desc:'Harvest green stage for fresh market. Allow coloring for red/yellow premium varieties.',       type:'growth' },
    { d: 80, icon:'🏆', title:'Final Harvest Phase',         desc:'Last 2–3 pickings. Remove old plants and sanitize field against soil-borne diseases.',        type:'growth' },
  ],
};

// ── Weather-based dynamic risk amplifier ────────────────────
const getWeatherRiskBoost = (weather, eventType) => {
  if (!weather || eventType !== 'risk') return null;
  const { temperature, humidity, rainChance } = weather;
  if (humidity > 80 && temperature > 24) return { label: '⚠️ AMPLIFIED by current high humidity', color: '#ff5252' };
  if (humidity > 70 && rainChance > 60)  return { label: '⚡ Elevated risk due to recent rain',   color: '#ff9100' };
  if (temperature > 38)                   return { label: '🌡️ Heat stress amplifies this risk',    color: '#ff9100' };
  return null;
};

// ── Days since date ──────────────────────────────────────────
const daysSince = (dateStr) => {
  const start = new Date(dateStr);
  const now   = new Date();
  return Math.round((now - start) / (1000 * 60 * 60 * 24));
};

// ── Summary stats ─────────────────────────────────────────────
const getSummary = (events, currentDay) => {
  const upcoming = events.filter(e => e.d >= currentDay);
  const nextAction = upcoming.find(e => e.type === 'action');
  const nextRisk   = upcoming.find(e => e.type === 'risk');
  const daysLeft   = events[events.length - 1].d - currentDay;
  const progress   = Math.min(100, Math.round((currentDay / events[events.length - 1].d) * 100));
  return { nextAction, nextRisk, daysLeft: Math.max(0, daysLeft), progress };
};

// ════════════════════════════════════════════════════════════
//  Component
// ════════════════════════════════════════════════════════════
const CritEngine = () => {
  const { weather, farmProfile, setFarmProfile } = useApp();
  const [filter, setFilter] = useState('all'); // all | risk | action | growth

  const currentDay = daysSince(farmProfile.plantingDate);

  const timeline = useMemo(() => {
    const crop   = cropsData.find(c => c.id === farmProfile.activeCrop) || cropsData[0];
    const events = CROP_EVENTS[farmProfile.activeCrop] || CROP_EVENTS['maize'];
    return { crop, events };
  }, [farmProfile.activeCrop]);

  const filteredEvents = timeline.events.filter(e =>
    filter === 'all' ? true : e.type === filter
  );

  const summary = getSummary(timeline.events, currentDay);

  const handleCropChange = (cropId) => {
    setFarmProfile(prev => ({ ...prev, activeCrop: cropId, plantingDate: new Date().toISOString() }));
  };

  const resetDate = () => {
    setFarmProfile(prev => ({ ...prev, plantingDate: new Date().toISOString() }));
  };

  return (
    <div className="page-wrapper crit-page">

      {/* Header */}
      <div className="crit-header">
        <div>
          <h1>⏳ CRiT Engine</h1>
          <p>Crop Risk &amp; Intervention Timeline — Day-by-day field advisory</p>
        </div>
        <div className="crit-crop-badge" style={{ background: `${timeline.crop.color}18`, borderColor: `${timeline.crop.color}50` }}>
          <span>{timeline.crop.emoji}</span>
          <span style={{ color: timeline.crop.color }}>{timeline.crop.name}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="crit-controls glass-card">
        <div className="crit-controls-row">
          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label">🌾 Active Crop</label>
            <select
              className="form-select"
              value={farmProfile.activeCrop}
              onChange={e => handleCropChange(e.target.value)}
              id="crit-crop-select"
            >
              {cropsData.map(c => (
                <option key={c.id} value={c.id}>{c.emoji} {c.name} · {c.durationDays}d</option>
              ))}
            </select>
          </div>
          <div className="form-group crit-day-box">
            <label className="form-label">📅 Day</label>
            <div className="crit-day-display">{currentDay}</div>
            <button className="btn btn-secondary crit-reset-btn" onClick={resetDate} id="btn-reset-planting">
              Reset
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="crit-progress-section">
          <div className="crit-progress-labels">
            <span>Day 0 — Planting</span>
            <span style={{ color: 'var(--color-primary)' }}>Day {currentDay} (now)</span>
            <span>Day {timeline.crop.durationDays} — Harvest</span>
          </div>
          <div className="progress-bar" style={{ height: 10, marginTop: 6 }}>
            <div className="progress-fill" style={{ width: `${summary.progress}%` }} />
          </div>
          <div className="crit-progress-pct">{summary.progress}% of crop cycle complete</div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="crit-summary grid-3">
        <div className="crit-sum-card glass-card">
          <span className="crit-sum-icon">📅</span>
          <div className="crit-sum-value">{summary.daysLeft}d</div>
          <div className="crit-sum-label">Until Harvest</div>
        </div>
        <div className="crit-sum-card glass-card" style={{ borderColor: 'rgba(255,145,0,0.3)' }}>
          <span className="crit-sum-icon">⚡</span>
          <div className="crit-sum-value" style={{ color: 'var(--color-warning)', fontSize: '0.78rem' }}>
            {summary.nextAction ? `Day ${summary.nextAction.d}` : 'None'}
          </div>
          <div className="crit-sum-label">Next Action</div>
        </div>
        <div className="crit-sum-card glass-card" style={{ borderColor: 'rgba(255,82,82,0.3)' }}>
          <span className="crit-sum-icon">🚨</span>
          <div className="crit-sum-value" style={{ color: 'var(--color-danger)', fontSize: '0.78rem' }}>
            {summary.nextRisk ? `Day ${summary.nextRisk.d}` : 'None'}
          </div>
          <div className="crit-sum-label">Next Risk</div>
        </div>
      </div>

      {/* Weather alert if risk is high */}
      {weather && weather.humidity > 75 && (
        <div className="crit-weather-alert">
          <span>⚠️</span>
          <span>High humidity ({weather.humidity}%) detected — <strong>risk events on the timeline may be amplified.</strong></span>
        </div>
      )}

      {/* Filter Pills */}
      <div className="crit-filters">
        {['all', 'risk', 'action', 'growth'].map(f => (
          <button
            key={f}
            id={`filter-${f}`}
            className={`crit-filter-pill ${filter === f ? 'active' : ''} filter-${f}`}
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? '📋 All' : f === 'risk' ? '🚨 Risks' : f === 'action' ? '⚡ Actions' : '🌱 Growth'}
          </button>
        ))}
      </div>

      {/* Timeline */}
      <div className="crit-timeline">
        <div className="timeline-line" />
        {filteredEvents.map((evt, i) => {
          const isPast     = evt.d < currentDay;
          const isCurrent  = Math.abs(evt.d - currentDay) <= 3;
          const weatherBoost = getWeatherRiskBoost(weather, evt.type);

          return (
            <div
              key={`${evt.d}-${evt.title}`}
              className={`crit-event fade-in-up type-${evt.type} ${isPast ? 'past' : ''} ${isCurrent ? 'current-event' : ''}`}
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className={`crit-day-badge ${isPast ? 'past' : ''} ${isCurrent ? 'now' : ''}`}>
                {isCurrent ? '📍 NOW' : isPast ? `✓ Day ${evt.d}` : `Day ${evt.d}`}
              </div>

              <div className={`crit-icon-node type-${evt.type} ${isCurrent ? 'pulse' : ''}`}>{evt.icon}</div>

              <div className={`crit-content glass-card ${isCurrent ? 'current-card' : ''}`}>
                <div className="crit-hdr">
                  <h4>{evt.title}</h4>
                  <span className="crit-date">
                    {(() => {
                      const d = new Date(farmProfile.plantingDate);
                      d.setDate(d.getDate() + evt.d);
                      return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
                    })()}
                  </span>
                </div>
                <p>{evt.desc}</p>

                {evt.type === 'risk' && (
                  <div className="crit-risk-tags">
                    <span className="crit-alert-pill">🚨 High Priority</span>
                    {weatherBoost && (
                      <span className="crit-weather-pill" style={{ borderColor: weatherBoost.color, color: weatherBoost.color }}>
                        {weatherBoost.label}
                      </span>
                    )}
                  </div>
                )}
                {evt.type === 'action' && (
                  <span className="crit-action-pill">⚡ Scheduled Action</span>
                )}
                {isPast && <span className="crit-done-pill">✅ Completed</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CritEngine;
