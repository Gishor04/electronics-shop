// Exact in-stock inventory from YK Plaza stock sheets (excluding 0 and bracketed negative rows)

const TV_ITEMS = [
  // Sheet 1
  ['1111111174326', 'LED TV Innovex 24" - ITVE2407', 'Innovex', 4, 38000, '24"', '2 Years Official Warranty', 'led-tv'],
  ['1111111174500', 'LED TV Orel Smart 32" - 32A5BD', 'Orel', 32, 49900, '32" Smart', '2 Years Official Warranty', 'smart-tv', true],
  ['1111111174913', 'UHD 4K TV Abans 65" - 65LF1AB', 'Abans', 1, 210000, '65" 4K UHD', '2 Years Panel Warranty', 'uhd-tv'],
  ['1111111175002', 'UHD 4K TV Abans 55" - ABTV55LF1AB', 'Abans', 2, 153000, '55" 4K UHD', '2 Years Panel Warranty', 'uhd-tv'],
  ['1111111175842', 'LED TV SGL Smart 32"', 'SGL', 1, 49000, '32" Smart', '2 Years Official Warranty', 'smart-tv'],
  ['1111111176085', 'UHD Smart TV Hisense 32" - 32A4N', 'Hisense', 10, 56000, '32" Smart', '3 Years Official Warranty', 'smart-tv', true],
  ['1111111176092', 'UHD 4K TV Hisense 85" - 85A7K Flagship', 'Hisense', 1, 680000, '85" 4K UHD', '3 Years Official Warranty', 'uhd-tv', true],
  ['1111111178331', 'LED TV Philips 32"', 'Philips', 4, 52900, '32" HD LED', '2 Years Official Warranty', 'led-tv'],
  ['1111111178447', 'LED 4K TV Innovex 50" - ITVE501S4K', 'Innovex', 1, 162000, '50" 4K UHD', '2 Years Panel Warranty', 'uhd-tv'],
  ['1111111179833', 'Samsung 65" Crystal UHD 4K TV - 65DU7700XSG', 'Samsung', 1, 410000, '65" 4K UHD', '2 Years Panel Warranty', 'uhd-tv', true],
  ['1111111181317', 'LED TV MX 32"', 'MX', 21, 32000, '32" HD LED', '2 Years Official Warranty', 'led-tv', true],
  ['111111118135', 'LED TV MX 24"', 'MX', 7, 26500, '24" HD LED', '2 Years Official Warranty', 'led-tv'],
  ['1111111182284', 'UHD Smart TV Samsung 32" - UA5000FR', 'Samsung', 74, 52000, '32" Smart', '2 Years Official Warranty', 'smart-tv', true],
  ['1111111182390', 'UHD Smart TV Samsung 43" - UA43F6000FR', 'Samsung', 9, 112000, '43" Smart', '2 Years Official Warranty', 'smart-tv'],

  // Sheet 2
  ['1111111182642', 'LED TV Konka 43"', 'Konka', 2, 67500, '43" Full HD', '2 Years Official Warranty', 'led-tv'],
  ['1111111182741', 'LED TV Innovex 43" - ITVE43', 'Innovex', 3, 83500, '43" Full HD', '2 Years Official Warranty', 'led-tv'],
  ['1111111184264', 'Google TV 4K Innovex 43"', 'Innovex', 1, 125000, '43" 4K Google TV', '2 Years Panel Warranty', 'uhd-tv'],
  ['1111111184288', 'LED TV Konka 43" With Built-in SoundBar (43I)', 'Konka', 19, 69000, '43" + SoundBar', '2 Years Official Warranty', 'smart-tv', true],
  ['1111111184370', 'Google TV Innovex 55" - ITVE55GTV', 'Innovex', 3, 199900, '55" 4K Google TV', '2 Years Panel Warranty', 'uhd-tv'],
  ['1111111184578', 'LED TV Signature 40" - 4024', 'Signature', 2, 48000, '40" Full HD', '2 Years Official Warranty', 'led-tv'],
  ['1111111184875', 'Google TV Konka 32"', 'Konka', 7, 55000, '32" Google TV', '2 Years Official Warranty', 'smart-tv'],
  ['1111111184882', 'LED Smart TV Konka 32"', 'Konka', 19, 49500, '32" Smart', '2 Years Official Warranty', 'smart-tv', true],
  ['1111111185063', 'LED TV MX Plus 40"', 'MX Plus', 44, 55000, '40" Full HD', '2 Years Official Warranty', 'led-tv', true],
  ['1111111185513', 'UNV Smart LED TV 32"', 'UNV', 6, 44500, '32" Smart', '2 Years Official Warranty', 'smart-tv'],
  ['1111111186992', 'LED Smart TV Flico 32"', 'Flico', 8, 49000, '32" Smart', '2 Years Official Warranty', 'smart-tv'],
  ['1111111187579', 'UHD 4K TV Samsung 43" - UA43U8000FR', 'Samsung', 2, 165000, '43" 4K UHD', '2 Years Panel Warranty', 'uhd-tv'],
  ['1111111187586', 'LED 4K TV Samsung 75" - UA75U8500FR', 'Samsung', 1, 485000, '75" 4K UHD', '2 Years Panel Warranty', 'uhd-tv', true],
  ['1111111187593', 'UHD 4K TV Samsung 55" - UA55U8000FR', 'Samsung', 4, 273500, '55" 4K UHD', '2 Years Panel Warranty', 'uhd-tv'],

  // Sheet 3
  ['1111111188590', 'Google TV Panasonic 43" - 43S55CGQ', 'Panasonic', 1, 139000, '43" Google TV', '2 Years Official Warranty', 'uhd-tv'],
  ['1111111188682', 'LED TV Panasonic 32" - TS32N30CGQ', 'Panasonic', 17, 45000, '32" HD LED', '2 Years Official Warranty', 'led-tv', true],
  ['1111111188811', 'Google TV Innovex 65" - ITVE65G', 'Innovex', 1, 242000, '65" 4K Google TV', '2 Years Panel Warranty', 'uhd-tv'],
  ['1111111188903', 'LED TV Flico 32"', 'Flico', 35, 35500, '32" HD LED', '2 Years Official Warranty', 'led-tv', true],
  ['1111111189009', 'LED TV Rivo 43"', 'Rivo', 10, 65990, '43" Full HD', '2 Years Official Warranty', 'led-tv'],
  ['1111111189016', 'LED Smart TV Rivo 43"', 'Rivo', 3, 85900, '43" Smart', '3 Years Official Warranty', 'smart-tv'],
  ['1111111189023', 'LED Smart TV Rivo 55"', 'Rivo', 2, 159990, '55" 4K Smart', '3 Years Official Warranty', 'uhd-tv'],
  ['1111111189078', 'LED 4K TV Samsung 65" - 65U8000HR', 'Samsung', 2, 354000, '65" 4K UHD', '2 Years Panel Warranty', 'uhd-tv'],
  ['1111111189528', 'LED 4K TV Samsung 50" - 50U8000FR', 'Samsung', 2, 225000, '50" 4K UHD', '2 Years Panel Warranty', 'uhd-tv'],

  // Sheet 4
  ['1111111117286', 'LED TV Unic 32"', 'Unic', 1, 41500, '32" HD LED', '2 Years Official Warranty', 'led-tv'],
  ['1111111118368', 'LED TV Maxmo 32"', 'Maxmo', 2, 35000, '32" HD LED', '1 Year Official Warranty', 'led-tv'],
  ['1111111129043', 'LED Smart TV Samsung 32" - 5300', 'Samsung', 1, 65000, '32" Smart', '1 Year Official Warranty', 'smart-tv'],
  ['1111111140260', 'LED TV Abans 32"', 'Abans', 4, 37000, '32" HD LED', '1Y Panel / 3Y Parts Warranty', 'led-tv'],
  ['1111111140383', 'LED TV Samsung 32" - N4010', 'Samsung', 10, 48000, '32" HD LED', '3 Years Official Warranty', 'led-tv', true],
  ['1111111142769', 'Hisense 4K Android TV 55" - 55A6K', 'Hisense', 3, 217000, '55" 4K Android', '3 Years Official Warranty', 'uhd-tv'],
  ['1111111146194', 'LED Smart TV Orel 43" - 43SA1BD', 'Orel', 1, 77500, '43" Smart', '2 Years Official Warranty', 'smart-tv'],
  ['1111111149096', 'LED 4K Smart TV Orel 65"', 'Orel', 1, 235000, '65" 4K Smart', '2 Years Panel Warranty', 'uhd-tv'],
  ['1111111161142', 'LED TV TCL 24" - 24D3100', 'TCL', 3, 49500, '24" HD LED', '2 Years Official Warranty', 'led-tv'],
  ['1111111167960', 'SGL TV 32"', 'SGL', 50, 34500, '32"', '', 'led-tv'],
  ['1111111168066', 'LED TV Hisense 32" - HNTV32A2Exts1001', 'Hisense', 24, 42000, '32" HD LED', '2 Years Official Warranty', 'led-tv', true],
  ['1111111170779', 'LED TV DenB 32"', 'DenB', 3, 32500, '32" HD LED', '2 Years Official Warranty', 'led-tv'],
  ['1111111170953', 'UHD 4K TV Hisense 43"', 'Hisense', 10, 105000, '43" 4K UHD', '3 Years Official Warranty', 'uhd-tv'],
  ['1111111171516', 'SGL TV 32" - SGLTV32EWA01', 'SGL', 7, 47000, '32"', '', 'led-tv'],
  ['1111111171745', 'LED TV Innovex 32" - 3208', 'Innovex', 8, 36500, '32" HD LED', '2 Years Official Warranty', 'led-tv'],
  ['1111111172599', 'UHD 4K TV SGL 55"', 'SGL', 1, 155000, '55" 4K UHD', '2 Years Panel Warranty', 'uhd-tv'],
  ['1111111174180', 'LED TV Highray 32" - BEO32', 'Highray', 4, 34500, '32" HD LED', '2 Years Official Warranty', 'led-tv'],
];

