import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('play-store-assets');
const TMP_DIR = path.resolve('.tmp-play-assets');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(TMP_DIR, { recursive: true });

// Fonts installed in container
const SERIF_BOLD = '/usr/share/fonts/truetype/noto/NotoSerif-Bold.ttf';
const SERIF_REG = '/usr/share/fonts/truetype/noto/NotoSerif-Regular.ttf';
const SANS_BOLD = '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf';
const SANS_REG = '/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf';

// Generated & local brand images
const IMG = {
  icon: 'public/logo.png',
  feature: 'src/assets/images/play_feature_spread_1798275573631.jpg',
  dal: 'src/assets/images/play_dal_makhani_1798275574680.jpg',
  street: 'src/assets/images/play_street_food_1798275574418.jpg',
  biryani: 'src/assets/images/play_biryani_hero_1798275575137.jpg',
  cooking: 'src/assets/images/play_claypot_cooking_1798275575084.jpg',
  gulab: 'src/assets/images/gulab_jamun_1798123516526.jpg',
  paneer: 'src/assets/images/paneer_butter_masala_1798123514201.jpg',
  dosa: 'src/assets/images/masala_dosa_1798123515204.jpg',
  spices: 'src/assets/images/spices_banner_1798123516637.jpg',
};

// Brand palette
const C = {
  cream: '#FFF8F0',
  canvas: '#F7F4EE',
  beige: '#F5EBD8',
  beigeDeep: '#EADBC2',
  white: '#FFFFFF',
  ink: '#1E211E',
  muted: '#5C615C',
  green: '#1F5E3B',
  greenSoft: '#E8F1EB',
  terra: '#A9411A',
  terraSoft: '#F9EBE4',
  gold: '#D4AF37',
  border: '#E5DDD0',
  phoneBody: '#1B1D1B',
  phoneEdge: '#3D423D',
};

function magick(args) {
  execFileSync('convert', args, { stdio: 'inherit' });
}

function roundedPhoto(srcPath, w, h, radius, outPath, gravity = 'Center') {
  const mask = path.join(TMP_DIR, `mask_${w}x${h}_r${radius}.png`);
  if (!fs.existsSync(mask)) {
    magick([
      '-size', `${w}x${h}`, 'xc:none',
      '-fill', 'white',
      '-draw', `roundrectangle 0,0 ${w - 1},${h - 1} ${radius},${radius}`,
      mask,
    ]);
  }
  magick([
    srcPath,
    '-resize', `${w}x${h}^`,
    '-gravity', gravity,
    '-extent', `${w}x${h}`,
    '-alpha', 'set',
    mask,
    '-compose', 'DstIn',
    '-composite',
    outPath,
  ]);
  return outPath;
}

function resizeLogo(size, outPath) {
  magick([
    IMG.icon,
    '-resize', `${size}x${size}`,
    '-gravity', 'Center',
    '-background', 'none',
    '-extent', `${size}x${size}`,
    outPath,
  ]);
  return outPath;
}

function buildAppIcon() {
  const out = path.join(OUT_DIR, '01-app-icon-512x512.png');
  // Place exact real logo centered on matching warm cream (#FCF9F1), zero transparency
  magick([
    '-size', '512x512', 'xc:#FCF9F1',
    '(', IMG.icon, '-resize', '468x468', ')',
    '-gravity', 'Center',
    '-compose', 'Over',
    '-composite',
    '-background', '#FCF9F1',
    '-alpha', 'remove',
    '-alpha', 'off',
    out,
  ]);
  console.log('Generated:', out);
}

function buildFeatureGraphic() {
  const out = path.join(OUT_DIR, '02-feature-graphic-1024x500.png');
  const logoBadge = resizeLogo(110, path.join(TMP_DIR, 'feat_real_logo.png'));

  magick([
    IMG.feature,
    '-resize', '1024x500^',
    '-gravity', 'East',
    '-extent', '1024x500',
    // Smooth warm left scrim so typography reads crisply on every device
    '(', '-size', '460x500', 'gradient:#FFF8F0-#F5EBD8', '-rotate', '-90', '-resize', '460x500!', ')',
    '-gravity', 'West', '-geometry', '+0+0', '-compose', 'Over', '-composite',
    // Soft feather blend at x=450..560 so transition melts naturally into wood
    '(', '-size', '110x500', 'xc:#F5EBD8', '-alpha', 'set',
         '-channel', 'A', '-evaluate', 'set', '0%',
         '(', '-size', '110x500', 'gradient:white-black', '-rotate', '-90', '-resize', '110x500!', ')',
         '-compose', 'CopyOpacity', '-composite',
    ')',
    '-gravity', 'NorthWest', '-geometry', '+450+0', '-compose', 'Over', '-composite',
    // Subtle top gold accent strip
    '-fill', C.gold, '-draw', 'rectangle 0,0 1024,5',
    // Real ALL MATKA logo prominently placed on the left
    logoBadge, '-gravity', 'NorthWest', '-geometry', '+54+48', '-compose', 'Over', '-composite',
    // Eyebrow beside real logo
    '-stroke', 'none',
    '-font', SANS_BOLD, '-pointsize', '15', '-fill', C.green,
    '-gravity', 'NorthWest', '-annotate', '+180+82', 'AUTHENTIC INDIAN',
    '-font', SANS_BOLD, '-pointsize', '15', '-fill', C.terra,
    '-gravity', 'NorthWest', '-annotate', '+180+104', 'CLAY-POT KITCHEN',
    // Bold main title (2 stacked lines)
    '-font', SERIF_BOLD, '-pointsize', '54', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+56+182', 'ALL MATKA',
    '-font', SERIF_BOLD, '-pointsize', '54', '-fill', C.terra,
    '-gravity', 'NorthWest', '-annotate', '+56+242', 'RECIPE',
    // Golden divider line
    '-fill', C.gold, '-draw', 'roundrectangle 58,318 128,323 2,2',
    // Tagline
    '-font', SANS_REG, '-pointsize', '21', '-fill', '#464A46',
    '-gravity', 'NorthWest', '-annotate', '+58+338', 'Authentic Clay-Pot Recipes',
    '-annotate', '+58+366', 'at Home',
    // Clean bottom highlight row
    '-fill', C.green, '-draw', 'roundrectangle 58,418 228,454 18,18',
    '-font', SANS_BOLD, '-pointsize', '14', '-fill', C.white,
    '-gravity', 'NorthWest', '-annotate', '+78+430', '1,000+ RECIPES',
    '-font', SANS_BOLD, '-pointsize', '14', '-fill', C.muted,
    '-gravity', 'NorthWest', '-annotate', '+244+430', 'Veg  ·  Non-Veg  ·  Offline',
    '-alpha', 'off',
    out,
  ]);
  console.log('Generated:', out);
}

