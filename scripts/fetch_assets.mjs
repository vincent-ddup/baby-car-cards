import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const OUT_CARS = path.resolve('assets/cars');
const OUT_LOGOS = path.resolve('assets/logos');
fs.mkdirSync(OUT_CARS, { recursive: true });
fs.mkdirSync(OUT_LOGOS, { recursive: true });

const UA = 'BabyCarCards100/1.0 (https://example.org; toddler-education)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const WIKI_MAP = {
  1: 'Fire_engine',
  2: 'Police_car',
  3: 'Ambulance',
  4: 'School_bus',
  5: 'Excavator',
  6: 'Bulldozer',
  7: 'Dump_truck',
  8: 'Concrete_mixer',
  9: 'Crane_(machine)',
  10: 'Garbage_truck',
  11: 'Tractor',
  12: 'Ice_cream_van',
  13: 'Tow_truck',
  14: 'Double-decker_bus',
  15: 'Taxicab',
  16: 'Mail_truck',
  17: 'Campervan',
  18: 'Ferrari_SF-23',
  19: 'Go-kart',
  20: 'Snowplow',
  21: 'Airport_bus',
  22: 'Limousine',
  23: 'Ferrari_488',
  24: 'Lamborghini_Aventador',
  25: 'Porsche_911',
  26: 'Bugatti_Chiron',
  27: 'McLaren_720S',
  28: 'Aston_Martin_DB11',
  29: 'Ford_Mustang',
  30: 'Chevrolet_Corvette_(C8)',
  31: 'Nissan_GT-R',
  32: 'Audi_R8',
  33: 'Maserati_MC20',
  34: 'Pagani_Huayra',
  35: 'Koenigsegg_Jesko',
  36: 'BMW_M4',
  37: 'Mercedes-AMG_GT',
  38: 'Toyota_Supra',
  39: 'Subaru_WRX',
  40: 'Mazda_MX-5',
  41: 'Jeep_Wrangler',
  42: 'Land_Rover_Defender',
  43: 'Mercedes-Benz_G-Class',
  44: 'Toyota_Land_Cruiser',
  45: 'Ford_Bronco',
  46: 'Range_Rover',
  47: 'Tank_300',
  48: 'Porsche_Cayenne',
  49: 'BMW_X5',
  50: 'Audi_Q7',
  51: 'Volvo_XC90',
  52: 'Ford_F-150_Raptor',
  53: 'Toyota_Tundra',
  54: 'Jeep_Grand_Cherokee',
  55: 'Haval_H6',
  56: 'Toyota_RAV4',
  57: 'Honda_CR-V',
  58: 'Suzuki_Jimny',
  59: 'Mini_Hatch',
  60: 'Volkswagen_Beetle',
  61: 'Fiat_500_(2007)',
  62: 'Wuling_Hongguang_Mini_EV',
  63: 'Volkswagen_Golf',
  64: 'Toyota_Corolla',
  65: 'Honda_Civic',
  66: 'Toyota_Camry',
  67: 'Honda_Accord',
  68: 'Volkswagen_Passat',
  69: 'Nissan_Sylphy',
  70: 'Smart_Fortwo',
  71: 'Peugeot_208',
  72: 'Citro%C3%ABn_2CV',
  73: 'Volkswagen_Type_2',
  74: 'Toyota_Alphard',
  75: 'Honda_Odyssey_(North_America)',
  76: 'Buick_GL8',
  77: 'Tesla_Model_3',
  78: 'Tesla_Model_Y',
  79: 'Tesla_Model_X',
  80: 'Tesla_Cybertruck',
  81: 'Xiaomi_SU7',
  82: 'BYD_Dolphin',
  83: 'BYD_Han',
  84: 'Yangwang_U8',
  85: 'Li_L9',
  86: 'NIO_ET7',
  87: 'XPeng_P7',
  88: 'Porsche_Taycan',
  89: 'Rivian_R1T',
  90: 'Zeekr_001',
  91: 'Rolls-Royce_Phantom_VIII',
  92: 'Bentley_Bentayga',
  93: 'Maybach_57_and_62',
  94: 'Mercedes-Benz_S-Class',
  95: 'BMW_7_Series',
  96: 'Audi_A8',
  97: 'Lexus_LS',
  98: 'Cadillac_Escalade',
  99: 'Jaguar_XJ',
  100: 'Hongqi_L5',
};

export const BRAND_WIKI = {
  Ferrari: 'Ferrari',
  Lamborghini: 'Lamborghini',
  Porsche: 'Porsche',
  Bugatti: 'Bugatti',
  McLaren: 'McLaren_Group',
  'Aston Martin': 'Aston_Martin',
  Ford: 'Ford_Motor_Company',
  Chevrolet: 'Chevrolet',
  Nissan: 'Nissan',
  Audi: 'Audi',
  Maserati: 'Maserati',
  Pagani: 'Pagani_(company)',
  Koenigsegg: 'Koenigsegg',
  BMW: 'BMW',
  Mercedes: 'Mercedes-Benz',
  Toyota: 'Toyota',
  Subaru: 'Subaru',
  Mazda: 'Mazda',
  Jeep: 'Jeep',
  'Land Rover': 'Land_Rover',
  TANK: 'Tank_(marque)',
  Volvo: 'Volvo_Cars',
  Haval: 'Haval_(marque)',
  Honda: 'Honda',
  Suzuki: 'Suzuki',
  MINI: 'Mini_(marque)',
  Volkswagen: 'Volkswagen',
  Fiat: 'Fiat',
  Wuling: 'Wuling_Motors',
  Smart: 'Smart_(marque)',
  Peugeot: 'Peugeot',
  Citroen: 'Citro%C3%ABn',
  Buick: 'Buick',
  Tesla: 'Tesla,_Inc.',
  Xiaomi: 'Xiaomi',
  BYD: 'BYD_Auto',
  'Li Auto': 'Li_Auto',
  NIO: 'Nio_(car_company)',
  XPeng: 'XPeng',
  Rivian: 'Rivian_Automotive',
  Zeekr: 'Zeekr',
  'Rolls-Royce': 'Rolls-Royce_Limited',
  Bentley: 'Bentley',
  Maybach: 'Maybach',
  Lexus: 'Lexus',
  Cadillac: 'Cadillac',
  Jaguar: 'Jaguar_Cars',
  红旗: 'Hongqi_(marque)',
  'CAT 卡特': 'Caterpillar_Inc.',
  '小松 Komatsu': 'Komatsu_Limited',
  '约翰迪尔': 'John_Deere',
  'Formula 1': 'Formula_One',
};

