// High-craft, toddler-friendly SVG car illustration engine
// Supports 26 distinct vehicle silhouettes with custom colors, decals, and details

function wheel(cx, cy, r = 24, rimColor = '#CBD5E1') {
  return `
    <g class="car-wheel">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#1E293B" stroke="#0F172A" stroke-width="3"/>
      <circle cx="${cx}" cy="${cy}" r="${r * 0.56}" fill="${rimColor}"/>
      <circle cx="${cx}" cy="${cy}" r="${r * 0.22}" fill="#475569"/>
      <line x1="${cx - r * 0.45}" y1="${cy}" x2="${cx + r * 0.45}" y2="${cy}" stroke="#64748B" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="${cx}" y1="${cy - r * 0.45}" x2="${cx}" y2="${cy + r * 0.45}" stroke="#64748B" stroke-width="2.5" stroke-linecap="round"/>
    </g>
  `;
}

function track(x, y, w, h) {
  return `
    <g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="#1E293B" stroke="#0F172A" stroke-width="3"/>
      <rect x="${x + 8}" y="${y + 6}" width="${w - 16}" height="${h - 12}" rx="${(h - 12) / 2}" fill="#475569"/>
      <circle cx="${x + h / 2}" cy="${y + h / 2}" r="${h * 0.26}" fill="#94A3B8"/>
      <circle cx="${x + w / 2}" cy="${y + h / 2}" r="${h * 0.22}" fill="#94A3B8"/>
      <circle cx="${x + w - h / 2}" cy="${y + h / 2}" r="${h * 0.26}" fill="#94A3B8"/>
    </g>
  `;
}

function decalOverlay(car, bodyY = 128) {
  if (car.decal === 'racing') {
    return `
      <rect x="62" y="${bodyY}" width="180" height="8" rx="4" fill="${car.secondaryColor}" opacity="0.85"/>
      <circle cx="165" cy="${bodyY + 12}" r="12" fill="#FFFFFF" stroke="${car.secondaryColor}" stroke-width="2"/>
      <text x="165" y="${bodyY + 16}" text-anchor="middle" font-size="11" font-weight="900" fill="#0F172A">${(car.id % 99) + 1}</text>
    `;
  }
  if (car.decal === 'stripe') {
    return `<rect x="44" y="${bodyY + 4}" width="212" height="7" rx="3.5" fill="${car.accentColor}" opacity="0.9"/>`;
  }
  if (car.decal === 'taxi') {
    return `
      <rect x="128" y="64" width="44" height="14" rx="4" fill="#FFFFFF" stroke="#1E293B" stroke-width="2"/>
      <text x="150" y="75" text-anchor="middle" font-size="9" font-weight="900" fill="#1E293B">TAXI</text>
      <rect x="75" y="${bodyY + 6}" width="150" height="8" fill="#1E293B" opacity="0.8"/>
    `;
  }
  if (car.decal === 'flames') {
    return `<path d="M55 ${bodyY + 15} Q85 ${bodyY} 115 ${bodyY + 12} Q90 ${bodyY + 20} 60 ${bodyY + 22} Z" fill="#FACC15" opacity="0.9"/>`;
  }
  return '';
}