// Helper: build a reusable rounded phone screen canvas (776 x 1516)
function buildPhoneShellBase(screenPng, filename, headline, subtitle, activeNav = null) {
  const out = path.join(OUT_DIR, filename);
  const bg = path.join(TMP_DIR, `bg_${filename}`);
  const screenMasked = path.join(TMP_DIR, `scr_m_${filename}`);
  const phoneMask = path.join(TMP_DIR, 'phone_screen_mask.png');
  const shadowPng = path.join(TMP_DIR, 'phone_shadow.png');

  if (!fs.existsSync(phoneMask)) {
    magick([
      '-size', '776x1516', 'xc:none',
      '-fill', 'white',
      '-draw', 'roundrectangle 0,0 775,1515 38,38',
      phoneMask,
    ]);
  }
  if (!fs.existsSync(shadowPng)) {
    magick([
      '-size', '900x1640', 'xc:none',
      '-fill', 'rgba(46,32,20,0.22)',
      '-draw', 'roundrectangle 40,40 859,1599 62,62',
      '-blur', '0x22',
      shadowPng,
    ]);
  }

  // Mask screen to rounded corners
  magick([
    screenPng,
    '-resize', '776x1516!',
    '-alpha', 'set',
    phoneMask,
    '-compose', 'DstIn',
    '-composite',
    screenMasked,
  ]);

  const topLogo = resizeLogo(54, path.join(TMP_DIR, 'top_real_logo.png'));

  // Decorative background canvas (1080 x 1920)
  const cmd = [
    '-size', '1080x1920', `gradient:${C.cream}-${C.beige}`,
    // Subtle decorative terracotta/gold warm circles
    '-fill', 'rgba(212,175,55,0.10)', '-draw', 'circle 1020,160 1020,420',
    '-fill', 'rgba(169,65,26,0.06)', '-draw', 'circle 60,1680 60,1980',
    '-fill', 'rgba(31,94,59,0.06)', '-draw', 'circle 980,1420 980,1660',
    // Top eyebrow with REAL ALL MATKA logo on EVERY screenshot
    topLogo, '-gravity', 'NorthWest', '-geometry', '+392+46', '-compose', 'Over', '-composite',
    '-font', SANS_BOLD, '-pointsize', '21', '-fill', C.green,
    '-gravity', 'NorthWest', '-annotate', '+458+62', 'ALL MATKA RECIPE',
    // Main Headline
    '-font', SERIF_BOLD, '-pointsize', '60', '-fill', C.ink,
    '-gravity', 'North', '-annotate', '+0+122', headline,
    // Subtitle
    '-font', SANS_REG, '-pointsize', '27', '-fill', C.muted,
    '-gravity', 'North', '-annotate', '+0+208', subtitle,
    // Soft shadow behind phone
    shadowPng, '-gravity', 'NorthWest', '-geometry', '+90+296', '-compose', 'Over', '-composite',
    // Phone outer metallic bezel + dark body
    '-fill', C.phoneEdge, '-draw', 'roundrectangle 126,306 953,1873 56,56',
    '-fill', C.phoneBody, '-draw', 'roundrectangle 130,310 949,1869 52,52',
    // Volume/power buttons hints
    '-fill', '#2A2D2A', '-draw', 'roundrectangle 952,520 959,610 3,3',
    '-fill', '#2A2D2A', '-draw', 'roundrectangle 952,650 959,785 3,3',
    // Composite masked screen
    screenMasked, '-gravity', 'NorthWest', '-geometry', '+152+332', '-compose', 'Over', '-composite',
    // Punch-hole selfie camera
    '-fill', '#0D0E0D', '-draw', 'circle 540,362 540,372',
    '-fill', '#28303A', '-draw', 'circle 540,362 540,366',
    '-alpha', 'off',
    out,
  ];
  magick(cmd);
  console.log('Generated:', out, activeNav ? `(nav: ${activeNav})` : '');
}

// Helper: common top status bar + app header draw instructions for a 776x1516 screen
function statusBarArgs() {
  return [
    '-font', SANS_BOLD, '-pointsize', '18', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+36+22', '9:41',
    // Signal bars
    '-fill', C.ink,
    '-draw', 'rectangle 664,34 670,40',
    '-draw', 'rectangle 673,30 679,40',
    '-draw', 'rectangle 682,26 688,40',
    // Battery icon
    '-fill', 'none', '-stroke', C.ink, '-strokewidth', '2',
    '-draw', 'roundrectangle 702,26 734,40 3,3',
    '-fill', C.ink, '-stroke', 'none',
    '-draw', 'rectangle 705,29 728,37',
    '-draw', 'rectangle 735,30 738,36',
  ];
}

// Crisp vector heart using SVG cubic Bezier path (works offline without Unicode font glyphs)
function drawHeart(cx, cy, s, fillColor, strokeColor = 'none', strokeWidth = 2.5) {
  const pathStr =
    `M ${cx},${cy + s * 0.9} ` +
    `C ${cx - s * 1.45},${cy + s * 0.05} ${cx - s * 1.15},${cy - s * 1.1} ${cx},${cy - s * 0.35} ` +
    `C ${cx + s * 1.15},${cy - s * 1.1} ${cx + s * 1.45},${cy + s * 0.05} ${cx},${cy + s * 0.9} Z`;
  return [
    '-fill', fillColor,
    '-stroke', strokeColor,
    '-strokewidth', String(strokeWidth),
    '-draw', `path '${pathStr}'`,
    '-stroke', 'none',
  ];
}

function appHeaderArgs(iconSmall) {
  return [
    iconSmall, '-gravity', 'NorthWest', '-geometry', '+28+65', '-compose', 'Over', '-composite',
    '-font', SERIF_BOLD, '-pointsize', '30', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+90+76', 'ALL MATKA',
    // Search circle button
    '-fill', '#EFEAE0', '-draw', 'circle 664,94 664,118',
    '-fill', 'none', '-stroke', C.ink, '-strokewidth', '2.5',
    '-draw', 'circle 662,92 662,100',
    '-draw', 'line 668,98 674,104',
    // Heart circle button
    '-fill', '#EFEAE0', '-stroke', 'none', '-draw', 'circle 724,94 724,118',
    ...drawHeart(724, 96, 11, C.terra, C.terra, 1.5),
    // Divider
    '-stroke', C.border, '-strokewidth', '1.5',
    '-draw', 'line 0,136 776,136',
    '-stroke', 'none',
  ];
}