const WASHING_ITEMS = [
  ['11111111129661', 'Innovex 7kg Fully Automatic Washing Machine', 'Innovex', 17, 64900, '7.0 kg Top Load', '5 Years Motor Warranty', 'top-load', true],
  ['11111111140352', 'Abans 7.5kg Automatic Washing Machine - 75FA', 'Abans', 13, 64500, '7.5 kg Top Load', '5 Years Motor Warranty', 'top-load', true],
  ['11111111159460', 'Singer Automatic Washing Machine - FA70R', 'Singer', 3, 83000, '7.0 kg Top Load', '5 Years Motor Warranty', 'top-load'],
  ['11111111164792', 'Hisense 9kg Front-Load Washing Machine - WM9014', 'Hisense', 1, 190000, '9.0 kg Front Load', '5 Years Motor Warranty', 'front-load'],
  ['11111111172544', 'Abans 6.5kg Automatic Washing Machine - AWM65FA', 'Abans', 4, 62000, '6.5 kg Top Load', '5 Years Motor Warranty', 'top-load'],
  ['11111111172629', 'SGL 6.5kg Automatic Washing Machine', 'SGL', 1, 59000, '6.5 kg Top Load', '2 Years Official Warranty', 'top-load'],
  ['11111111178461', 'Midea Front-Load Washing Machine - MF100W', 'Midea', 7, 114000, 'Front Load Inverter', '5 Years Motor Warranty', 'front-load'],
  ['11111111178478', 'Midea Front-Load Washer Dryer - MF200W', 'Midea', 5, 165000, 'Front Load Pro', '5 Years Motor Warranty', 'front-load'],
  ['11111111178560', 'Midea 11kg Top-Load Washing Machine - MA200W11KG', 'Midea', 8, 75000, '11.0 kg Top Load', '5 Years Motor Warranty', 'top-load'],
  ['11111111179819', 'Hisense 10.5kg Front-Load Washer - HNWM301043BTFL', 'Hisense', 1, 158000, '10.5 kg Front Load', '5 Years Motor Warranty', 'front-load'],
  ['11111111180044', 'Samsung 13kg Top-Load Washing Machine - WA80F13S5C', 'Samsung', 2, 110000, '13.0 kg Digital Inverter', '10 Years Motor Warranty', 'top-load'],
  ['11111111180426', 'SGL 7.5kg Automatic Washer - WMFA75TL', 'SGL', 5, 66000, '7.5 kg Top Load', '2 Years Official Warranty', 'top-load'],
  ['11111111180631', 'Kanvox 11kg Automatic Washing Machine', 'Kanvox', 1, 79000, '11.0 kg Top Load', '2 Years Official Warranty', 'top-load'],
  ['11111111180945', 'Samsung 12kg EcoBubble Front-Load - WW12DG5B24A', 'Samsung', 2, 230000, '12.0 kg Front Load', '20 Years DIT Motor Warranty', 'front-load', true],
  ['11111111181300', 'Samsung 12kg AI Washer Dryer - WD12DG5B15B', 'Samsung', 1, 265000, '12.0 kg Washer + Dryer', '20 Years DIT Motor Warranty', 'front-load'],
  ['11111111182208', 'Samsung 15kg Top-Load Washing Machine - WA80F15S5B', 'Samsung', 5, 135000, '15.0 kg Digital Inverter', '10 Years Motor Warranty', 'top-load'],
  ['11111111183007', 'Abans 11kg Washer Dryer - AWM11WD', 'Abans', 1, 149000, '11.0 kg Front Load', '5 Years Motor Warranty', 'front-load'],
  ['11111111183472', 'Midea 11kg Top-Load Washer - MA100', 'Midea', 3, 69900, '11.0 kg Top Load', '5 Years Motor Warranty', 'top-load'],
  ['11111111184158', 'Candy 10.5kg Automatic Washing Machine', 'Candy', 11, 69000, '10.5 kg Automatic', '5 Years Motor Warranty', 'top-load', true],
  ['11111111186091', 'LMG 9kg Clean Master Automatic Washing Machine', 'LMG', 12, 69900, '9.0 kg Top Load', '5 Years Motor Warranty', 'top-load', true],
  ['11111111186114', 'Samsung 19kg Heavy-Duty Washer - WA80F19B9B', 'Samsung', 1, 179900, '19.0 kg Digital Inverter', '10 Years Motor Warranty', 'top-load'],
  ['1111111118612', 'Samsung 21kg Mega-Capacity Washer - WA80F21B9B', 'Samsung', 1, 187900, '21.0 kg Digital Inverter', '10 Years Motor Warranty', 'top-load'],
  ['1111111118802', 'Abans 10.5kg Automatic Washing Machine', 'Abans', 1, 100000, '10.5 kg Top Load', '5 Years Motor Warranty', 'top-load'],
  ['11111111188132', 'Innovex 6.5kg Semi-Automatic Washing Machine', 'Innovex', 6, 44900, '6.5 kg Twin-Tub', '2 Years Official Warranty', 'semi-auto'],
];