async function curlJson(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const { stdout } = await execFileAsync('curl', ['-sL', '-A', UA, '--max-time', '15', url]);
    if (stdout.startsWith('{')) {
      return JSON.parse(stdout);
    }
    await sleep(1500 * (attempt + 1));
  }
  throw new Error(`Rate limited or invalid JSON for ${url}`);
}

async function curlDownload(url, outPath) {
  await execFileAsync('curl', ['-sL', '-f', '-A', UA, '--max-time', '20', '-o', outPath, url]);
  const stat = fs.statSync(outPath);
  if (stat.size < 1000) {
    fs.unlinkSync(outPath);
    throw new Error(`File too small (${stat.size}b)`);
  }
}

async function fetchCarPhoto(id, wikiTitle) {
  const existing = fs.readdirSync(OUT_CARS).find((f) => f.startsWith(`${id}.`));
  if (existing) return `./assets/cars/${existing}`;

  const summary = await curlJson(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${wikiTitle}`
  );
  let imgUrl = summary.thumbnail?.source || summary.originalimage?.source;
  if (!imgUrl) throw new Error(`No image for ${wikiTitle}`);

  const hiUrl = imgUrl.replace(/\/\d+px-/, '/640px-');
  const extMatch = imgUrl.split('?')[0].match(/\.(jpg|jpeg|png|webp)$/i);
  const ext = extMatch ? extMatch[1].toLowerCase() : 'jpg';
  const fileName = `${id}.${ext}`;
  const outPath = path.join(OUT_CARS, fileName);

  try {
    await curlDownload(hiUrl, outPath);
  } catch {
    await curlDownload(imgUrl, outPath);
  }
  return `./assets/cars/${fileName}`;
}

async function fetchBrandLogo(brand, wikiTitle) {
  const safeKey = brand.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '_');
  const existing = fs.readdirSync(OUT_LOGOS).find((f) => f.startsWith(`${safeKey}.`));
  if (existing) return `./assets/logos/${existing}`;

  const summary = await curlJson(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${wikiTitle}`
  );
  const imgUrl = summary.thumbnail?.source || summary.originalimage?.source;
  if (!imgUrl) throw new Error(`No logo for ${brand}`);

  const extMatch = imgUrl.split('?')[0].match(/\.(jpg|jpeg|png|webp|svg)$/i);
  const ext = extMatch ? extMatch[1].toLowerCase() : 'png';
  const fileName = `${safeKey}.${ext}`;
  const outPath = path.join(OUT_LOGOS, fileName);

  await curlDownload(imgUrl, outPath);
  return `./assets/logos/${fileName}`;
}

async function main() {
  const carPhotos = {};
  const failedCars = [];

  for (const [id, title] of Object.entries(WIKI_MAP)) {
    const existed = fs.readdirSync(OUT_CARS).some((f) => f.startsWith(`${id}.`));
    try {
      carPhotos[id] = await fetchCarPhoto(id, title);
      process.stdout.write('.');
    } catch (err) {
      failedCars.push({ id, title, error: err.message });
      process.stdout.write('x');
    }
    if (!existed) await sleep(350);
  }
  console.log(`\nCars -> Success: ${Object.keys(carPhotos).length}, Failed: ${failedCars.length}`);
  if (failedCars.length) console.log('Failed cars:', JSON.stringify(failedCars));

  const brandLogos = {};
  const failedLogos = [];

  for (const [brand, title] of Object.entries(BRAND_WIKI)) {
    const safeKey = brand.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '_');
    const existed = fs.readdirSync(OUT_LOGOS).some((f) => f.startsWith(`${safeKey}.`));
    try {
      brandLogos[brand] = await fetchBrandLogo(brand, title);
      process.stdout.write('.');
    } catch (err) {
      failedLogos.push({ brand, title, error: err.message });
      process.stdout.write('x');
    }
    if (!existed) await sleep(350);
  }
  console.log(`\nLogos -> Success: ${Object.keys(brandLogos).length}, Failed: ${failedLogos.length}`);
  if (failedLogos.length) console.log('Failed logos:', JSON.stringify(failedLogos));

  fs.writeFileSync(
    path.resolve('js/carAssets.js'),
    `export const CAR_PHOTOS = ${JSON.stringify(carPhotos, null, 2)};\n\nexport const BRAND_LOGOS = ${JSON.stringify(brandLogos, null, 2)};\n`
  );
}

main();