function bottomNavArgs(activeTab) {
  const tabs = [
    { label: 'Home', x: 97 },
    { label: 'Explore', x: 291 },
    { label: 'Saved', x: 485 },
    { label: 'Profile', x: 679 },
  ];
  const args = [
    '-fill', C.white, '-draw', 'rectangle 0,1404 776,1516',
    '-stroke', C.border, '-strokewidth', '1.5', '-draw', 'line 0,1404 776,1404',
    '-stroke', 'none',
  ];
  for (const t of tabs) {
    const active = t.label === activeTab;
    const col = active ? C.green : '#7A7E7A';
    if (active) {
      args.push('-fill', C.green, '-draw', `roundrectangle ${t.x - 32},1404 ${t.x + 32},1410 3,3`);
    }
    // Simple crisp geometric icon per tab
    if (t.label === 'Home') {
      args.push('-fill', 'none', '-stroke', col, '-strokewidth', '3',
        '-draw', `polyline ${t.x - 14},1438 ${t.x},1424 ${t.x + 14},1438`,
        '-draw', `rectangle ${t.x - 10},1436 ${t.x + 10},1452`);
    } else if (t.label === 'Explore') {
      args.push('-fill', 'none', '-stroke', col, '-strokewidth', '3',
        '-draw', `circle ${t.x},1438 ${t.x},1452`,
        '-fill', col, '-stroke', 'none',
        '-draw', `polygon ${t.x - 4},1438 ${t.x + 6},1432 ${t.x + 2},1444`);
    } else if (t.label === 'Saved') {
      args.push(...drawHeart(t.x, 1441, 13, active ? col : 'none', col, 3));
    } else {
      args.push('-fill', 'none', '-stroke', col, '-strokewidth', '3',
        '-draw', `circle ${t.x},1431 ${t.x},1439`,
        '-draw', `arc ${t.x - 14},1441 ${t.x + 14},1462 180,360`);
    }
    args.push('-stroke', 'none', '-font', active ? SANS_BOLD : SANS_REG, '-pointsize', '18', '-fill', col,
      '-gravity', 'NorthWest', '-annotate', `+${t.x - (t.label.length * 4.7)}+1464`, t.label);
  }
  return args;
}

function drawVegDot(x, y, isVeg = true) {
  const col = isVeg ? C.green : C.terra;
  return [
    '-fill', C.white, '-stroke', col, '-strokewidth', '2.5',
    '-draw', `roundrectangle ${x},${y} ${x + 24},${y + 24} 4,4`,
    '-fill', col, '-stroke', 'none',
    '-draw', `circle ${x + 12},${y + 12} ${x + 12},${y + 18}`,
  ];
}

// ------------------------------------------------------------
// SCREENSHOT 1: Home / Featured
// ------------------------------------------------------------
function buildScreen1() {
  const iconSmall = resizeLogo(52, path.join(TMP_DIR, 'hdr_real_logo.png'));
  const gulabHero = roundedPhoto(IMG.gulab, 668, 420, 22, path.join(TMP_DIR, 's1_gulab.png'));
  const paneerSm = roundedPhoto(IMG.paneer, 326, 200, 18, path.join(TMP_DIR, 's1_paneer.png'));
  const dalSm = roundedPhoto(IMG.dal, 326, 200, 18, path.join(TMP_DIR, 's1_dal.png'));
  const scr = path.join(TMP_DIR, 'screen_01.png');

  magick([
    '-size', '776x1516', `xc:${C.canvas}`,
    ...statusBarArgs(),
    ...appHeaderArgs(iconSmall),
    // Compact Categories dropdown
    '-fill', C.white, '-stroke', '#DED6C8', '-strokewidth', '1.8',
    '-draw', 'roundrectangle 32,166 248,224 14,14',
    '-stroke', 'none', '-font', SANS_BOLD, '-pointsize', '22', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+58+182', 'Categories',
    '-fill', 'none', '-stroke', C.muted, '-strokewidth', '2.8',
    '-draw', 'polyline 204,191 213,200 222,191',
    '-stroke', 'none',
    // Section Title
    '-font', SERIF_BOLD, '-pointsize', '34', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+32+258', 'Featured Recipes',
    '-font', SANS_BOLD, '-pointsize', '20', '-fill', C.green,
    '-gravity', 'NorthWest', '-annotate', '+658+268', 'See all',
    // Hero Featured Card (Gulab Jamun)
    '-fill', 'rgba(30,33,30,0.08)', '-draw', 'roundrectangle 34,322 746,938 28,28',
    '-fill', C.white, '-stroke', 'none', '-draw', 'roundrectangle 32,316 744,932 28,28',
    gulabHero, '-gravity', 'NorthWest', '-geometry', '+54+338', '-compose', 'Over', '-composite',
    // Heart badge on hero card
    '-fill', 'rgba(255,255,255,0.94)', '-draw', 'circle 676,380 676,408',
    ...drawHeart(676, 382, 13, C.terra, C.terra, 1.5),
    // Veg mark + metadata
    ...drawVegDot(56, 782, true),
    '-font', SANS_BOLD, '-pointsize', '20', '-fill', C.green,
    '-gravity', 'NorthWest', '-annotate', '+92+782', 'INDIAN  ·  DESSERT  ·  45 MIN',
    '-font', SERIF_BOLD, '-pointsize', '34', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+56+824', 'Classic Matka Gulab Jamun',
    '-font', SANS_REG, '-pointsize', '21', '-fill', C.muted,
    '-gravity', 'NorthWest', '-annotate', '+56+874', 'Soft golden dumplings soaked in warm cardamom syrup',
    // Carousel dots
    '-fill', C.green, '-draw', 'roundrectangle 348,956 392,968 6,6',
    '-fill', '#D5CCC0', '-draw', 'circle 412,962 412,968',
    '-fill', '#D5CCC0', '-draw', 'circle 434,962 434,968',
    // Under 30 Minutes section
    '-font', SERIF_BOLD, '-pointsize', '32', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+32+1002', 'Under 30 Minutes',
    // Two cards side by side
    '-fill', C.white, '-draw', 'roundrectangle 32,1058 378,1368 22,22',
    paneerSm, '-gravity', 'NorthWest', '-geometry', '+42+1068', '-compose', 'Over', '-composite',
    ...drawVegDot(48, 1284, true),
    '-font', SERIF_BOLD, '-pointsize', '24', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+82+1282', 'Handi Paneer',
    '-font', SANS_REG, '-pointsize', '18', '-fill', C.muted,
    '-gravity', 'NorthWest', '-annotate', '+48+1324', '25 min  ·  Easy',

    '-fill', C.white, '-draw', 'roundrectangle 398,1058 744,1368 22,22',
    dalSm, '-gravity', 'NorthWest', '-geometry', '+408+1068', '-compose', 'Over', '-composite',
    ...drawVegDot(414, 1284, true),
    '-font', SERIF_BOLD, '-pointsize', '24', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+448+1282', 'Dal Makhani',
    '-font', SANS_REG, '-pointsize', '18', '-fill', C.muted,
    '-gravity', 'NorthWest', '-annotate', '+414+1324', '30 min  ·  Medium',
    ...bottomNavArgs('Home'),
    scr,
  ]);

  buildPhoneShellBase(
    scr,
    'screenshot-01-home-1080x1920.png',
    'Authentic Matka Recipes',
    'Discover traditional clay-pot dishes with modern guidance',
    'Home'
  );
}