const FRIDGE_ITEMS = [
  ['1111111112458', 'Innovex Double-Door Refrigerator 240L - DDN240', 'Innovex', 9, 97500, '240L Double Door', '10 Years Compressor Warranty', 'double-fridge', true],
  ['1111111132210', 'Innovex Inverter Refrigerator 180L - IDR180', 'Innovex', 12, 72000, '180L Inverter', '10 Years Compressor Warranty', 'single-fridge', true],
  ['1111111133927', 'Innovex Inverter Refrigerator 240L - INR240L', 'Innovex', 3, 102000, '240L Inverter', '10 Years Compressor Warranty', 'double-fridge'],
  ['1111111158647', 'Abans Double-Door Refrigerator - 205DD', 'Abans', 1, 79900, '205L Double Door', '5 Years Compressor Warranty', 'double-fridge'],
  ['1111111161883', 'Sisil Eco Refrigerator - ECOWR252SV', 'Sisil', 2, 125000, '252L Eco Cooling', '5 Years Compressor Warranty', 'double-fridge'],
  ['1111111166314', 'Sisil Inverter Refrigerator - INV260WR', 'Sisil', 2, 135900, '260L Inverter', '10 Years Compressor Warranty', 'double-fridge'],
  ['1111111167267', 'Innovex Refrigerator DDR195 Maroon', 'Innovex', 6, 76000, '195L Maroon', '5 Years Compressor Warranty', 'single-fridge'],
  ['1111111167618', 'Innovex Refrigerator DDR195 Blueline', 'Innovex', 10, 76000, '195L Blueline', '5 Years Compressor Warranty', 'single-fridge', true],
  ['1111111172605', 'Hisense Side-by-Side 445L Refrigerator - 456W', 'Hisense', 1, 375000, '445L Side-by-Side', '10 Years Compressor Warranty', 'double-fridge', true],
  ['1111111172650', 'Panasonic Inverter Refrigerator - BG311SS / BG312D', 'Panasonic', 2, 205000, '311L Econavi Inverter', '10 Years Compressor Warranty', 'double-fridge'],
  ['1111111175958', 'Panasonic Inverter Refrigerator - BG312', 'Panasonic', 1, 205000, '312L Econavi Inverter', '10 Years Compressor Warranty', 'double-fridge'],
  ['1111111175965', 'Panasonic Inverter Refrigerator - BG341SS', 'Panasonic', 1, 220000, '341L Econavi Inverter', '10 Years Compressor Warranty', 'double-fridge'],
  ['1111111176795', 'LG 272L Smart Inverter Refrigerator', 'LG', 1, 128500, '272L Inverter', '10 Years Compressor Warranty', 'double-fridge'],
  ['1111111177365', 'Hisense Double-Door Refrigerator - RT42', 'Hisense', 2, 155000, 'RT42 Frost-Free', '10 Years Compressor Warranty', 'double-fridge'],
  ['1111111177372', 'Hisense Double-Door Refrigerator - RD32', 'Hisense', 6, 128000, 'RD32 Frost-Free', '10 Years Compressor Warranty', 'double-fridge'],
  ['1111111177525', 'Innovex Inverter Refrigerator 195L - IRI195', 'Innovex', 11, 82500, '195L Inverter', '10 Years Compressor Warranty', 'single-fridge', true],
  ['1111111180167', 'Samsung Digital Inverter Refrigerator - RT34', 'Samsung', 2, 220000, 'RT34 Twin Cooling', '20 Years Compressor Warranty', 'double-fridge'],
  ['1111111181744', 'Samsung 396L Digital Inverter Fridge - RT41', 'Samsung', 1, 260000, '396L Twin Cooling', '20 Years Compressor Warranty', 'double-fridge'],
  ['1111111181966', 'Samsung Digital Inverter Refrigerator - RT30K', 'Samsung', 1, 160000, 'RT30K Digital Inverter', '20 Years Compressor Warranty', 'double-fridge'],
  ['1111111183922', 'Hisense Mini Bar Refrigerator - 6DR45B', 'Hisense', 7, 39500, '45L Compact Mini Bar', '5 Years Compressor Warranty', 'minibar', true],
  ['1111111185636', 'Samsung Digital Inverter Refrigerator - RT40', 'Samsung', 12, 124000, 'RT40 Digital Inverter', '20 Years Compressor Warranty', 'double-fridge', true],
  ['1111111186084', 'LG 238L Inverter Refrigerator - DM250BDSI', 'LG', 13, 112000, '238L Smart Inverter', '10 Years Compressor Warranty', 'double-fridge', true],
];