export function renderCarSvg(car, options = {}) {
  const { silhouette = false, sizeClass = '' } = options;
  const p = silhouette ? '#CBD5E1' : car.primaryColor;
  const s = silhouette ? '#94A3B8' : car.secondaryColor;
  const a = silhouette ? '#E2E8F0' : car.accentColor;
  const win = silhouette ? '#E2E8F0' : '#BAE6FD';
  const stroke = silhouette ? '#94A3B8' : '#1E293B';

  let body = '';

  switch (car.bodyType) {
    case 'supercar':
      body = `
        <path d="M26 144 Q30 112 75 106 L122 76 Q165 70 212 96 L272 114 Q282 126 276 144 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M118 82 Q158 76 196 98 L112 102 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <path d="M26 116 L16 102 L36 104 Z" fill="${s}" stroke="${stroke}" stroke-width="2.5"/>
        <ellipse cx="262" cy="122" rx="10" ry="5" fill="${a}"/>
        <ellipse cx="36" cy="126" rx="6" ry="5" fill="#EF4444"/>
        ${decalOverlay(car, 122)}
        ${wheel(80, 148, 23, a)}
        ${wheel(224, 148, 23, a)}
      `;
      break;

    case 'f1':
      body = `
        <rect x="26" y="102" width="16" height="30" rx="4" fill="${s}" stroke="${stroke}" stroke-width="3"/>
        <path d="M40 124 L110 104 L180 106 L270 130 L270 142 L40 142 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M256 132 L284 134 L280 144 L252 142 Z" fill="${a}" stroke="${stroke}" stroke-width="2.5"/>
        <circle cx="145" cy="100" r="12" fill="${a}" stroke="${stroke}" stroke-width="2.5"/>
        <path d="M136 96 L154 96" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/>
        ${decalOverlay(car, 122)}
        ${wheel(76, 146, 26, '#FACC15')}
        ${wheel(224, 146, 24, '#FACC15')}
      `;
      break;

    case 'coupe':
      body = `
        <path d="M28 144 Q28 110 72 104 L118 76 Q168 72 214 102 L268 114 Q278 126 272 144 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M116 82 Q160 78 200 102 L106 102 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <ellipse cx="262" cy="122" rx="8" ry="6" fill="#FEF08A" stroke="${stroke}" stroke-width="1.5"/>
        <ellipse cx="36" cy="124" rx="5" ry="6" fill="#EF4444"/>
        ${decalOverlay(car, 122)}
        ${wheel(80, 148, 22)}
        ${wheel(222, 148, 22)}
      `;
      break;

    case 'sedan':
      body = `
        <path d="M28 144 L34 110 L82 104 L114 74 L196 74 L228 104 L268 112 Q276 126 272 144 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M118 80 L152 80 L152 104 L92 104 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <path d="M160 80 L192 80 L216 104 L160 104 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <ellipse cx="262" cy="122" rx="8" ry="6" fill="#FEF08A" stroke="${stroke}" stroke-width="1.5"/>
        <rect x="30" y="118" width="8" height="10" rx="2" fill="#EF4444"/>
        ${decalOverlay(car, 120)}
        ${wheel(82, 148, 22)}
        ${wheel(220, 148, 22)}
      `;
      break;

    case 'hatchback':
      body = `
        <path d="M44 144 L48 104 Q54 74 96 72 L182 72 Q210 74 226 104 L262 114 Q268 128 262 144 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M88 78 L138 78 L138 104 L68 104 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <path d="M146 78 L182 78 L212 104 L146 104 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <rect x="86" y="68" width="96" height="6" rx="3" fill="${s}"/>
        <circle cx="252" cy="122" r="7" fill="#FEF08A" stroke="${stroke}" stroke-width="1.5"/>
        ${decalOverlay(car, 120)}
        ${wheel(86, 148, 22)}
        ${wheel(218, 148, 22)}
      `;
      break;

    case 'beetle':
      body = `
        <path d="M40 144 Q40 94 102 74 Q152 62 198 78 Q248 96 258 144 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M92 84 Q146 72 196 90 L196 108 L82 108 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <line x1="142" y1="78" x2="142" y2="108" stroke="${stroke}" stroke-width="3"/>
        <circle cx="242" cy="120" r="9" fill="#FEF08A" stroke="${stroke}" stroke-width="2"/>
        <circle cx="52" cy="122" r="6" fill="#EF4444"/>
        ${wheel(88, 148, 23)}
        ${wheel(214, 148, 23)}
      `;
      break;

    case 'suv':
      body = `
        <path d="M30 142 L34 94 Q38 72 64 70 L194 70 Q212 72 228 100 L268 110 Q276 124 272 142 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="48" y="78" width="44" height="24" rx="4" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <rect x="100" y="78" width="44" height="24" rx="4" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <path d="M152 78 L192 78 L216 102 L152 102 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <ellipse cx="262" cy="120" rx="8" ry="6" fill="#FEF08A" stroke="${stroke}" stroke-width="1.5"/>
        ${wheel(82, 146, 24)}
        ${wheel(220, 146, 24)}
      `;
      break;

    case 'jeep':
      body = `
        <rect x="26" y="96" width="14" height="32" rx="5" fill="${s}" stroke="${stroke}" stroke-width="3"/>
        <path d="M40 140 L40 72 L182 72 L196 102 L264 106 L268 140 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="52" y="80" width="42" height="24" rx="3" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <rect x="104" y="80" width="42" height="24" rx="3" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <path d="M154 80 L178 80 L188 104 L154 104 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <circle cx="256" cy="118" r="8" fill="#FEF08A" stroke="${stroke}" stroke-width="2"/>
        ${wheel(82, 146, 26)}
        ${wheel(222, 146, 26)}
      `;
      break;

    case 'pickup':
      body = `
        <path d="M26 140 L26 102 L116 102 L124 72 L198 72 L222 102 L272 108 L272 140 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="132" y="78" width="32" height="24" rx="3" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <path d="M170 78 L194 78 L212 102 L170 102 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <rect x="260" y="114" width="12" height="10" rx="3" fill="#FEF08A"/>
        ${decalOverlay(car, 118)}
        ${wheel(78, 146, 25)}
        ${wheel(224, 146, 25)}
      `;
      break;

    case 'cybertruck':
      body = `
        <polygon points="24,136 42,96 148,64 268,106 274,136" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <polygon points="94,92 148,72 214,96 94,96" fill="${s}" stroke="${stroke}" stroke-width="2.5"/>
        <rect x="260" y="106" width="14" height="5" fill="#38BDF8"/>
        ${wheel(82, 144, 25, '#334155')}
        ${wheel(220, 144, 25, '#334155')}
      `;
      break;

    case 'van':
      body = `
        <path d="M32 142 L34 76 Q36 66 52 66 L208 66 Q230 68 250 96 L268 112 L268 142 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="52" y="76" width="48" height="28" rx="4" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <rect x="110" y="76" width="52" height="28" rx="4" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <path d="M172 76 L208 76 L236 104 L172 104 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <circle cx="256" cy="122" r="7" fill="#FEF08A"/>
        ${decalOverlay(car, 116)}
        ${wheel(82, 146, 23)}
        ${wheel(220, 146, 23)}
      `;
      break;

    case 'camper':
      body = `
        <path d="M32 142 L34 74 Q38 64 56 64 L224 64 Q248 66 262 106 L266 142 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M34 94 L256 94 L262 106 L34 106 Z" fill="${s}" opacity="0.9"/>
        <rect x="54" y="72" width="44" height="24" rx="5" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <rect x="112" y="72" width="44" height="24" rx="5" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <path d="M172 72 L222 72 L244 98 L172 98 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <circle cx="254" cy="122" r="8" fill="#FEF08A"/>
        ${wheel(84, 146, 23)}
        ${wheel(218, 146, 23)}
      `;
      break;

    case 'bus':
      body = `
        <rect x="24" y="60" width="252" height="84" rx="14" fill="${p}" stroke="${stroke}" stroke-width="3.5"/>
        <rect x="38" y="72" width="38" height="28" rx="4" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <rect x="84" y="72" width="38" height="28" rx="4" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <rect x="130" y="72" width="38" height="28" rx="4" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <rect x="176" y="72" width="38" height="28" rx="4" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <path d="M222 72 L260 72 Q266 72 266 84 L266 104 L222 104 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <rect x="24" y="110" width="252" height="8" fill="${s}"/>
        <circle cx="264" cy="128" r="7" fill="#FEF08A"/>
        ${wheel(76, 148, 23)}
        ${wheel(224, 148, 23)}
      `;
      break;

    case 'double_decker':
      body = `
        <rect x="28" y="34" width="244" height="110" rx="14" fill="${p}" stroke="${stroke}" stroke-width="3.5"/>
        <!-- Upper deck windows -->
        <rect x="42" y="46" width="36" height="24" rx="4" fill="${win}" stroke="${stroke}" stroke-width="2"/>
        <rect x="86" y="46" width="36" height="24" rx="4" fill="${win}" stroke="${stroke}" stroke-width="2"/>
        <rect x="130" y="46" width="36" height="24" rx="4" fill="${win}" stroke="${stroke}" stroke-width="2"/>
        <rect x="174" y="46" width="36" height="24" rx="4" fill="${win}" stroke="${stroke}" stroke-width="2"/>
        <rect x="218" y="46" width="40" height="24" rx="4" fill="${win}" stroke="${stroke}" stroke-width="2"/>
        <!-- Lower deck windows -->
        <rect x="42" y="88" width="42" height="24" rx="4" fill="${win}" stroke="${stroke}" stroke-width="2"/>
        <rect x="92" y="88" width="42" height="24" rx="4" fill="${win}" stroke="${stroke}" stroke-width="2"/>
        <rect x="142" y="88" width="42" height="24" rx="4" fill="${win}" stroke="${stroke}" stroke-width="2"/>
        <rect x="192" y="88" width="66" height="24" rx="4" fill="${win}" stroke="${stroke}" stroke-width="2"/>
        <rect x="28" y="76" width="244" height="6" fill="${a}"/>
        ${wheel(78, 148, 22)}
        ${wheel(222, 148, 22)}
      `;
      break;

    case 'firetruck':
      body = `
        <!-- Ladder on top -->
        <rect x="34" y="44" width="154" height="12" rx="4" fill="#E2E8F0" stroke="${stroke}" stroke-width="2.5"/>
        <line x1="50" y1="44" x2="50" y2="56" stroke="${stroke}" stroke-width="2.5"/>
        <line x1="74" y1="44" x2="74" y2="56" stroke="${stroke}" stroke-width="2.5"/>
        <line x1="98" y1="44" x2="98" y2="56" stroke="${stroke}" stroke-width="2.5"/>
        <line x1="122" y1="44" x2="122" y2="56" stroke="${stroke}" stroke-width="2.5"/>
        <line x1="146" y1="44" x2="146" y2="56" stroke="${stroke}" stroke-width="2.5"/>
        <line x1="170" y1="44" x2="170" y2="56" stroke="${stroke}" stroke-width="2.5"/>
        <!-- Siren -->
        <rect x="210" y="54" width="22" height="10" rx="4" fill="#3B82F6" stroke="${stroke}" stroke-width="2"/>
        <!-- Truck body -->
        <path d="M24 142 L24 64 L244 64 Q268 64 272 104 L272 142 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="44" y="82" width="110" height="44" rx="5" fill="#E2E8F0" stroke="${stroke}" stroke-width="2"/>
        <path d="M188 74 L240 74 L258 102 L188 102 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <rect x="24" y="114" width="248" height="8" fill="${s}"/>
        <circle cx="262" cy="126" r="7" fill="#FEF08A"/>
        ${wheel(74, 148, 24)}
        ${wheel(224, 148, 24)}
      `;
      break;

    case 'police':
      body = `
        <!-- Red/Blue Lightbar -->
        <rect x="128" y="60" width="20" height="12" rx="3" fill="#EF4444" stroke="${stroke}" stroke-width="2"/>
        <rect x="148" y="60" width="20" height="12" rx="3" fill="#3B82F6" stroke="${stroke}" stroke-width="2"/>
        <path d="M28 144 L34 110 L82 104 L114 74 L196 74 L228 104 L268 112 Q276 126 272 144 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <!-- White police door -->
        <rect x="104" y="106" width="88" height="34" rx="4" fill="${s}"/>
        <path d="M118 80 L152 80 L152 104 L92 104 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <path d="M160 80 L192 80 L216 104 L160 104 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <text x="148" y="128" text-anchor="middle" font-size="13" font-weight="900" fill="${p}">POLICE</text>
        <ellipse cx="262" cy="122" rx="8" ry="6" fill="#FEF08A"/>
        ${wheel(82, 148, 22)}
        ${wheel(220, 148, 22)}
      `;
      break;

    case 'ambulance':
      body = `
        <rect x="166" y="54" width="26" height="12" rx="4" fill="#3B82F6" stroke="${stroke}" stroke-width="2"/>
        <path d="M28 142 L28 66 L216 66 Q244 68 264 104 L270 142 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="28" y="114" width="240" height="10" fill="${s}"/>
        <!-- Red Cross -->
        <rect x="92" y="80" width="12" height="32" rx="2" fill="${s}"/>
        <rect x="82" y="90" width="32" height="12" rx="2" fill="${s}"/>
        <path d="M180 74 L216 74 L244 104 L180 104 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <circle cx="258" cy="124" r="7" fill="#FEF08A"/>
        ${wheel(80, 146, 23)}
        ${wheel(220, 146, 23)}
      `;
      break;

    case 'excavator':
      body = `
        <!-- Boom & Bucket Arm -->
        <path d="M150 94 L196 42 L248 84 L234 94 L194 60 L162 102 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M242 82 L274 96 L262 122 Q242 122 234 102 Z" fill="#64748B" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
        <!-- Cab -->
        <rect x="74" y="60" width="68" height="58" rx="8" fill="${p}" stroke="${stroke}" stroke-width="3.5"/>
        <rect x="86" y="70" width="44" height="30" rx="4" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <rect x="34" y="92" width="124" height="34" rx="6" fill="${p}" stroke="${stroke}" stroke-width="3.5"/>
        ${track(32, 128, 134, 34)}
      `;
      break;

    case 'bulldozer':
      body = `
        <!-- Front Blade -->
        <path d="M220 82 Q248 92 252 146 L276 146 L264 156 L218 156 Z" fill="#94A3B8" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="180" y="122" width="46" height="12" fill="#475569" stroke="${stroke}" stroke-width="2"/>
        <!-- Cab & Engine -->
        <rect x="52" y="62" width="68" height="58" rx="8" fill="${p}" stroke="${stroke}" stroke-width="3.5"/>
        <rect x="64" y="72" width="44" height="30" rx="4" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <rect x="120" y="84" width="68" height="44" rx="6" fill="${p}" stroke="${stroke}" stroke-width="3.5"/>
        ${track(42, 128, 148, 34)}
      `;
      break;

    case 'dump_truck':
      body = `
        <!-- Dump Bed -->
        <path d="M24 60 L168 60 L158 118 L34 118 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <line x1="66" y1="60" x2="66" y2="118" stroke="${stroke}" stroke-width="2.5"/>
        <line x1="106" y1="60" x2="106" y2="118" stroke="${stroke}" stroke-width="2.5"/>
        <!-- Cab -->
        <path d="M174 138 L174 74 L232 74 L264 106 L264 138 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M186 84 L224 84 L244 106 L186 106 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <rect x="36" y="120" width="228" height="16" rx="4" fill="${s}" stroke="${stroke}" stroke-width="2.5"/>
        ${wheel(74, 148, 25)}
        ${wheel(132, 148, 25)}
        ${wheel(224, 148, 25)}
      `;
      break;

    case 'cement_mixer':
      body = `
        <!-- Mixing Drum -->
        <ellipse cx="102" cy="86" rx="66" ry="38" transform="rotate(-14 102 86)" fill="${s}" stroke="${stroke}" stroke-width="3.5"/>
        <path d="M58 68 Q102 86 146 68" fill="none" stroke="${p}" stroke-width="10" stroke-linecap="round"/>
        <path d="M58 98 Q102 114 146 96" fill="none" stroke="${a}" stroke-width="8" stroke-linecap="round"/>
        <!-- Cab -->
        <path d="M176 138 L176 74 L232 74 L264 106 L264 138 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M188 84 L224 84 L244 106 L188 106 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <rect x="34" y="122" width="230" height="14" rx="4" fill="#334155"/>
        ${wheel(74, 148, 24)}
        ${wheel(132, 148, 24)}
        ${wheel(224, 148, 24)}
      `;
      break;

    case 'crane':
      body = `
        <!-- Long Crane Boom -->
        <path d="M74 100 L248 26 L256 38 L86 112 Z" fill="${p}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
        <line x1="252" y1="38" x2="252" y2="86" stroke="${stroke}" stroke-width="2.5"/>
        <path d="M244 86 Q252 98 260 86" fill="none" stroke="${a}" stroke-width="4" stroke-linecap="round"/>
        <!-- Truck Cab & Base -->
        <rect x="34" y="96" width="134" height="36" rx="5" fill="${p}" stroke="${stroke}" stroke-width="3.5"/>
        <path d="M176 136 L176 74 L228 74 L256 106 L256 136 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5"/>
        <path d="M188 84 L220 84 L238 106 L188 106 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        ${wheel(72, 148, 23)}
        ${wheel(130, 148, 23)}
        ${wheel(220, 148, 23)}
      `;
      break;

    case 'tractor':
      body = `
        <rect x="198" y="64" width="10" height="28" rx="3" fill="#334155"/>
        <path d="M58 134 L58 62 L134 62 L134 94 L234 94 L234 134 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="70" y="72" width="52" height="32" rx="4" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <circle cx="226" cy="108" r="7" fill="#FEF08A"/>
        ${wheel(88, 134, 38, a)}
        ${wheel(210, 148, 22, a)}
      `;
      break;

    case 'ice_cream':
      body = `
        <!-- Giant Ice Cream Cone on roof! -->
        <polygon points="122,58 148,58 135,34" fill="#F59E0B" stroke="${stroke}" stroke-width="2"/>
        <circle cx="135" cy="30" r="14" fill="#F472B6" stroke="${stroke}" stroke-width="2"/>
        <circle cx="135" cy="18" r="6" fill="#EF4444"/>
        <!-- Van body -->
        <path d="M32 142 L34 66 Q38 58 54 58 L216 58 Q238 62 254 98 L266 114 L266 142 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="64" y="76" width="76" height="34" rx="6" fill="${s}" stroke="${stroke}" stroke-width="2.5"/>
        <path d="M174 74 L216 74 L240 104 L174 104 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <rect x="32" y="116" width="234" height="10" fill="${a}"/>
        ${wheel(82, 146, 23)}
        ${wheel(218, 146, 23)}
      `;
      break;

    case 'tow_truck':
      body = `
        <!-- Tow Hook Boom -->
        <path d="M134 114 L52 62 L60 52 L148 106 Z" fill="${s}" stroke="${stroke}" stroke-width="3"/>
        <line x1="56" y1="62" x2="56" y2="108" stroke="${stroke}" stroke-width="2.5"/>
        <circle cx="56" cy="112" r="6" fill="${a}"/>
        <!-- Flatbed & Cab -->
        <rect x="44" y="114" width="126" height="22" rx="4" fill="${p}" stroke="${stroke}" stroke-width="3.5"/>
        <path d="M172 136 L172 72 L228 72 L262 106 L262 136 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M184 82 L220 82 L242 106 L184 106 Z" fill="${win}" stroke="${stroke}" stroke-width="2.5"/>
        <rect x="190" y="60" width="22" height="10" rx="3" fill="${a}" stroke="${stroke}" stroke-width="2"/>
        ${wheel(80, 148, 24)}
        ${wheel(222, 148, 24)}
      `;
      break;

    case 'limo':
      body = `
        <path d="M12 144 L18 110 L56 104 L82 74 L218 74 L244 104 L280 112 Q288 126 284 144 Z" fill="${p}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="88" y="80" width="38" height="22" rx="3" fill="${win}" stroke="${stroke}" stroke-width="2"/>
        <rect x="132" y="80" width="38" height="22" rx="3" fill="${win}" stroke="${stroke}" stroke-width="2"/>
        <rect x="176" y="80" width="38" height="22" rx="3" fill="${win}" stroke="${stroke}" stroke-width="2"/>
        <rect x="14" y="118" width="268" height="5" fill="${a}" opacity="0.8"/>
        <ellipse cx="276" cy="122" rx="7" ry="5" fill="#FEF08A"/>
        ${wheel(66, 148, 22, a)}
        ${wheel(234, 148, 22, a)}
      `;
      break;

    default:
      body = `
        <rect x="40" y="90" width="220" height="50" rx="16" fill="${p}" stroke="${stroke}" stroke-width="3.5"/>
        ${wheel(84, 146, 22)}
        ${wheel(216, 146, 22)}
      `;
  }

  return `
    <svg viewBox="0 0 300 185" class="car-svg ${sizeClass}" aria-label="${car.name}">
      <!-- Ground shadow -->
      <ellipse cx="150" cy="168" rx="115" ry="9" fill="rgba(15, 23, 42, 0.12)"/>
      ${body}
    </svg>
  `;
}