// ------------------------------------------------------------
// SCREENSHOT 2: Explore / Categories
// ------------------------------------------------------------
function buildScreen2() {
  const iconSmall = resizeLogo(52, path.join(TMP_DIR, 'hdr_real_logo.png'));
  const c1 = roundedPhoto(IMG.paneer, 340, 260, 20, path.join(TMP_DIR, 's2_c1.png'));
  const c2 = roundedPhoto(IMG.biryani, 340, 260, 20, path.join(TMP_DIR, 's2_c2.png'));
  const c3 = roundedPhoto(IMG.gulab, 340, 260, 20, path.join(TMP_DIR, 's2_c3.png'));
  const c4 = roundedPhoto(IMG.street, 340, 260, 20, path.join(TMP_DIR, 's2_c4.png'));
  const c5 = roundedPhoto(IMG.dal, 712, 220, 22, path.join(TMP_DIR, 's2_c5.png'));
  const scr = path.join(TMP_DIR, 'screen_02.png');

  magick([
    '-size', '776x1516', `xc:${C.canvas}`,
    ...statusBarArgs(),
    ...appHeaderArgs(iconSmall),
    '-font', SERIF_BOLD, '-pointsize', '36', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+32+168', 'Browse Categories',
    '-font', SANS_REG, '-pointsize', '21', '-fill', C.muted,
    '-gravity', 'NorthWest', '-annotate', '+32+218', 'Curated Indian & global collections',
    // Row 1
    '-fill', C.white, '-draw', 'roundrectangle 32,272 372,626 24,24',
    c1, '-gravity', 'NorthWest', '-geometry', '+32+272', '-compose', 'Over', '-composite',
    '-font', SERIF_BOLD, '-pointsize', '27', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+54+548', 'Handi Curries',
    '-font', SANS_BOLD, '-pointsize', '18', '-fill', C.green,
    '-gravity', 'NorthWest', '-annotate', '+54+586', '142 recipes',

    '-fill', C.white, '-draw', 'roundrectangle 404,272 744,626 24,24',
    c2, '-gravity', 'NorthWest', '-geometry', '+404+272', '-compose', 'Over', '-composite',
    '-font', SERIF_BOLD, '-pointsize', '27', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+426+548', 'Matka Biryani',
    '-font', SANS_BOLD, '-pointsize', '18', '-fill', C.green,
    '-gravity', 'NorthWest', '-annotate', '+426+586', '68 recipes',

    // Row 2
    '-fill', C.white, '-draw', 'roundrectangle 32,658 372,1012 24,24',
    c3, '-gravity', 'NorthWest', '-geometry', '+32+658', '-compose', 'Over', '-composite',
    '-font', SERIF_BOLD, '-pointsize', '27', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+54+934', 'Desserts',
    '-font', SANS_BOLD, '-pointsize', '18', '-fill', C.green,
    '-gravity', 'NorthWest', '-annotate', '+54+972', '118 recipes',

    '-fill', C.white, '-draw', 'roundrectangle 404,658 744,1012 24,24',
    c4, '-gravity', 'NorthWest', '-geometry', '+404+658', '-compose', 'Over', '-composite',
    '-font', SERIF_BOLD, '-pointsize', '27', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+426+934', 'Street Food',
    '-font', SANS_BOLD, '-pointsize', '18', '-fill', C.green,
    '-gravity', 'NorthWest', '-annotate', '+426+972', '94 recipes',

    // Wide featured collection card
    '-fill', C.white, '-draw', 'roundrectangle 32,1044 744,1360 24,24',
    c5, '-gravity', 'NorthWest', '-geometry', '+32+1044', '-compose', 'Over', '-composite',
    '-font', SERIF_BOLD, '-pointsize', '28', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+56+1282', 'Slow-Cooked Dals & Staples',
    '-font', SANS_BOLD, '-pointsize', '18', '-fill', C.terra,
    '-gravity', 'NorthWest', '-annotate', '+56+1322', '86 traditional recipes  ·  Vegetarian',
    ...bottomNavArgs('Explore'),
    scr,
  ]);

  buildPhoneShellBase(
    scr,
    'screenshot-02-explore-1080x1920.png',
    'Explore Indian Cuisines',
    'Handi curries, matka biryanis, desserts & street food',
    'Explore'
  );
}