const IMAGE_MAP = {
  'led-tv': '/images/products/led-tv-32.jpg',
  'smart-tv': '/images/products/led-tv-32.jpg',
  'uhd-tv': '/images/products/smart-tv.jpg',
  'top-load': '/images/products/top-load-washer.jpg',
  'front-load': '/images/products/front-load-washer.jpg',
  'semi-auto': '/images/products/semi-auto-washer.jpg',
  'double-fridge': '/images/products/refrigerator.jpg',
  'single-fridge': '/images/products/single-door-fridge.jpg',
  'minibar': '/images/products/minibar-fridge.jpg',
};

function buildCatalogEntry(row, category, index) {
  const [sku, title, brand, stock, price, specDetail, _unusedW, imgKey, isFeaturedItem = false] = row;
  const slug = `${brand}-${title}-${sku}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const originalPrice = price;
  const warranty = '';

  const isTV = category === 'LED & 4K Smart TVs';
  const isWasher = category === 'Washing Machines';

  const description = isTV
    ? `${brand} ${specDetail} television (${title}). In stock at YK Plaza, 39 Stanley Road, Jaffna.`
    : isWasher
    ? `${brand} ${specDetail} washing machine (${title}). Ready at YK Plaza, 39 Stanley Road, Jaffna.`
    : `${brand} ${specDetail} refrigerator (${title}). Available at YK Plaza, 39 Stanley Road, Jaffna.`;

  const highlights = [
    `${brand} ${specDetail}`,
    `${stock} Unit(s) In Stock at YK Plaza Jaffna`,
    'Showroom pickup or Jaffna local delivery via WhatsApp (+94 70 304 3636)',
  ];

  return {
    title,
    slug,
    sku,
    brand,
    category,
    subCategory: specDetail,
    description,
    highlights,
    specs: [
      { label: 'Brand', value: brand },
      { label: 'Specification', value: specDetail },
      { label: 'Stock Available', value: `${stock} unit(s)` },
    ],
    images: [IMAGE_MAP[imgKey] || '/images/products/smart-tv.jpg'],
    price,
    originalPrice,
    unit: 'unit',
    moq: 1,
    priceTiers: [],
    stock,
    soldCount: 0,
    rating: 0,
    reviewCount: 0,
    warranty,
    isFeatured: isFeaturedItem,
    isFlashDeal: false,
    readyToShip: true,
    catalogPriority: index + 1,
    supplier: {
      name: 'YK Plaza Direct Showroom',
      location: '39 Stanley Road, Jaffna',
      verified: true,
      badge: 'Verified Showroom',
    },
    tags: [brand.toLowerCase(), category.toLowerCase(), specDetail.toLowerCase(), sku],
  };
}

const COMBO_OFFERS = [
  {
    sku: 'YKP-COMBO-MX32',
    title: 'MX 32" LED TV 8-in-1 Mega Home Combo Offer',
    slug: 'mx-32-led-tv-8-in-1-mega-home-combo',
    brand: 'MX',
    category: 'Mega Combo Offers',
    subCategory: '8-in-1 TV Home Bundle',
    description:
      'Complete YK Plaza 8-in-1 Home Starter Bundle centered around the MX 32" LED TV — includes Sunda Gas Cooker, Folding Mosquito Racket, Evro Electric Kettle, TV Wall Stand (117B2), SGL 1.8L Rice Cooker, Supersonic Stand Fan & Intex Mixer Grinder.',
    highlights: [
      '1× MX 32" LED TV + 1× TV Wall Stand (117B2)',
      '1× Sunda Gas Cooker + 1× SGL 1.8L Rice Cooker',
      '1× Evro Kettle + 1× Intex Grinder + 1× Supersonic Stand Fan + 1× Folding Mosquito Racket',
      'All 8 Appliances Bundled at Red Offer Price Rs. 58,400',
    ],
    specs: [
      { label: 'Bundle Type', value: '8-in-1 TV + Kitchen Home Combo' },
      { label: 'Main Appliance', value: 'MX 32" LED TV' },
      { label: 'Included Items', value: 'Sunda Gas Cooker, Kettle, Rice Cooker, Stand Fan, Grinder, Wall Stand, Mosquito Racket' },
    ],
    images: ['/images/products/combo-mx32.jpg'],
    price: 58400,
    originalPrice: 58400,
    stock: 15,
    soldCount: 0,
    rating: 0,
    reviewCount: 0,
    warranty: '',
  },
  {
    sku: 'YKP-COMBO-SM32',
    title: 'Samsung 32" Smart TV 7-in-1 Home Combo Offer',
    slug: 'samsung-32-smart-tv-7-in-1-home-combo',
    brand: 'Samsung',
    category: 'Mega Combo Offers',
    subCategory: '7-in-1 Smart TV Bundle',
    description:
      'Premium YK Plaza 7-in-1 Smart Home Bundle featuring the Samsung 32" Smart TV paired with Sunda Gas Cooker, Mosquito Racket, Stand Fan, TV Wall Stand (117B2), Evro Electric Kettle & Intex Mixer Grinder.',
    highlights: [
      '1× Samsung 32" Smart TV + 1× TV Wall Stand (117B2)',
      '1× Sunda Gas Cooker + 1× Evro Electric Kettle + 1× Intex Grinder',
      '1× Pedestal Stand Fan + 1× Mosquito Racket',
      'Complete 7-Item Smart TV Combo at Rs. 74,900',
    ],
    specs: [
      { label: 'Bundle Type', value: '7-in-1 Smart TV Home Combo' },
      { label: 'Main Appliance', value: 'Samsung 32" Smart TV' },
      { label: 'Included Items', value: 'Sunda Gas Cooker, Stand Fan, Wall Stand 117B2, Evro Kettle, Intex Grinder, Mosquito Racket' },
    ],
    images: ['/images/products/combo-samsung32.jpg'],
    price: 74900,
    originalPrice: 74900,
    stock: 18,
    soldCount: 0,
    rating: 0,
    reviewCount: 0,
    warranty: '',
  },
  {
    sku: 'YKP-COMBO-CND105',
    title: 'Candy 10.5kg Washing Machine 6-in-1 Laundry Combo Offer',
    slug: 'candy-10-5kg-washing-machine-6-in-1-laundry-combo',
    brand: 'Candy',
    category: 'Mega Combo Offers',
    subCategory: '6-in-1 Laundry Bundle',
    description:
      'All-in-one YK Plaza Laundry Solution featuring the Candy 10.5kg Automatic Washing Machine bundled with 2× Washing Liquid bottles, Ironing Board, Rico Iron Box, Foldable Cloth Rack & Heavy Wood Stand.',
    highlights: [
      '1× Candy 10.5kg Automatic Washing Machine + 1× Wooden Stand',
      '1× Ironing Board + 1× Rico Heavy Weight Iron Box + 1× Foldable Cloth Rack',
      'Includes 2× 4-Litre Bottles of Crystal Washing Liquid',
      'Complete 6-Piece Laundry Package at Rs. 83,500',
    ],
    specs: [
      { label: 'Bundle Type', value: '6-in-1 Laundry Combo' },
      { label: 'Main Appliance', value: 'Candy 10.5kg Washing Machine' },
      { label: 'Included Items', value: '2× 4L Washing Liquid, Iron Board, Rico Iron Box, Cloth Rack, Wooden Stand' },
    ],
    images: ['/images/products/combo-candy105.jpg'],
    price: 83500,
    originalPrice: 83500,
    stock: 11,
    soldCount: 0,
    rating: 0,
    reviewCount: 0,
    warranty: '',
  },
  {
    sku: 'YKP-COMBO-LMG9',
    title: 'LMG 9kg Washing Machine 6-in-1 Laundry Combo Offer',
    slug: 'lmg-9kg-washing-machine-6-in-1-laundry-combo',
    brand: 'LMG',
    category: 'Mega Combo Offers',
    subCategory: '6-in-1 Laundry Bundle',
    description:
      'Best-selling YK Plaza 6-in-1 Laundry Combo starring the LMG 9kg Clean Master Automatic Washing Machine plus Washing Liquid, Ironing Board, Cloth Drying Rack, Wood Stand & Rico Iron Box.',
    highlights: [
      '1× LMG 9kg Automatic Washing Machine + 1× Wood Stand',
      '1× Ironing Board + 1× Rico Iron Box + 1× Cloth Rack',
      'Includes Washing Liquid Bottle',
      'Showroom Special Combo Price Rs. 82,399',
    ],
    specs: [
      { label: 'Bundle Type', value: '6-in-1 Laundry Combo' },
      { label: 'Main Appliance', value: 'LMG 9kg Clean Master Washer' },
      { label: 'Included Items', value: 'Washing Liquid, Iron Board, Cloth Rack, Wood Stand, Rico Iron Box' },
    ],
    images: ['/images/products/combo-lmg9.jpg'],
    price: 82399,
    originalPrice: 82399,
    stock: 12,
    soldCount: 0,
    rating: 0,
    reviewCount: 0,
    warranty: '',
  },
  {
    sku: 'YKP-COMBO-INNVX5',
    title: 'Innovex Fridge 5-in-1 Home Combo Offer',
    slug: 'innovex-fridge-5-in-1-home-combo',
    brand: 'Innovex',
    category: 'Mega Combo Offers',
    subCategory: '5-in-1 Fridge & Home Bundle',
    description:
      'Complete YK Plaza 5-in-1 Home & Cooling Combo featuring the Innovex Double-Door Refrigerator bundled with a Wood Dressing Table, 6-Drawer Storage Cabinet, 16" Stand Fan & Fridge Wood Stand.',
    highlights: [
      '1× Innovex Double-Door Refrigerator + 1× Fridge Wood Stand',
      '1× Wood Dressing Table + 1× 6-Drawer Storage Cabinet',
      '1× 16" Pedestal Stand Fan Included',
      'Complete 5-Piece Home Combo Offer at Rs. 127,250',
    ],
    specs: [
      { label: 'Bundle Type', value: '5-in-1 Fridge + Home Combo' },
      { label: 'Main Appliance', value: 'Innovex Double-Door Refrigerator' },
      { label: 'Included Items', value: 'Dressing Table, 6-Drawer Cabinet, 16" Stand Fan, Fridge Wood Stand' },
    ],
    images: ['/images/products/combo-innovex5.jpg'],
    price: 127250,
    originalPrice: 127250,
    stock: 10,
    soldCount: 0,
    rating: 0,
    reviewCount: 0,
    warranty: '',
  },
  {
    sku: 'YKP-COMBO-INNVX7',
    title: 'Innovex 7kg Washing Machine 6-in-1 Home Combo Offer',
    slug: 'innovex-7kg-washing-machine-6-in-1-home-combo',
    brand: 'Innovex',
    category: 'Mega Combo Offers',
    subCategory: '6-in-1 Washer & Home Bundle',
    description:
      'Value-packed YK Plaza 6-in-1 Laundry & Home Bundle starring the Innovex 7kg Wave Wash Automatic Washing Machine paired with a Supersonic Stand Fan, Electric Kettle, Iron Box, Ironing Board & Cloth Drying Rack.',
    highlights: [
      '1× Innovex 7kg Wave Wash Washing Machine + 1× Supersonic Stand Fan',
      '1× Free Electric Kettle + 1× Free Iron Box',
      '1× Ironing Board + 1× Cloth Drying Rack',
      'Complete 6-Piece Combo Offer at Rs. 84,999',
    ],
    specs: [
      { label: 'Bundle Type', value: '6-in-1 Washer + Home Combo' },
      { label: 'Main Appliance', value: 'Innovex 7kg Wave Wash Washing Machine' },
      { label: 'Included Items', value: 'Stand Fan, Electric Kettle, Iron Box, Iron Board, Cloth Rack' },
    ],
    images: ['/images/products/combo-innovex7.jpg'],
    price: 84999,
    originalPrice: 84999,
    stock: 14,
    soldCount: 0,
    rating: 0,
    reviewCount: 0,
    warranty: '',
  },
  {
    sku: 'YKP-COMBO-KITCHEN10',
    title: 'Intex & Akita 10-in-1 Kitchen & Home Mega Combo Offer',
    slug: 'intex-akita-10-in-1-kitchen-home-mega-combo',
    brand: 'Intex',
    category: 'Mega Combo Offers',
    subCategory: '10-in-1 Kitchen & Home Bundle',
    description:
      'Complete 10-piece YK Plaza Kitchen & Home Combo Package including Intex Grinder, Arc Gas Cooker, 3L Orange Pressure Cooker, Electric Kettle, Regulator, Delta Iron Box, Akita 1.8L Rice Cooker, 24cm Fry Pan, Hopper Pan & Stand Fan.',
    highlights: [
      '1× Intex Grinder + 1× Arc Gas Cooker + 1× Gas Regulator',
      '1× Pressure Cooker 3L Orange + 1× Akita 1.8L Rice Cooker + 1× Electric Kettle',
      '1× Fry Pan 24cm + 1× Hopper Pan + 1× Iron Box Delta + 1× Stand Fan',
      'Complete 10-Item Kitchen & Home Bundle at Rs. 43,299',
    ],
    specs: [
      { label: 'Bundle Type', value: '10-in-1 Kitchen & Home Mega Combo' },
      {
        label: 'Included Items',
        value:
          'Intex Grinder, Arc Gas Cooker, P.Cooker 3L Orange, Electric Kettle, Regulator, Iron Box Delta, Akita 1.8L Rice Cooker, Fry Pan 24cm, Hopper Pan, Stand Fan',
      },
      { label: 'Offer Price', value: 'Rs. 43,299' },
    ],
    images: ['/images/products/combo-kitchen10.jpg'],
    price: 43299,
    originalPrice: 43299,
    stock: 10,
    soldCount: 0,
    rating: 0,
    reviewCount: 0,
    warranty: '',
  },
].map((c, idx) => ({
  ...c,
  unit: 'bundle',
  moq: 1,
  priceTiers: [],
  isFeatured: true,
  isFlashDeal: true,
  readyToShip: true,
  catalogPriority: idx + 1,
  supplier: {
    name: 'YK Plaza Direct Showroom',
    location: '39 Stanley Road, Jaffna',
    verified: true,
    badge: 'Red Mark Mega Offer',
  },
  tags: ['combo', 'offer', c.brand.toLowerCase(), c.sku.toLowerCase()],
}));

export const seedProducts = [
  ...COMBO_OFFERS,
  ...TV_ITEMS.map((r, i) => buildCatalogEntry(r, 'LED & 4K Smart TVs', COMBO_OFFERS.length + i)),
  ...WASHING_ITEMS.map((r, i) =>
    buildCatalogEntry(r, 'Washing Machines', COMBO_OFFERS.length + TV_ITEMS.length + i)
  ),
  ...FRIDGE_ITEMS.map((r, i) =>
    buildCatalogEntry(
      r,
      'Refrigerators & Mini Bars',
      COMBO_OFFERS.length + TV_ITEMS.length + WASHING_ITEMS.length + i
    )
  ),
];