// ------------------------------------------------------------
// SCREENSHOT 3: Recipe Detail (Matka Biryani)
// ------------------------------------------------------------
function buildScreen3() {
  const hero = roundedPhoto(IMG.biryani, 712, 460, 26, path.join(TMP_DIR, 's3_hero.png'));
  const scr = path.join(TMP_DIR, 'screen_03.png');

  magick([
    '-size', '776x1516', `xc:${C.canvas}`,
    ...statusBarArgs(),
    // Hero image
    hero, '-gravity', 'NorthWest', '-geometry', '+32+64', '-compose', 'Over', '-composite',
    // Floating back & save buttons on hero
    '-fill', 'rgba(255,255,255,0.92)', '-draw', 'circle 82,114 82,142',
    '-fill', 'none', '-stroke', C.ink, '-strokewidth', '3',
    '-draw', 'polyline 88,104 76,114 88,124',
    '-fill', 'rgba(255,255,255,0.94)', '-stroke', 'none', '-draw', 'circle 694,114 694,142',
    ...drawHeart(694, 116, 13, C.terra, C.terra, 1.5),
    // Title & meta
    ...drawVegDot(34, 558, false),
    '-font', SANS_BOLD, '-pointsize', '20', '-fill', C.terra,
    '-gravity', 'NorthWest', '-annotate', '+70+558', 'INDIAN  ·  CLAY-POT SPECIAL',
    '-font', SERIF_BOLD, '-pointsize', '40', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+34+596', 'Hyderabadi Matka Biryani',
    '-font', SANS_REG, '-pointsize', '21', '-fill', C.muted,
    '-gravity', 'NorthWest', '-annotate', '+34+652', 'Aromatic saffron rice sealed & dum-cooked in clay',
    // Meta chips row (4 clean tiles)
    '-fill', C.white, '-draw', 'roundrectangle 32,704 198,790 16,16',
    '-font', SANS_REG, '-pointsize', '16', '-fill', C.muted, '-gravity', 'NorthWest', '-annotate', '+60+718', 'PREP TIME',
    '-font', SANS_BOLD, '-pointsize', '24', '-fill', C.ink, '-gravity', 'NorthWest', '-annotate', '+64+744', '30 min',

    '-fill', C.white, '-draw', 'roundrectangle 212,704 378,790 16,16',
    '-font', SANS_REG, '-pointsize', '16', '-fill', C.muted, '-gravity', 'NorthWest', '-annotate', '+242+718', 'COOK TIME',
    '-font', SANS_BOLD, '-pointsize', '24', '-fill', C.ink, '-gravity', 'NorthWest', '-annotate', '+244+744', '55 min',

    '-fill', C.beige, '-draw', 'roundrectangle 392,704 558,790 16,16',
    '-font', SANS_REG, '-pointsize', '16', '-fill', C.muted, '-gravity', 'NorthWest', '-annotate', '+422+718', 'DIFFICULTY',
    '-font', SANS_BOLD, '-pointsize', '24', '-fill', C.terra, '-gravity', 'NorthWest', '-annotate', '+424+744', 'Medium',

    '-fill', C.white, '-draw', 'roundrectangle 572,704 744,790 16,16',
    '-font', SANS_REG, '-pointsize', '16', '-fill', C.muted, '-gravity', 'NorthWest', '-annotate', '+612+718', 'SERVINGS',
    '-font', SANS_BOLD, '-pointsize', '24', '-fill', C.ink, '-gravity', 'NorthWest', '-annotate', '+624+744', '4',
    // CTA Buttons
    '-fill', C.green, '-draw', 'roundrectangle 32,818 424,884 18,18',
    '-fill', C.white, '-draw', 'polygon 122,841 122,861 138,851',
    '-font', SANS_BOLD, '-pointsize', '22', '-fill', C.white, '-gravity', 'NorthWest', '-annotate', '+152+838', 'Start Cook Mode',
    '-fill', C.white, '-stroke', C.green, '-strokewidth', '2',
    '-draw', 'roundrectangle 442,818 744,884 18,18',
    '-stroke', 'none', '-font', SANS_BOLD, '-pointsize', '21', '-fill', C.green,
    '-gravity', 'NorthWest', '-annotate', '+498+838', '+  Shopping List',
    // Ingredients Card
    '-fill', C.white, '-draw', 'roundrectangle 32,916 744,1468 24,24',
    '-font', SERIF_BOLD, '-pointsize', '30', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+60+946', 'Ingredients',
    '-font', SANS_BOLD, '-pointsize', '19', '-fill', C.green,
    '-gravity', 'NorthWest', '-annotate', '+574+954', 'Scaled: 4',
    // Ingredient rows with crisp hairlines
    ...buildIngredientRows([
      ['2 cups', 'Aged Basmati Rice, soaked 30 min'],
      ['500 g', 'Chicken thighs, spiced yogurt marinade'],
      ['1 cup', 'Golden crispy fried onions (birista)'],
      ['1 pinch', 'Saffron strands in warm milk'],
      ['½ cup', 'Fresh mint & coriander leaves'],
      ['2 tbsp', 'Pure cow ghee & whole spices'],
    ], 1010, 72),
    scr,
  ]);

  buildPhoneShellBase(
    scr,
    'screenshot-03-detail-1080x1920.png',
    'Step-by-Step Cooking Guides',
    'Prep time, difficulty badge & complete ingredient lists'
  );
}

function buildIngredientRows(items, startY, stepY) {
  const args = [];
  items.forEach(([qty, name], i) => {
    const y = startY + i * stepY;
    args.push(
      '-stroke', '#EFEAE0', '-strokewidth', '1.5',
      '-draw', `line 60,${y - 16} 716,${y - 16}`,
      '-stroke', 'none',
      '-fill', C.greenSoft, '-draw', `circle 78,${y + 20} 78,${y + 34}`,
      '-fill', C.green, '-draw', `circle 78,${y + 20} 78,${y + 25}`,
      '-font', SANS_BOLD, '-pointsize', '22', '-fill', C.ink,
      '-gravity', 'NorthWest', '-annotate', `+110+${y + 6}`, qty,
      '-font', SANS_REG, '-pointsize', '22', '-fill', '#464A46',
      '-gravity', 'NorthWest', '-annotate', `+218+${y + 6}`, name
    );
  });
  return args;
}

// ------------------------------------------------------------
// SCREENSHOT 4: Search & Filter
// ------------------------------------------------------------
function buildScreen4() {
  const iconSmall = resizeLogo(52, path.join(TMP_DIR, 'hdr_real_logo.png'));
  const r1 = roundedPhoto(IMG.paneer, 340, 224, 18, path.join(TMP_DIR, 's4_r1.png'));
  const r2 = roundedPhoto(IMG.dal, 340, 224, 18, path.join(TMP_DIR, 's4_r2.png'));
  const r3 = roundedPhoto(IMG.street, 340, 224, 18, path.join(TMP_DIR, 's4_r3.png'));
  const r4 = roundedPhoto(IMG.dosa, 340, 224, 18, path.join(TMP_DIR, 's4_r4.png'));
  const scr = path.join(TMP_DIR, 'screen_04.png');

  magick([
    '-size', '776x1516', `xc:${C.canvas}`,
    ...statusBarArgs(),
    ...appHeaderArgs(iconSmall),
    // Search Bar
    '-fill', C.white, '-stroke', C.green, '-strokewidth', '2.5',
    '-draw', 'roundrectangle 32,168 744,242 20,20',
    '-fill', 'none', '-stroke', C.green, '-strokewidth', '3',
    '-draw', 'circle 74,202 74,213',
    '-draw', 'line 82,210 90,218',
    '-stroke', 'none', '-font', SANS_REG, '-pointsize', '24', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+114+190', 'paneer, dal, chaat...',
    // Clear X
    '-fill', '#EFEAE0', '-draw', 'circle 702,205 702,223',
    '-font', SANS_BOLD, '-pointsize', '20', '-fill', C.muted,
    '-gravity', 'NorthWest', '-annotate', '+695+192', '×',
    // Filter Chips
    '-fill', C.green, '-draw', 'roundrectangle 32,272 152,326 27,27',
    '-font', SANS_BOLD, '-pointsize', '21', '-fill', C.white, '-gravity', 'NorthWest', '-annotate', '+70+285', 'Veg',

    '-fill', C.white, '-stroke', C.border, '-strokewidth', '1.8',
    '-draw', 'roundrectangle 170,272 328,326 27,27',
    '-stroke', 'none', '-font', SANS_BOLD, '-pointsize', '21', '-fill', C.ink, '-gravity', 'NorthWest', '-annotate', '+204+285', 'Dessert',

    '-fill', C.white, '-stroke', C.border, '-strokewidth', '1.8',
    '-draw', 'roundrectangle 346,272 504,326 27,27',
    '-stroke', 'none', '-font', SANS_BOLD, '-pointsize', '21', '-fill', C.ink, '-gravity', 'NorthWest', '-annotate', '+384+285', '30 min',

    '-fill', C.white, '-stroke', C.border, '-strokewidth', '1.8',
    '-draw', 'roundrectangle 522,272 666,326 27,27',
    '-stroke', 'none', '-font', SANS_BOLD, '-pointsize', '21', '-fill', C.ink, '-gravity', 'NorthWest', '-annotate', '+568+285', 'Easy',

    // Result count
    '-font', SANS_BOLD, '-pointsize', '20', '-fill', C.muted,
    '-gravity', 'NorthWest', '-annotate', '+34+362', 'Showing 42 vegetarian recipes',

    // 2x2 Results
    '-fill', C.white, '-draw', 'roundrectangle 32,412 372,760 22,22',
    r1, '-gravity', 'NorthWest', '-geometry', '+32+412', '-compose', 'Over', '-composite',
    ...drawVegDot(48, 654, true),
    '-font', SERIF_BOLD, '-pointsize', '25', '-fill', C.ink, '-gravity', 'NorthWest', '-annotate', '+82+652', 'Handi Paneer',
    '-font', SANS_REG, '-pointsize', '18', '-fill', C.muted, '-gravity', 'NorthWest', '-annotate', '+48+698', '30 min  ·  Indian  ·  Easy',

    '-fill', C.white, '-draw', 'roundrectangle 404,412 744,760 22,22',
    r2, '-gravity', 'NorthWest', '-geometry', '+404+412', '-compose', 'Over', '-composite',
    ...drawVegDot(420, 654, true),
    '-font', SERIF_BOLD, '-pointsize', '25', '-fill', C.ink, '-gravity', 'NorthWest', '-annotate', '+454+652', 'Dal Makhani',
    '-font', SANS_REG, '-pointsize', '18', '-fill', C.muted, '-gravity', 'NorthWest', '-annotate', '+420+698', '45 min  ·  Indian  ·  Medium',

    '-fill', C.white, '-draw', 'roundrectangle 32,792 372,1140 22,22',
    r3, '-gravity', 'NorthWest', '-geometry', '+32+792', '-compose', 'Over', '-composite',
    ...drawVegDot(48, 1034, true),
    '-font', SERIF_BOLD, '-pointsize', '25', '-fill', C.ink, '-gravity', 'NorthWest', '-annotate', '+82+1032', 'Samosa Chaat',
    '-font', SANS_REG, '-pointsize', '18', '-fill', C.muted, '-gravity', 'NorthWest', '-annotate', '+48+1078', '25 min  ·  Street Food',

    '-fill', C.white, '-draw', 'roundrectangle 404,792 744,1140 22,22',
    r4, '-gravity', 'NorthWest', '-geometry', '+404+792', '-compose', 'Over', '-composite',
    ...drawVegDot(420, 1034, true),
    '-font', SERIF_BOLD, '-pointsize', '25', '-fill', C.ink, '-gravity', 'NorthWest', '-annotate', '+454+1032', 'Masala Dosa',
    '-font', SANS_REG, '-pointsize', '18', '-fill', C.muted, '-gravity', 'NorthWest', '-annotate', '+420+1078', '35 min  ·  Breakfast',

    // Bottom helpful strip
    '-fill', C.greenSoft, '-draw', 'roundrectangle 32,1184 744,1296 20,20',
    '-font', SANS_BOLD, '-pointsize', '22', '-fill', C.green, '-gravity', 'NorthWest', '-annotate', '+62+1212', 'Instant Offline Search',
    '-font', SANS_REG, '-pointsize', '19', '-fill', '#3D5446', '-gravity', 'NorthWest', '-annotate', '+62+1248', 'Search by ingredient, cuisine, or time — no internet needed',

    ...bottomNavArgs('Explore'),
    scr,
  ]);

  buildPhoneShellBase(
    scr,
    'screenshot-04-search-1080x1920.png',
    'Find Any Dish in Seconds',
    'Quick filter chips for Veg, Dessert, 30 min & Easy meals',
    'Explore'
  );
}

// ------------------------------------------------------------
// SCREENSHOT 5: Saved / Favourites
// ------------------------------------------------------------
function buildScreen5() {
  const iconSmall = resizeLogo(52, path.join(TMP_DIR, 'hdr_real_logo.png'));
  const s1 = roundedPhoto(IMG.biryani, 340, 232, 18, path.join(TMP_DIR, 's5_1.png'));
  const s2 = roundedPhoto(IMG.gulab, 340, 232, 18, path.join(TMP_DIR, 's5_2.png'));
  const s3 = roundedPhoto(IMG.dal, 340, 232, 18, path.join(TMP_DIR, 's5_3.png'));
  const s4 = roundedPhoto(IMG.paneer, 340, 232, 18, path.join(TMP_DIR, 's5_4.png'));
  const scr = path.join(TMP_DIR, 'screen_05.png');

  magick([
    '-size', '776x1516', `xc:${C.canvas}`,
    ...statusBarArgs(),
    ...appHeaderArgs(iconSmall),
    '-font', SERIF_BOLD, '-pointsize', '36', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+32+168', 'Your Kitchen Library',
    // Segmented control
    '-fill', '#EFEAE0', '-draw', 'roundrectangle 32,232 744,300 18,18',
    '-fill', C.white, '-draw', 'roundrectangle 40,240 272,292 14,14',
    '-font', SANS_BOLD, '-pointsize', '21', '-fill', C.green, '-gravity', 'NorthWest', '-annotate', '+106+253', 'Saved (4)',
    '-font', SANS_BOLD, '-pointsize', '21', '-fill', C.muted, '-gravity', 'NorthWest', '-annotate', '+350+253', 'Recent',
    '-font', SANS_BOLD, '-pointsize', '21', '-fill', C.muted, '-gravity', 'NorthWest', '-annotate', '+572+253', 'List (8)',

    // 2x2 Saved cards with filled heart icon
    '-fill', C.white, '-draw', 'roundrectangle 32,334 372,684 22,22',
    s1, '-gravity', 'NorthWest', '-geometry', '+32+334', '-compose', 'Over', '-composite',
    '-fill', 'rgba(255,255,255,0.95)', '-draw', 'circle 334,372 334,394',
    ...drawHeart(334, 374, 10, C.green, C.green, 1.5),
    '-font', SERIF_BOLD, '-pointsize', '24', '-fill', C.ink, '-gravity', 'NorthWest', '-annotate', '+50+586', 'Matka Biryani',
    '-font', SANS_REG, '-pointsize', '18', '-fill', C.muted, '-gravity', 'NorthWest', '-annotate', '+50+626', '85 min  ·  Indian',

    '-fill', C.white, '-draw', 'roundrectangle 404,334 744,684 22,22',
    s2, '-gravity', 'NorthWest', '-geometry', '+404+334', '-compose', 'Over', '-composite',
    '-fill', 'rgba(255,255,255,0.95)', '-draw', 'circle 706,372 706,394',
    ...drawHeart(706, 374, 10, C.green, C.green, 1.5),
    '-font', SERIF_BOLD, '-pointsize', '24', '-fill', C.ink, '-gravity', 'NorthWest', '-annotate', '+422+586', 'Gulab Jamun',
    '-font', SANS_REG, '-pointsize', '18', '-fill', C.muted, '-gravity', 'NorthWest', '-annotate', '+422+626', '45 min  ·  Dessert',

    '-fill', C.white, '-draw', 'roundrectangle 32,714 372,1064 22,22',
    s3, '-gravity', 'NorthWest', '-geometry', '+32+714', '-compose', 'Over', '-composite',
    '-fill', 'rgba(255,255,255,0.95)', '-draw', 'circle 334,752 334,774',
    ...drawHeart(334, 754, 10, C.green, C.green, 1.5),
    '-font', SERIF_BOLD, '-pointsize', '24', '-fill', C.ink, '-gravity', 'NorthWest', '-annotate', '+50+966', 'Dal Makhani',
    '-font', SANS_REG, '-pointsize', '18', '-fill', C.muted, '-gravity', 'NorthWest', '-annotate', '+50+1006', '45 min  ·  Veg',

    '-fill', C.white, '-draw', 'roundrectangle 404,714 744,1064 22,22',
    s4, '-gravity', 'NorthWest', '-geometry', '+404+714', '-compose', 'Over', '-composite',
    '-fill', 'rgba(255,255,255,0.95)', '-draw', 'circle 706,752 706,774',
    ...drawHeart(706, 754, 10, C.green, C.green, 1.5),
    '-font', SERIF_BOLD, '-pointsize', '24', '-fill', C.ink, '-gravity', 'NorthWest', '-annotate', '+422+966', 'Handi Paneer',
    '-font', SANS_REG, '-pointsize', '18', '-fill', C.muted, '-gravity', 'NorthWest', '-annotate', '+422+1006', '30 min  ·  Veg',

    // Shopping List preview card
    '-fill', C.white, '-draw', 'roundrectangle 32,1104 744,1346 22,22',
    '-fill', C.terraSoft, '-draw', 'roundrectangle 56,1128 228,1164 12,12',
    '-font', SANS_BOLD, '-pointsize', '17', '-fill', C.terra, '-gravity', 'NorthWest', '-annotate', '+76+1136', 'GROCERY LIST',
    '-font', SERIF_BOLD, '-pointsize', '27', '-fill', C.ink, '-gravity', 'NorthWest', '-annotate', '+56+1182', '8 items grouped by aisle',
    '-font', SANS_REG, '-pointsize', '20', '-fill', C.muted, '-gravity', 'NorthWest', '-annotate', '+56+1228', 'Produce  ·  Spices & Pantry  ·  Dairy  ·  Grains',
    '-fill', C.green, '-draw', 'roundrectangle 56,1274 282,1322 14,14',
    '-font', SANS_BOLD, '-pointsize', '19', '-fill', C.white, '-gravity', 'NorthWest', '-annotate', '+92+1286', 'Open Checklist',

    ...bottomNavArgs('Saved'),
    scr,
  ]);

  buildPhoneShellBase(
    scr,
    'screenshot-05-saved-1080x1920.png',
    'Save Your Favourite Recipes',
    'Bookmark matka dishes & manage aisle-grouped lists',
    'Saved'
  );
}

// ------------------------------------------------------------
// SCREENSHOT 6: Cooking Instructions / Clay-Pot Tips
// ------------------------------------------------------------
function buildScreen6() {
  const hero = roundedPhoto(IMG.cooking, 712, 420, 26, path.join(TMP_DIR, 's6_hero.png'));
  const scr = path.join(TMP_DIR, 'screen_06.png');

  const steps = [
    ['01', 'Warm & Season the Handi', 'Brush the earthen clay pot lightly with ghee and', 'warm gently over low flame before adding spices.'],
    ['02', 'Bloom Whole Spices Slowly', 'Toast cardamom, cinnamon, and star anise until', 'fragrant so essential oils infuse evenly.'],
    ['03', 'Seal Lid for Dum Cooking', 'Cover tightly with the clay lid to trap gentle', 'steam and build rich, authentic earthy flavor.'],
  ];

  const stepArgs = [];
  steps.forEach(([num, title, line1, line2], i) => {
    const y = 636 + i * 224;
    stepArgs.push(
      '-fill', C.white, '-draw', `roundrectangle 32,${y} 744,${y + 196} 24,24`,
      '-fill', C.greenSoft, '-draw', `roundrectangle 58,${y + 28} 128,${y + 98} 18,18`,
      '-font', SERIF_BOLD, '-pointsize', '30', '-fill', C.green,
      '-gravity', 'NorthWest', '-annotate', `+75+${y + 46}`, num,
      '-font', SERIF_BOLD, '-pointsize', '27', '-fill', C.ink,
      '-gravity', 'NorthWest', '-annotate', `+152+${y + 30}`, title,
      '-font', SANS_REG, '-pointsize', '20', '-fill', '#4E524E',
      '-gravity', 'NorthWest', '-annotate', `+152+${y + 78}`, line1,
      '-annotate', `+152+${y + 108}`, line2
    );
  });

  magick([
    '-size', '776x1516', `xc:${C.canvas}`,
    ...statusBarArgs(),
    // Top Cook Mode Header
    '-font', SANS_BOLD, '-pointsize', '18', '-fill', C.green,
    '-gravity', 'NorthWest', '-annotate', '+36+74', 'COOK MODE  ·  SCREEN ON',
    '-font', SERIF_BOLD, '-pointsize', '34', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+36+102', 'Clay-Pot Method',
    '-fill', '#EFEAE0', '-draw', 'circle 716,104 716,130',
    '-font', SANS_BOLD, '-pointsize', '26', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+706+88', '×',
    // Progress bar
    '-fill', '#E5DDD0', '-draw', 'rectangle 32,158 744,166',
    '-fill', C.green, '-draw', 'roundrectangle 32,158 510,166 4,4',
    // Warm cooking photo
    hero, '-gravity', 'NorthWest', '-geometry', '+32+190', '-compose', 'Over', '-composite',
    ...stepArgs,
    // Bottom Timer + Navigation Bar
    '-fill', C.white, '-draw', 'rectangle 0,1338 776,1516',
    '-stroke', C.border, '-strokewidth', '1.5', '-draw', 'line 0,1338 776,1338',
    '-stroke', 'none',
    '-fill', C.greenSoft, '-draw', 'roundrectangle 32,1362 342,1434 18,18',
    // Vector clock icon
    '-fill', 'none', '-stroke', C.green, '-strokewidth', '2.5',
    '-draw', 'circle 66,1398 66,1410',
    '-draw', 'line 66,1398 66,1391',
    '-draw', 'line 66,1398 72,1401',
    '-stroke', 'none',
    '-font', SANS_BOLD, '-pointsize', '22', '-fill', C.green, '-gravity', 'NorthWest', '-annotate', '+90+1385', 'Start 12 min timer',
    '-fill', C.green, '-draw', 'roundrectangle 364,1362 744,1434 18,18',
    '-font', SANS_BOLD, '-pointsize', '24', '-fill', C.white, '-gravity', 'NorthWest', '-annotate', '+478+1384', 'Next Step',
    '-fill', 'none', '-stroke', C.white, '-strokewidth', '3',
    '-draw', 'line 606,1398 628,1398',
    '-draw', 'polyline 620,1390 628,1398 620,1406',
    '-stroke', 'none',
    '-fill', C.muted, '-draw', 'roundrectangle 300,1476 476,1484 4,4',
    scr,
  ]);

  buildPhoneShellBase(
    scr,
    'screenshot-06-steps-1080x1920.png',
    'Easy Clay-Pot Tips',
    'Numbered steps, screen wake lock & built-in timers'
  );
}

// ------------------------------------------------------------
// SCREENSHOT 7: Clean Profile / Experience
// ------------------------------------------------------------
function buildScreen7() {
  const iconSmall = resizeLogo(52, path.join(TMP_DIR, 'hdr_real_logo.png'));
  const logoBig = resizeLogo(144, path.join(TMP_DIR, 's7_real_logo.png'));
  const spiceStrip = roundedPhoto(IMG.spices, 712, 180, 22, path.join(TMP_DIR, 's7_spices.png'));
  const scr = path.join(TMP_DIR, 'screen_07.png');

  const menuItems = [
    ['About ALL MATKA', 'Our clay-pot recipe library & story'],
    ['All Recipe Collections', 'Indian, Vegetarian, Non-Veg & Global'],
    ['Privacy Policy', 'No accounts, zero tracking, local data'],
    ['Terms & Conditions', 'Open recipe licensing & credits'],
    ['Contact Us', 'Feedback & dish suggestions'],
  ];

  const menuArgs = [];
  menuItems.forEach(([title, sub], i) => {
    const y = 602 + i * 108;
    menuArgs.push(
      i > 0 ? '-stroke' : '-stroke', i > 0 ? '#EFEAE0' : 'none', '-strokewidth', '1.5',
      '-draw', `line 56,${y} 720,${y}`,
      '-stroke', 'none',
      '-fill', C.greenSoft, '-draw', `roundrectangle 56,${y + 22} 112,${y + 78} 14,14`,
      '-fill', C.green, '-draw', `circle 84,${y + 50} 84,${y + 59}`,
      '-font', SANS_BOLD, '-pointsize', '23', '-fill', C.ink,
      '-gravity', 'NorthWest', '-annotate', `+134+${y + 22}`, title,
      '-font', SANS_REG, '-pointsize', '18', '-fill', C.muted,
      '-gravity', 'NorthWest', '-annotate', `+134+${y + 56}`, sub,
      '-font', SANS_BOLD, '-pointsize', '26', '-fill', '#9FA39F',
      '-gravity', 'NorthWest', '-annotate', `+692+${y + 34}`, '›'
    );
  });

  magick([
    '-size', '776x1516', `xc:${C.canvas}`,
    ...statusBarArgs(),
    ...appHeaderArgs(iconSmall),
    // Brand Hero Card
    '-fill', C.white, '-draw', 'roundrectangle 32,166 744,412 28,28',
    logoBig, '-gravity', 'NorthWest', '-geometry', '+54+216', '-compose', 'Over', '-composite',
    '-stroke', 'none',
    '-font', SERIF_BOLD, '-pointsize', '36', '-fill', C.ink,
    '-gravity', 'NorthWest', '-annotate', '+224+228', 'ALL MATKA',
    '-font', SANS_REG, '-pointsize', '21', '-fill', C.muted,
    '-gravity', 'NorthWest', '-annotate', '+224+278', 'Authentic Clay-Pot Recipes at Home',
    '-fill', C.greenSoft, '-draw', 'roundrectangle 224,316 420,352 18,18',
    '-font', SANS_BOLD, '-pointsize', '17', '-fill', C.green,
    '-gravity', 'NorthWest', '-annotate', '+248+324', 'No Login Required',

    // 3 clean stat tiles
    '-fill', C.white, '-draw', 'roundrectangle 32,438 256,558 22,22',
    '-font', SERIF_BOLD, '-pointsize', '36', '-fill', C.green, '-gravity', 'NorthWest', '-annotate', '+96+458', '1,039',
    '-font', SANS_BOLD, '-pointsize', '17', '-fill', C.muted, '-gravity', 'NorthWest', '-annotate', '+102+508', 'RECIPES',

    '-fill', C.white, '-draw', 'roundrectangle 276,438 500,558 22,22',
    '-font', SERIF_BOLD, '-pointsize', '36', '-fill', C.terra, '-gravity', 'NorthWest', '-annotate', '+356+458', '559',
    '-font', SANS_BOLD, '-pointsize', '17', '-fill', C.muted, '-gravity', 'NorthWest', '-annotate', '+368+508', 'VEG',

    '-fill', C.white, '-draw', 'roundrectangle 520,438 744,558 22,22',
    '-font', SERIF_BOLD, '-pointsize', '36', '-fill', C.ink, '-gravity', 'NorthWest', '-annotate', '+586+458', '100%',
    '-font', SANS_BOLD, '-pointsize', '17', '-fill', C.muted, '-gravity', 'NorthWest', '-annotate', '+588+508', 'OFFLINE',

    // Menu Card
    '-fill', C.white, '-draw', 'roundrectangle 32,590 744,1148 26,26',
    ...menuArgs,

    // Warm heritage card at bottom
    spiceStrip, '-gravity', 'NorthWest', '-geometry', '+32+1182', '-compose', 'Over', '-composite',
    '-fill', 'rgba(30,33,30,0.52)', '-draw', 'roundrectangle 32,1182 744,1362 22,22',
    '-font', SANS_BOLD, '-pointsize', '16', '-fill', C.gold,
    '-gravity', 'NorthWest', '-annotate', '+62+1234', 'CLAY-POT HERITAGE',
    '-font', SERIF_BOLD, '-pointsize', '28', '-fill', C.white,
    '-gravity', 'NorthWest', '-annotate', '+62+1266', 'Pure flavors, zero clutter.',

    ...bottomNavArgs('Profile'),
    scr,
  ]);

  buildPhoneShellBase(
    scr,
    'screenshot-07-profile-1080x1920.png',
    'Cook Smarter Every Day',
    'Distraction-free profile, saved lists & offline collections',
    'Profile'
  );
}

buildAppIcon();
buildFeatureGraphic();
buildScreen1();
buildScreen2();
buildScreen3();
buildScreen4();
buildScreen5();
buildScreen6();
buildScreen7();

// Clean up temporary directory
fs.rmSync(TMP_DIR, { recursive: true, force: true });
console.log('ALL 9 PLAY STORE ASSETS GENERATED SUCCESSFULLY.');
