'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';

const BLUE = [79, 180, 255];
const GOLD = [249, 171, 63];
const MAP_BRIGHT_CYAN = [120, 235, 255]; // Bright luminous cyan to highlight dry areas of Earth
const MAP_ELECTRIC = [70, 215, 255];   // Electric cyan for landmass glow wash
const mix = (a: number[], b: number[], t: number) =>
  a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgba = (c: number[], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

// -------------------------------------------------------------
// REAL-WORLD CONTINENT GEOGRAPHY (Longitude, Latitude)
// Detailed vector outlines for Africa, Europe, Asia, Americas, Australia
// -------------------------------------------------------------
const CONTINENT_POLYGONS: [number, number][][] = [
  // 1. AFRICA (Centerpiece)
  [
    [-5.8, 35.8], [-7.6, 33.6], [-9.5, 30.5], [-13.2, 27.1], [-15.9, 23.7],
    [-17.0, 20.9], [-17.4, 14.7], [-16.6, 13.4], [-15.6, 11.8], [-13.7, 9.5],
    [-10.8, 6.3], [-7.5, 4.3], [-4.0, 5.3], [-0.2, 5.5], [1.2, 6.1], [3.4, 6.5],
    [7.0, 4.8], [9.7, 4.0], [9.4, 0.4], [11.8, -4.8], [13.2, -8.8], [13.4, -12.6],
    [14.5, -22.9], [15.2, -26.6], [17.9, -33.0], [18.4, -33.9], [20.0, -34.8],
    [25.6, -33.9], [31.0, -29.9], [32.6, -25.9], [34.8, -19.8], [40.7, -14.5],
    [39.3, -6.8], [39.7, -4.0], [42.5, -0.5], [45.3, 2.0], [49.0, 8.0],
    [51.2, 10.4], [45.0, 10.4], [43.1, 11.6], [39.5, 15.6], [37.2, 19.6],
    [33.8, 27.2], [32.5, 29.9], [31.2, 30.0], [29.9, 31.2], [23.9, 32.1],
    [20.0, 32.1], [16.6, 31.2], [13.2, 32.9], [10.2, 36.8], [3.0, 36.7],
    [-0.6, 35.7], [-5.8, 35.8]
  ],
  // 2. MADAGASCAR
  [
    [49.3, -12.3], [49.4, -18.1], [47.5, -18.9], [44.5, -24.5],
    [43.7, -23.3], [44.4, -16.0], [49.3, -12.3]
  ],
  // 3. EUROPE & MEDITERRANEAN
  [
    [-9.1, 38.7], [-8.6, 41.1], [-8.4, 43.4], [-2.9, 43.3], [-0.6, 44.8],
    [-4.5, 48.4], [2.35, 48.8], [4.9, 52.4], [10.0, 53.5], [12.6, 55.7],
    [10.7, 59.9], [18.0, 59.3], [25.0, 60.2], [37.6, 55.7], [30.5, 50.4],
    [26.1, 44.4], [28.9, 41.0], [23.7, 38.0], [20.0, 39.5], [16.0, 41.0],
    [14.3, 40.8], [12.5, 41.9], [9.2, 45.5], [5.4, 43.3], [2.2, 41.4],
    [-0.5, 38.5], [-3.7, 40.4], [-6.0, 37.4], [-9.1, 38.7]
  ],
  // 4. BRITISH ISLES & IRELAND
  [
    [-0.1, 51.5], [-3.2, 55.9], [-4.5, 58.5], [-5.0, 56.0], [-3.0, 51.5],
    [-5.5, 50.0], [-0.1, 51.5]
  ],
  [
    [-6.3, 53.3], [-8.5, 54.5], [-10.0, 52.0], [-6.5, 51.8], [-6.3, 53.3]
  ],
  // 5. SCANDINAVIA, NORWAY & BALTIC
  [
    [5.0, 62.0], [10.0, 64.0], [15.0, 68.0], [25.0, 71.0], [28.0, 70.0],
    [21.0, 65.0], [18.0, 59.3], [12.0, 56.0], [8.5, 57.5], [5.0, 62.0]
  ],
  // 6. RUSSIA, SIBERIA, CENTRAL ASIA & KAZAKHSTAN (Massive closed northern continent)
  [
    [33.0, 69.0], [40.0, 65.0], [50.0, 68.0], [60.0, 70.0], [73.0, 72.0],
    [85.0, 73.0], [100.0, 75.0], [120.0, 73.0], [135.0, 71.0], [150.0, 70.0],
    [165.0, 68.0], [175.0, 65.0], [163.0, 58.0], [156.0, 51.0], [143.0, 53.0],
    [135.0, 48.0], [131.0, 43.0], [125.0, 42.0], [116.0, 40.0], [105.0, 43.0],
    [92.0, 45.0], [82.0, 45.0], [70.0, 48.0], [60.0, 52.0], [52.0, 55.0],
    [40.0, 56.0], [33.0, 65.0], [33.0, 69.0]
  ],
  // 7. MIDDLE EAST & ARABIAN PENINSULA
  [
    [32.5, 29.9], [35.5, 33.9], [36.3, 33.5], [44.4, 33.3], [48.0, 29.4],
    [50.6, 26.2], [51.5, 25.3], [55.3, 25.2], [58.5, 23.6], [54.1, 17.0],
    [45.0, 12.8], [44.2, 15.4], [40.0, 19.0], [39.2, 21.5], [36.0, 26.0],
    [32.5, 29.9]
  ],
  // 8. SOUTH ASIA (PAKISTAN & INDIA)
  [
    [62.3, 25.1], [67.0, 24.9], [70.0, 23.5], [72.6, 23.0], [72.8, 19.0],
    [73.8, 15.3], [75.0, 12.0], [77.5, 8.1], [79.8, 9.8], [80.2, 13.0],
    [83.0, 18.0], [88.4, 22.6], [90.4, 23.8], [88.0, 26.0], [77.2, 28.6],
    [74.3, 31.5], [73.0, 33.7], [71.5, 34.0], [67.0, 30.2], [62.3, 25.1]
  ],
  // Sri Lanka
  [
    [79.8, 6.9], [81.5, 7.5], [81.0, 9.0], [80.0, 8.0], [79.8, 6.9]
  ],
  // 9. CHINA, TIBET, CENTRAL ASIA & INDOCHINA
  [
    [75.0, 36.0], [80.0, 32.0], [88.0, 28.0], [96.0, 24.0], [98.5, 10.0],
    [101.7, 3.1], [104.5, 10.0], [106.6, 10.8], [108.5, 16.0], [105.8, 21.0],
    [110.0, 20.0], [114.1, 22.3], [121.5, 31.2], [119.0, 36.0], [116.4, 39.9],
    [121.0, 41.0], [127.0, 37.5], [129.0, 35.0], [125.0, 34.0], [118.0, 40.0],
    [110.0, 42.0], [100.0, 42.0], [90.0, 43.0], [80.0, 44.0], [75.0, 36.0]
  ],
  // 10. JAPAN ARCHIPELAGO
  [
    [130.5, 31.5], [133.0, 34.0], [135.5, 34.7], [139.7, 35.7], [141.5, 38.3],
    [140.5, 41.8], [144.5, 44.0], [141.0, 43.0], [139.0, 37.0], [133.0, 35.0],
    [130.5, 31.5]
  ],
  // 11. INDONESIA & MARITIME PACIFIC ISLANDS (Sumatra, Java, Borneo, Philippines, New Guinea)
  // Sumatra
  [
    [95.5, 5.5], [98.5, 3.0], [101.5, 0.5], [105.0, -5.0], [106.0, -5.8],
    [104.0, -4.5], [100.0, -1.0], [97.0, 1.5], [95.5, 5.5]
  ],
  // Java
  [
    [105.5, -6.0], [108.5, -6.8], [112.5, -7.0], [114.5, -8.0], [113.0, -8.5],
    [109.0, -7.8], [106.0, -7.0], [105.5, -6.0]
  ],
  // Borneo / Kalimantan
  [
    [109.0, 1.0], [114.0, 4.5], [118.0, 5.0], [119.0, 3.5], [117.0, -1.0],
    [115.0, -3.5], [111.0, -3.0], [109.0, 0.0], [109.0, 1.0]
  ],
  // Philippines
  [
    [120.0, 18.5], [122.0, 18.0], [124.0, 14.0], [126.0, 10.0], [126.0, 7.0],
    [122.0, 7.0], [121.0, 13.0], [120.0, 18.5]
  ],
  // New Guinea
  [
    [131.0, -1.0], [137.0, -2.5], [141.0, -2.5], [148.0, -5.0], [150.0, -10.0],
    [143.0, -8.0], [136.0, -5.0], [131.0, -1.0]
  ],
  // 12. AUSTRALIA & NEW ZEALAND
  [
    [115.8, -31.9], [114.0, -25.0], [118.6, -20.3], [123.0, -16.5],
    [130.8, -12.5], [136.0, -12.0], [142.0, -11.0], [145.8, -16.9],
    [150.0, -23.0], [153.0, -27.5], [151.2, -33.8], [147.0, -38.0],
    [144.9, -37.8], [138.6, -34.9], [130.0, -31.5], [120.0, -34.0],
    [115.8, -31.9]
  ],
  // New Zealand
  [
    [173.0, -35.0], [178.0, -38.0], [176.0, -40.0], [171.0, -44.0], [167.0, -46.5],
    [170.0, -43.0], [174.0, -41.0], [173.0, -35.0]
  ],
  // 13. SOUTH AMERICA (West Horizon / Left Side of Globe)
  [
    [-66.9, 10.5], [-58.0, 6.0], [-48.5, -1.4], [-38.5, -3.7], [-34.9, -8.0],
    [-38.5, -12.9], [-40.0, -20.0], [-43.2, -22.9], [-46.6, -23.5], [-51.2, -30.0],
    [-56.2, -34.9], [-58.4, -34.6], [-65.0, -42.0], [-68.3, -54.8], [-73.0, -50.0],
    [-70.6, -33.4], [-77.0, -12.0], [-80.5, -4.5], [-78.5, -0.2], [-77.0, 3.0],
    [-74.1, 4.7], [-66.9, 10.5]
  ],
  // 14. NORTH AMERICA (Full Continent: Canada, USA, Mexico - Left Side of Globe)
  [
    [-80.5, 25.0], [-81.5, 28.5], [-84.5, 30.5], [-89.0, 30.0], [-94.0, 29.5],
    [-97.5, 26.0], [-97.5, 22.0], [-93.0, 18.5], [-90.5, 21.0], [-87.0, 21.5],
    [-88.5, 18.0], [-92.5, 15.0], [-96.0, 16.0], [-105.0, 20.0], [-109.0, 23.0],
    [-111.0, 26.0], [-115.0, 31.0], [-117.2, 32.7], [-122.0, 37.0], [-124.5, 40.5],
    [-124.5, 46.5], [-123.0, 49.0], [-128.0, 52.0], [-130.0, 54.5], [-135.0, 58.5],
    [-145.0, 60.5], [-155.0, 58.0], [-165.0, 60.0], [-168.0, 65.5], [-160.0, 71.0],
    [-145.0, 70.0], [-130.0, 69.0], [-115.0, 68.0], [-95.0, 67.0], [-85.0, 65.0],
    [-80.0, 62.0], [-82.0, 55.0], [-79.0, 51.5], [-76.0, 58.0], [-68.0, 62.0],
    [-60.0, 56.0], [-55.0, 52.0], [-60.0, 47.0], [-64.0, 45.0], [-70.0, 43.0],
    [-74.0, 40.7], [-75.5, 35.2], [-80.5, 25.0]
  ],
  // 15. CARIBBEAN (Cuba & Hispaniola - Populates Left Side Space)
  [
    [-84.9, 21.8], [-81.5, 23.0], [-79.0, 22.5], [-75.0, 20.0], [-74.2, 20.2],
    [-77.0, 21.5], [-82.0, 22.8], [-84.9, 21.8]
  ],
  [
    [-74.0, 19.8], [-71.5, 19.8], [-68.5, 18.5], [-71.0, 18.0], [-74.0, 18.2],
    [-74.0, 19.8]
  ],
  // 16. CENTRAL AMERICA (Mexico to Panama - Populates Left Side Space)
  [
    [-77.0, 8.0], [-80.0, 8.5], [-83.0, 9.5], [-85.5, 10.5], [-87.5, 13.0],
    [-90.0, 14.0], [-92.0, 15.0], [-96.0, 17.5], [-90.0, 20.5], [-87.5, 21.5],
    [-88.0, 18.0], [-83.5, 15.0], [-80.0, 9.5], [-77.0, 8.0]
  ],
  // 17. GREENLAND (Northwest Top Curve)
  [
    [-45.0, 60.0], [-35.0, 65.0], [-20.0, 75.0], [-35.0, 82.0],
    [-55.0, 78.0], [-50.0, 65.0], [-45.0, 60.0]
  ],
  // 18. ANTARCTICA (Southern Polar Dry Land Horizon)
  [
    [-120.0, -72.0], [-60.0, -68.0], [-10.0, -70.0], [40.0, -68.0], [90.0, -68.0],
    [140.0, -68.0], [170.0, -72.0], [120.0, -82.0], [0.0, -82.0], [-120.0, -72.0]
  ]
];

// -------------------------------------------------------------
// CONTINENT INTERNAL LINES (Interior Rivers, Mountain Spines, Country & Regional Dividers)
// Adds rich internal cartographic detail to all continents
// -------------------------------------------------------------
const CONTINENT_INTERNAL_LINES: [number, number][][] = [
  // --- AFRICA INTERNAL DETAIL LINES ---
  // Trans-Sahara Tropic Line
  [[-13.0, 27.0], [-5.0, 25.0], [5.0, 24.0], [15.0, 24.0], [25.0, 24.0], [33.0, 24.0]],
  // Sahel Interior Divider
  [[-16.0, 15.0], [-8.0, 14.0], [0.0, 14.5], [8.5, 13.0], [15.0, 13.5], [22.0, 14.0], [32.0, 13.0], [42.0, 11.0]],
  // Atlas Mountain Spine (Morocco, Algeria, Tunisia)
  [[-7.6, 33.6], [-2.0, 34.0], [3.0, 35.0], [8.0, 35.5], [10.2, 36.8]],
  // Ahaggar / Tibesti Massif interior cross
  [[1.0, 23.0], [5.5, 22.8], [11.0, 21.0], [17.0, 21.0], [23.0, 20.0]],
  // Nile River Basin Line (Egypt -> Sudan -> Uganda)
  [[31.2, 30.0], [32.0, 26.0], [32.9, 24.0], [32.5, 15.6], [31.6, 9.5], [31.6, 4.8], [32.6, 0.3]],
  // Blue Nile (Sudan -> Ethiopian Highlands)
  [[32.5, 15.6], [35.5, 12.0], [38.7, 9.0], [42.0, 8.0]],
  // Great Rift Valley Spine (Horn -> Kenya -> Tanzania -> Malawi)
  [[43.0, 11.5], [38.7, 9.0], [36.0, 4.0], [36.8, -1.3], [35.0, -6.0], [34.0, -12.0], [35.0, -16.0], [34.8, -19.8]],
  // West Africa Interior Ribs (Senegal/Mali/Niger)
  [[-17.4, 14.7], [-12.0, 13.5], [-8.0, 12.6], [-1.5, 12.4], [2.1, 13.5], [8.5, 12.0], [15.0, 12.1]],
  [[-4.0, 5.3], [-4.0, 9.0], [-1.5, 12.4]],
  [[3.4, 6.5], [7.5, 9.1], [8.5, 12.0]],
  [[9.7, 4.0], [11.5, 3.9], [15.0, 8.0], [15.0, 12.1]],
  // Congo River Basin (Central Africa)
  [[12.0, -5.0], [15.3, -4.3], [20.0, 0.0], [25.2, 0.5], [27.5, -4.0], [27.5, -11.7]],
  [[25.2, 0.5], [29.0, -2.5], [30.1, -1.9], [32.6, 0.3]],
  // Southern Africa Regional Dividing Lines
  [[13.2, -8.8], [18.0, -11.0], [24.0, -11.5], [27.5, -11.7], [28.3, -15.4], [31.0, -17.8], [34.8, -19.8]],
  [[14.5, -22.9], [20.0, -22.0], [25.9, -24.6], [28.0, -26.2], [32.6, -25.9]],
  [[18.4, -33.9], [22.0, -31.0], [26.2, -29.1], [28.0, -26.2], [31.0, -29.9]],
  [[17.1, -22.6], [18.0, -28.0], [21.0, -28.5], [25.6, -33.9]],
  // Madagascar Central Spine
  [[49.0, -13.0], [47.5, -18.9], [46.0, -22.0], [44.5, -24.5]],

  // --- EUROPE INTERNAL DETAIL LINES ---
  // Pyrenees Spine (Spain/France)
  [[-2.0, 43.3], [0.5, 42.8], [3.0, 42.4]],
  // Alps Mountain Arc (France/Switzerland/Italy/Austria)
  [[5.5, 45.0], [7.5, 46.0], [10.0, 46.5], [13.0, 47.0], [15.5, 46.5]],
  // Rhine - Danube Continental Corridor
  [[4.5, 51.5], [7.5, 50.0], [12.0, 48.5], [16.5, 48.0], [19.0, 47.5], [22.0, 45.0], [28.0, 44.5]],
  // Baltic / Carpathian Ridge
  [[18.0, 54.5], [21.0, 52.2], [24.0, 49.0], [26.0, 46.5], [28.0, 45.0]],
  // Apennines (Italy Spine)
  [[9.0, 45.0], [11.5, 44.0], [12.5, 42.0], [14.5, 41.0], [16.0, 39.0]],
  // Scandinavian Mountain Spine
  [[6.0, 60.0], [9.0, 62.0], [13.0, 65.0], [18.0, 68.0], [22.0, 69.0]],
  // Volga River Corridor (Russia)
  [[37.6, 55.7], [44.0, 56.3], [49.1, 55.8], [48.0, 53.0], [48.0, 48.5], [48.0, 46.0]],
  // Ural Mountains Continental Spine (Europe/Asia Divide)
  [[60.0, 68.0], [59.0, 64.0], [59.0, 58.0], [58.0, 54.0], [57.0, 51.0]],
  // Ob River Basin (Siberia)
  [[73.0, 66.0], [69.0, 61.0], [77.0, 61.0], [83.0, 54.0]],
  // Yenisey River Basin (Siberia)
  [[86.0, 70.0], [87.0, 61.0], [92.0, 56.0], [94.0, 51.0]],
  // Lena River Basin (Eastern Siberia)
  [[127.0, 72.0], [124.0, 64.0], [120.0, 60.0], [105.0, 53.0]],
  // Lake Baikal Corridor
  [[103.0, 51.5], [107.0, 53.0], [110.0, 55.5]],

  // --- MIDDLE EAST INTERNAL LINES ---
  // Arabian Peninsula Ridge
  [[36.0, 26.0], [40.0, 24.0], [46.7, 24.7], [50.0, 25.0], [55.3, 25.2]],
  // Tigris - Euphrates Corridor
  [[37.0, 37.0], [41.0, 35.0], [44.4, 33.3], [47.8, 30.5]],
  // Zagros Mountain Spine (Iran)
  [[46.0, 37.0], [49.0, 34.0], [51.5, 32.5], [55.0, 29.0], [59.0, 27.0]],

  // --- SOUTH ASIA (PAKISTAN & INDIA) INTERNAL LINES ---
  // Indus River Basin (Pakistan)
  [[75.0, 35.0], [73.0, 33.7], [71.5, 30.2], [68.4, 25.4], [67.0, 24.9]],
  // Himalayan Mountain Arc
  [[72.0, 35.5], [75.0, 34.5], [78.0, 32.0], [83.0, 29.0], [88.0, 27.5], [93.0, 28.0]],
  // Ganges - Yamuna Corridor
  [[77.2, 28.6], [80.0, 26.5], [83.0, 25.5], [88.4, 22.6]],
  // Western Ghats (India)
  [[73.0, 20.0], [74.0, 15.0], [76.0, 11.0], [77.5, 8.5]],

  // --- EAST ASIA INTERNAL LINES ---
  // Yangtze River Corridor
  [[104.0, 30.5], [109.0, 30.5], [114.3, 30.6], [119.0, 31.5], [121.5, 31.2]],
  // Yellow River Corridor
  [[103.0, 36.0], [110.0, 38.0], [111.0, 34.5], [116.0, 36.0], [119.0, 37.5]],
  // Japan Central Spine
  [[131.0, 32.0], [135.0, 34.5], [139.0, 36.5], [141.0, 39.0], [142.0, 43.0]],

  // --- SOUTH AMERICA INTERNAL LINES ---
  // Andes Mountain Spine
  [[-73.0, 10.0], [-76.0, 4.0], [-78.5, -0.2], [-76.0, -9.0], [-72.0, -15.0], [-69.0, -22.0], [-70.0, -33.0], [-72.0, -42.0], [-72.0, -52.0]],
  // Amazon River Corridor
  [[-75.0, -4.0], [-70.0, -3.5], [-60.0, -3.1], [-54.0, -2.0], [-48.5, -1.4]],
  // Parana / La Plata Corridor
  [[-50.0, -20.0], [-55.0, -25.0], [-59.0, -30.0], [-58.4, -34.6]],

  // --- NORTH AMERICA INTERNAL LINES ---
  // Appalachian Ridge
  [[-84.0, 35.0], [-80.0, 38.0], [-76.0, 41.0], [-72.0, 44.0], [-68.0, 46.0]],
  // Mississippi River Basin
  [[-93.0, 45.0], [-91.0, 41.0], [-90.0, 36.0], [-90.1, 29.9]],
  // Rocky Mountains Spine
  [[-114.0, 32.0], [-111.0, 36.0], [-107.0, 40.0], [-109.0, 44.0], [-114.0, 48.0], [-118.0, 52.0], [-125.0, 58.0]],
  // Great Lakes & St. Lawrence Corridor
  [[-92.0, 47.0], [-87.0, 45.0], [-82.0, 44.0], [-79.0, 43.5], [-76.0, 44.5], [-71.0, 47.0], [-68.0, 48.5]],

  // --- ADDITIONAL SOUTH AMERICA INTERNAL LINES ---
  // Orinoco & Guiana Corridor
  [[-67.0, 6.0], [-64.0, 8.0], [-61.0, 8.5]],
  // Brazilian Highlands Spine
  [[-48.0, -15.0], [-45.0, -18.0], [-44.0, -22.0], [-48.0, -25.0]],
];

// -------------------------------------------------------------
// POINT-IN-POLYGON & INDEXED WIREFRAME MESH GENERATOR (LAZY)
// Fills continents with dense, intricate, holographic detailing lines
// -------------------------------------------------------------
const DEG_TO_RAD = Math.PI / 180;
const PITCH_RAD = -14 * DEG_TO_RAD;
const COS_PITCH = Math.cos(PITCH_RAD);
const SIN_PITCH = Math.sin(PITCH_RAD);

interface UnitPoint {
  xb: number;
  yb: number;
  zb: number;
}

function toUnitPoint(lonDeg: number, latDeg: number, altitude = 0): UnitPoint {
  const lon = lonDeg * DEG_TO_RAD;
  const lat = latDeg * DEG_TO_RAD;
  const scale = 1 + altitude;
  const cosLat = Math.cos(lat) * scale;
  return {
    xb: cosLat * Math.sin(lon),
    yb: Math.sin(lat) * scale,
    zb: cosLat * Math.cos(lon),
  };
}

function isPointInPoly(pt: [number, number], poly: [number, number][]): boolean {
  const x = pt[0];
  const y = pt[1];
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

interface IndexedWireframeMesh {
  xb: Float32Array;
  yb: Float32Array;
  zb: Float32Array;
  edges: Uint16Array; // paired [idxA, idxB]
}

function buildIndexedWireframeMesh(dLat: number, dLon: number): IndexedWireframeMesh {
  const verts: UnitPoint[] = [];
  const edgeList: number[] = [];

  const closedPolys = CONTINENT_POLYGONS.filter((p) => {
    if (p.length < 4) return false;
    const first = p[0];
    const last = p[p.length - 1];
    return Math.hypot(first[0] - last[0], first[1] - last[1]) < 0.1;
  });

  closedPolys.forEach((poly) => {
    let minLon = 180;
    let maxLon = -180;
    let minLat = 90;
    let maxLat = -90;

    for (const pt of poly) {
      if (pt[0] < minLon) minLon = pt[0];
      if (pt[0] > maxLon) maxLon = pt[0];
      if (pt[1] < minLat) minLat = pt[1];
      if (pt[1] > maxLat) maxLat = pt[1];
    }

    const interiorCoords: [number, number][] = [];
    const interiorVertIdx: number[] = [];
    let rowIdx = 0;
    for (let lat = minLat + dLat * 0.5; lat < maxLat; lat += dLat) {
      const lonOffset = rowIdx % 2 === 1 ? dLon * 0.5 : 0;
      for (let lon = minLon + dLon * 0.5; lon < maxLon; lon += dLon) {
        const pt: [number, number] = [lon + lonOffset, lat];
        if (isPointInPoly(pt, poly)) {
          interiorVertIdx.push(verts.length);
          verts.push(toUnitPoint(pt[0], pt[1]));
          interiorCoords.push(pt);
        }
      }
      rowIdx++;
    }

    const maxDist = dLon * 1.45;
    const minDist = dLon * 0.30;
    for (let i = 0; i < interiorCoords.length; i++) {
      const p1 = interiorCoords[i];
      const idx1 = interiorVertIdx[i];
      let connections = 0;
      for (let j = i + 1; j < interiorCoords.length; j++) {
        const p2 = interiorCoords[j];
        const dist = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]);
        if (dist >= minDist && dist <= maxDist) {
          edgeList.push(idx1, interiorVertIdx[j]);
          connections++;
          if (connections >= 6) break;
        }
      }

      for (let k = 0; k < poly.length; k++) {
        const bp = poly[k];
        const bDist = Math.hypot(p1[0] - bp[0], p1[1] - bp[1]);
        if (bDist >= minDist && bDist <= maxDist * 1.15) {
          const bIdx = verts.length;
          verts.push(toUnitPoint(bp[0], bp[1]));
          edgeList.push(idx1, bIdx);
          break;
        }
      }
    }
  });

  const n = verts.length;
  const xb = new Float32Array(n);
  const yb = new Float32Array(n);
  const zb = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    xb[i] = verts[i].xb;
    yb[i] = verts[i].yb;
    zb[i] = verts[i].zb;
  }

  return {
    xb,
    yb,
    zb,
    edges: new Uint16Array(edgeList),
  };
}

// -------------------------------------------------------------
// EXTENSIVE NETWORK NODES (Glowing Circular Dots - ZERO PLUS SIGNS)
// Comprehensive coverage across Top Horizon, Continents & Oceans
// -------------------------------------------------------------
interface NetworkNode {
  id: number;
  lon: number;
  lat: number;
  name: string;
  isMajor?: boolean; // Major hub cities: circular glowing aura + bright white core (NO PLUS SIGNS)
  size: number;
}

const NETWORK_NODES: NetworkNode[] = [
  // --- NORTHERN & ARCTIC (0 - 7) ---
  { id: 0, lon: 15.5, lat: 78.0, name: 'Svalbard', isMajor: true, size: 2.6 },
  { id: 1, lon: 18.9, lat: 69.6, name: 'Tromso', size: 2.0 },
  { id: 2, lon: 33.1, lat: 68.9, name: 'Murmansk', size: 2.0 },
  { id: 3, lon: -21.9, lat: 64.1, name: 'Reykjavik', isMajor: true, size: 2.4 },
  { id: 4, lon: -149.9, lat: 61.2, name: 'Anchorage', isMajor: true, size: 2.4 },
  { id: 5, lon: 88.2, lat: 69.3, name: 'Norilsk', size: 2.0 },
  { id: 6, lon: 129.7, lat: 62.0, name: 'Yakutsk', size: 2.0 },
  { id: 7, lon: -51.7, lat: 64.2, name: 'Nuuk', size: 2.0 },

  // --- AFRICA (8 - 25) ---
  { id: 8, lon: 31.2, lat: 30.0, name: 'Cairo', isMajor: true, size: 3.2 },
  { id: 9, lon: 29.9, lat: 31.2, name: 'Alexandria', size: 2.0 },
  { id: 10, lon: 13.2, lat: 32.9, name: 'Tripoli', size: 2.0 },
  { id: 11, lon: 10.2, lat: 36.8, name: 'Tunis', size: 2.0 },
  { id: 12, lon: 3.0, lat: 36.7, name: 'Algiers', size: 2.0 },
  { id: 13, lon: -7.6, lat: 33.6, name: 'Casablanca', isMajor: true, size: 2.6 },
  { id: 14, lon: -17.4, lat: 14.7, name: 'Dakar', isMajor: true, size: 2.6 },
  { id: 15, lon: 3.4, lat: 6.5, name: 'Lagos', isMajor: true, size: 3.0 },
  { id: 16, lon: 7.5, lat: 9.1, name: 'Abuja', size: 2.0 },
  { id: 17, lon: -0.2, lat: 5.6, name: 'Accra', size: 2.0 },
  { id: 18, lon: 15.3, lat: -4.3, name: 'Kinshasa', isMajor: true, size: 2.6 },
  { id: 19, lon: 38.7, lat: 9.0, name: 'Addis Ababa', size: 2.2 },
  { id: 20, lon: 36.8, lat: -1.3, name: 'Nairobi', isMajor: true, size: 2.8 },
  { id: 21, lon: 39.3, lat: -6.8, name: 'Dar es Salaam', size: 2.0 },
  { id: 22, lon: 13.2, lat: -8.8, name: 'Luanda', size: 2.2 },
  { id: 23, lon: 28.0, lat: -26.2, name: 'Johannesburg', isMajor: true, size: 3.0 },
  { id: 24, lon: 18.4, lat: -33.9, name: 'Cape Town', isMajor: true, size: 2.6 },
  { id: 25, lon: 47.5, lat: -18.9, name: 'Antananarivo', size: 2.0 },

  // --- EUROPE (26 - 42) ---
  { id: 26, lon: -0.1, lat: 51.5, name: 'London', isMajor: true, size: 3.2 },
  { id: 27, lon: -3.2, lat: 55.9, name: 'Edinburgh', size: 2.0 },
  { id: 28, lon: -6.3, lat: 53.3, name: 'Dublin', size: 2.0 },
  { id: 29, lon: 2.3, lat: 48.9, name: 'Paris', isMajor: true, size: 3.0 },
  { id: 30, lon: -3.7, lat: 40.4, name: 'Madrid', isMajor: true, size: 2.6 },
  { id: 31, lon: -9.1, lat: 38.7, name: 'Lisbon', size: 2.2 },
  { id: 32, lon: 12.5, lat: 41.9, name: 'Rome', isMajor: true, size: 2.6 },
  { id: 33, lon: 9.2, lat: 45.5, name: 'Milan', size: 2.2 },
  { id: 34, lon: 8.7, lat: 50.1, name: 'Frankfurt', isMajor: true, size: 2.8 },
  { id: 35, lon: 13.4, lat: 52.5, name: 'Berlin', size: 2.4 },
  { id: 36, lon: 4.9, lat: 52.4, name: 'Amsterdam', size: 2.2 },
  { id: 37, lon: 16.4, lat: 48.2, name: 'Vienna', size: 2.2 },
  { id: 38, lon: 21.0, lat: 52.2, name: 'Warsaw', size: 2.2 },
  { id: 39, lon: 23.7, lat: 38.0, name: 'Athens', size: 2.2 },
  { id: 40, lon: 29.0, lat: 41.0, name: 'Istanbul', isMajor: true, size: 2.8 },
  { id: 41, lon: 18.1, lat: 59.3, name: 'Stockholm', size: 2.2 },
  { id: 42, lon: 37.6, lat: 55.8, name: 'Moscow', isMajor: true, size: 3.0 },

  // --- MIDDLE EAST & CENTRAL / SOUTH ASIA (43 - 55) ---
  { id: 43, lon: 55.3, lat: 25.3, name: 'Dubai', isMajor: true, size: 3.2 },
  { id: 44, lon: 46.7, lat: 24.7, name: 'Riyadh', size: 2.4 },
  { id: 45, lon: 51.5, lat: 25.3, name: 'Doha', size: 2.0 },
  { id: 46, lon: 44.4, lat: 33.3, name: 'Baghdad', size: 2.2 },
  { id: 47, lon: 51.4, lat: 35.7, name: 'Tehran', size: 2.4 },
  { id: 48, lon: 73.0, lat: 33.7, name: 'Islamabad', size: 2.2 },
  { id: 49, lon: 67.0, lat: 24.9, name: 'Karachi', isMajor: true, size: 2.8 },
  { id: 50, lon: 74.3, lat: 31.5, name: 'Lahore', size: 2.2 },
  { id: 51, lon: 77.2, lat: 28.6, name: 'New Delhi', isMajor: true, size: 3.2 },
  { id: 52, lon: 72.8, lat: 19.1, name: 'Mumbai', isMajor: true, size: 3.0 },
  { id: 53, lon: 77.6, lat: 13.0, name: 'Bengaluru', size: 2.4 },
  { id: 54, lon: 90.4, lat: 23.8, name: 'Dhaka', size: 2.2 },
  { id: 55, lon: 79.9, lat: 6.9, name: 'Colombo', size: 2.0 },

  // --- EAST ASIA, SE ASIA & OCEANIA (56 - 69) ---
  { id: 56, lon: 100.5, lat: 13.8, name: 'Bangkok', size: 2.4 },
  { id: 57, lon: 103.8, lat: 1.35, name: 'Singapore', isMajor: true, size: 3.2 },
  { id: 58, lon: 101.7, lat: 3.1, name: 'Kuala Lumpur', size: 2.2 },
  { id: 59, lon: 106.8, lat: -6.2, name: 'Jakarta', size: 2.4 },
  { id: 60, lon: 121.0, lat: 14.6, name: 'Manila', size: 2.2 },
  { id: 61, lon: 114.2, lat: 22.3, name: 'Hong Kong', isMajor: true, size: 3.0 },
  { id: 62, lon: 121.5, lat: 31.2, name: 'Shanghai', isMajor: true, size: 3.2 },
  { id: 63, lon: 116.4, lat: 39.9, name: 'Beijing', isMajor: true, size: 3.2 },
  { id: 64, lon: 127.0, lat: 37.6, name: 'Seoul', isMajor: true, size: 2.8 },
  { id: 65, lon: 139.7, lat: 35.7, name: 'Tokyo', isMajor: true, size: 3.4 },
  { id: 66, lon: 135.5, lat: 34.7, name: 'Osaka', size: 2.4 },
  { id: 67, lon: 151.2, lat: -33.9, name: 'Sydney', isMajor: true, size: 3.0 },
  { id: 68, lon: 144.9, lat: -37.8, name: 'Melbourne', size: 2.4 },
  { id: 69, lon: 174.8, lat: -36.8, name: 'Auckland', size: 2.0 },

  // --- THE AMERICAS (70 - 85) ---
  { id: 70, lon: -74.0, lat: 40.7, name: 'New York', isMajor: true, size: 3.4 },
  { id: 71, lon: -71.1, lat: 42.4, name: 'Boston', size: 2.2 },
  { id: 72, lon: -77.0, lat: 38.9, name: 'Washington DC', size: 2.4 },
  { id: 73, lon: -87.6, lat: 41.9, name: 'Chicago', isMajor: true, size: 2.8 },
  { id: 74, lon: -79.4, lat: 43.7, name: 'Toronto', size: 2.4 },
  { id: 75, lon: -80.2, lat: 25.8, name: 'Miami', isMajor: true, size: 2.6 },
  { id: 76, lon: -118.2, lat: 34.1, name: 'Los Angeles', isMajor: true, size: 3.0 },
  { id: 77, lon: -122.4, lat: 37.8, name: 'San Francisco', isMajor: true, size: 2.8 },
  { id: 78, lon: -99.1, lat: 19.4, name: 'Mexico City', isMajor: true, size: 2.8 },
  { id: 79, lon: -74.1, lat: 4.7, name: 'Bogota', size: 2.2 },
  { id: 80, lon: -77.0, lat: -12.0, name: 'Lima', size: 2.2 },
  { id: 81, lon: -70.7, lat: -33.4, name: 'Santiago', size: 2.2 },
  { id: 82, lon: -58.4, lat: -34.6, name: 'Buenos Aires', isMajor: true, size: 2.8 },
  { id: 83, lon: -46.6, lat: -23.5, name: 'Sao Paulo', isMajor: true, size: 3.2 },
  { id: 84, lon: -43.2, lat: -22.9, name: 'Rio de Janeiro', size: 2.4 },
  { id: 85, lon: -47.9, lat: -15.8, name: 'Brasilia', size: 2.2 },

  // --- OCEANIC RELAYS & ISLAND HUBS (86 - 91) ---
  { id: 86, lon: -25.7, lat: 37.7, name: 'Azores Junction', size: 2.0 },
  { id: 87, lon: -64.8, lat: 32.3, name: 'Bermuda Marine', size: 2.0 },
  { id: 88, lon: -23.5, lat: 14.9, name: 'Cape Verde', size: 2.0 },
  { id: 89, lon: -157.8, lat: 21.3, name: 'Honolulu', isMajor: true, size: 2.4 },
  { id: 90, lon: 178.4, lat: -18.1, name: 'Fiji Marine', size: 1.8 },
  { id: 91, lon: 55.5, lat: -4.7, name: 'Seychelles Hub', size: 1.8 },
];

const ALL_NETWORK_NODES: NetworkNode[] = NETWORK_NODES;

// Curated Short Hyperbolic Communication Arcs (Long-distance transcontinental, low arc height, moving data dots)
interface CommArc {
  from: number;
  to: number;
  arcHeight: number;
}

const GRAND_COMM_ARCS: CommArc[] = [
  // Major Long-Distance Transcontinental & Inter-Oceanic Lines (Low, sleek arc heights: 0.035 to 0.055)
  { from: 26, to: 70, arcHeight: 0.05 },  // London -> New York (Transatlantic)
  { from: 29, to: 70, arcHeight: 0.05 },  // Paris -> New York
  { from: 30, to: 83, arcHeight: 0.055 }, // Madrid -> Sao Paulo (South Atlantic)
  { from: 14, to: 85, arcHeight: 0.045 }, // Dakar -> Brasilia
  { from: 13, to: 23, arcHeight: 0.055 }, // Casablanca -> Johannesburg (Full Africa corridor)
  { from: 26, to: 8, arcHeight: 0.045 },  // London -> Cairo (Europe to Africa)
  { from: 29, to: 43, arcHeight: 0.05 },  // Paris -> Dubai
  { from: 34, to: 42, arcHeight: 0.04 },  // Frankfurt -> Moscow
  { from: 42, to: 63, arcHeight: 0.055 }, // Moscow -> Beijing (Trans-Eurasian)
  { from: 42, to: 65, arcHeight: 0.055 }, // Moscow -> Tokyo
  { from: 8, to: 23, arcHeight: 0.05 },   // Cairo -> Johannesburg
  { from: 8, to: 43, arcHeight: 0.04 },   // Cairo -> Dubai
  { from: 43, to: 52, arcHeight: 0.04 },  // Dubai -> Mumbai
  { from: 48, to: 62, arcHeight: 0.045 }, // Islamabad -> Shanghai
  { from: 52, to: 57, arcHeight: 0.045 }, // Mumbai -> Singapore
  { from: 57, to: 67, arcHeight: 0.055 }, // Singapore -> Sydney (Asia to Australia)
  { from: 63, to: 65, arcHeight: 0.04 },  // Beijing -> Tokyo
  { from: 65, to: 67, arcHeight: 0.055 }, // Tokyo -> Sydney
  { from: 70, to: 75, arcHeight: 0.04 },  // New York -> Miami
  { from: 75, to: 79, arcHeight: 0.045 }, // Miami -> Bogota
  { from: 79, to: 82, arcHeight: 0.05 },  // Bogota -> Buenos Aires
  { from: 80, to: 82, arcHeight: 0.045 }, // Lima -> Buenos Aires
  { from: 70, to: 73, arcHeight: 0.04 },  // New York -> Chicago
  { from: 73, to: 4, arcHeight: 0.05 },   // Chicago -> Anchorage
  { from: 3, to: 26, arcHeight: 0.04 },   // Reykjavik -> London
  { from: 0, to: 8, arcHeight: 0.055 },   // Svalbard -> Cairo
  { from: 2, to: 42, arcHeight: 0.04 },   // Murmansk -> Moscow
  { from: 8, to: 20, arcHeight: 0.045 },  // Cairo -> Nairobi
  { from: 20, to: 23, arcHeight: 0.045 }, // Nairobi -> Johannesburg
  { from: 15, to: 23, arcHeight: 0.05 },  // Lagos -> Johannesburg
  { from: 15, to: 8, arcHeight: 0.045 },  // Lagos -> Cairo
  { from: 51, to: 57, arcHeight: 0.05 },  // New Delhi -> Singapore
  { from: 57, to: 61, arcHeight: 0.04 },  // Singapore -> Hong Kong
  { from: 61, to: 65, arcHeight: 0.045 }, // Hong Kong -> Tokyo
  { from: 41, to: 42, arcHeight: 0.04 },  // Stockholm -> Moscow
  { from: 31, to: 13, arcHeight: 0.04 },  // Lisbon -> Casablanca
  { from: 4, to: 65, arcHeight: 0.055 },  // Anchorage -> Tokyo (North Pacific)
  { from: 73, to: 70, arcHeight: 0.04 },  // Chicago -> New York
  { from: 13, to: 15, arcHeight: 0.05 },  // Casablanca -> Lagos
  { from: 43, to: 20, arcHeight: 0.05 },  // Dubai -> Nairobi
  { from: 77, to: 65, arcHeight: 0.055 }, // San Francisco -> Tokyo
  { from: 89, to: 65, arcHeight: 0.05 },  // Honolulu -> Tokyo
  { from: 76, to: 89, arcHeight: 0.05 },  // Los Angeles -> Honolulu
];

// Coordinate Grid Matrix (Delicate Lat/Lon Matrix Lines)
const LATITUDE_RINGS = [60, 45, 30, 15, 0, -15, -30, -45];
const LONGITUDE_MERIDIANS = [
  -180, -150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150,
];

// Unified 3D Spherical Projection with View Pitch Tilt (used for dynamic pulses)
function project3D(
  lonDeg: number,
  latDeg: number,
  cosRot: number,
  sinRot: number,
  cx: number,
  cy: number,
  R: number,
  parX = 0,
  parY = 0,
  altitude = 0
) {
  const lon = lonDeg * DEG_TO_RAD;
  const lat = latDeg * DEG_TO_RAD;

  const r = R * (1 + altitude);
  const cosLat = Math.cos(lat);
  const xb = cosLat * Math.sin(lon);
  const yb = Math.sin(lat);
  const zb = cosLat * Math.cos(lon);

  const x0 = xb * cosRot + zb * sinRot;
  const z0 = zb * cosRot - xb * sinRot;

  // Pitch rotation around X axis
  const y1 = yb * COS_PITCH - z0 * SIN_PITCH;
  const z1 = yb * SIN_PITCH + z0 * COS_PITCH;

  return {
    x: cx + x0 * r + parX,
    y: cy - y1 * r + parY,
    z: z1,
    fade: clamp(z1 / 0.18),
  };
}

// Fast cached projection helper for static precomputed unit-sphere coordinates
interface PolyCache {
  xb: Float32Array;
  yb: Float32Array;
  zb: Float32Array;
  px: Float32Array;
  py: Float32Array;
  pz: Float32Array;
}

function createPolyCache(coords: [number, number][]): PolyCache {
  const n = coords.length;
  const xb = new Float32Array(n);
  const yb = new Float32Array(n);
  const zb = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const u = toUnitPoint(coords[i][0], coords[i][1]);
    xb[i] = u.xb;
    yb[i] = u.yb;
    zb[i] = u.zb;
  }
  return {
    xb,
    yb,
    zb,
    px: new Float32Array(n),
    py: new Float32Array(n),
    pz: new Float32Array(n),
  };
}

function createGlowSprite(rgb: number[], size = 64, softStop = 0.25): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const gCtx = c.getContext('2d');
  if (!gCtx) return null;
  const half = size / 2;
  const grad = gCtx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(255,255,255,0.96)');
  grad.addColorStop(softStop, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.78)`);
  grad.addColorStop(0.58, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.24)`);
  grad.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
  gCtx.fillStyle = grad;
  gCtx.fillRect(0, 0, size, size);
  return c;
}

interface StarItem {
  nx: number;
  ny: number;
  r: number;
  p: number;
}

interface DataPulse {
  arcIdx: number;
  u: number;
}

interface MeshEdge {
  from: number;
  to: number;
}

export default function HeroGlobeExperience() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isSettled, setIsSettled] = useState(false);
  const forceSettleRef = useRef(false);

  const handleSkip = useCallback(() => {
    forceSettleRef.current = true;
    setIsSettled(true);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rawCtx = canvas.getContext('2d');
    if (!rawCtx) return;
    const ctx: CanvasRenderingContext2D = rawCtx;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      forceSettleRef.current = true;
      setIsSettled(true);
    } else {
      forceSettleRef.current = false;
      setIsSettled(false);
    }

    // Ensure no stale intro-active scroll/visibility lock lingers on root elements
    document.documentElement.classList.remove('intro-active');
    document.body.classList.remove('intro-active');

    const logoImg = new Image();
    let logoTriedFallback = false;
    logoImg.onerror = () => {
      if (!logoTriedFallback) {
        logoTriedFallback = true;
        logoImg.src = '/logo.png';
      }
    };
    logoImg.src = '/_next/image?url=%2Flogo.png&w=384&q=85';

    // Offscreen glow sprites (eliminates per-frame createRadialGradient & shadowBlur stalls)
    const cyanSprite = createGlowSprite(MAP_BRIGHT_CYAN, 64, 0.24);
    const goldSprite = createGlowSprite(GOLD, 64, 0.24);

    let W = 0;
    let H = 0;
    let dpr = 1;
    let cachedCardTarget: { cx: number; cy: number; R: number; valid: boolean } = {
      cx: 0,
      cy: 0,
      R: 0,
      valid: false,
    };

    let stars: StarItem[] = [];
    let pulses: DataPulse[] = [];
    let meshEdges: MeshEdge[] = [];
    let airArcs: CommArc[] = [];

    // Lazy precomputed unit-sphere caches (built once in setup)
    let polyCaches: PolyCache[] = [];
    let internalCaches: PolyCache[] = [];
    let latCaches: PolyCache[] = [];
    let lonCaches: PolyCache[] = [];
    let arcCaches: PolyCache[] = [];
    let nodeUnitPts: UnitPoint[] = [];
    const nodePx = new Float32Array(ALL_NETWORK_NODES.length);
    const nodePy = new Float32Array(ALL_NETWORK_NODES.length);
    const nodePz = new Float32Array(ALL_NETWORK_NODES.length);
    const nodeFadeArr = new Float32Array(ALL_NETWORK_NODES.length);
    const nodeProxArr = new Float32Array(ALL_NETWORK_NODES.length);

    let wireMesh: IndexedWireframeMesh | null = null;
    let wirePx = new Float32Array(0);
    let wirePy = new Float32Array(0);
    let wirePz = new Float32Array(0);
    let lastWireIsMobile: boolean | null = null;

    const startTime = performance.now();
    let prevFrameTime = startTime;
    let lastMobileDrawTime = 0;
    let running = true;
    let initRafId = 0;
    let animId = 0;
    let rot = (-16 * Math.PI) / 180;

    let mouseX = -9999;
    let mouseY = -9999;
    let isMouseInHero = false;
    let currentParallaxX = 0;
    let currentParallaxY = 0;
    let targetParallaxX = 0;
    let targetParallaxY = 0;
    let cachedCanvasLeft = 0;
    let cachedCanvasTop = 0;
    let cachedCanvasRight = 0;
    let cachedCanvasBottom = 0;

    const updateCardTargetCache = () => {
      if (!canvas) return;
      const heroRect = canvas.getBoundingClientRect();
      cachedCanvasLeft = heroRect.left;
      cachedCanvasTop = heroRect.top;
      cachedCanvasRight = heroRect.right;
      cachedCanvasBottom = heroRect.bottom;

      const isMobile = (W || heroRect.width) < 900;
      const wRef = W || heroRect.width || window.innerWidth;
      const hRef = H || heroRect.height || window.innerHeight;
      const cardEl = document.querySelector('.hero-visual');
      if (cardEl) {
        const cRect = cardEl.getBoundingClientRect();
        if (cRect.width > 50 && cRect.height > 50) {
          const cx_card = cRect.left - heroRect.left + cRect.width / 2;
          const R_card = isMobile
            ? Math.max(cRect.width * 0.9, 360)
            : Math.max(cRect.width * 1.15, 560);
          const targetApexY = cRect.top - heroRect.top + cRect.height * (isMobile ? 0.36 : 0.38);
          cachedCardTarget = {
            cx: cx_card,
            cy: targetApexY + R_card,
            R: R_card,
            valid: true,
          };
          return;
        }
      }
      cachedCardTarget = {
        cx: isMobile ? wRef * 0.5 : wRef * 0.75,
        cy: isMobile ? hRef * 0.82 : hRef * 0.90,
        R: isMobile ? Math.max(wRef * 0.75, 360) : Math.max(wRef * 0.38, 560),
        valid: false,
      };
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (W < 900) return; // Touch devices do not need continuous hover parallax calculations
      if (
        e.clientX >= cachedCanvasLeft &&
        e.clientX <= cachedCanvasRight &&
        e.clientY >= cachedCanvasTop &&
        e.clientY <= cachedCanvasBottom
      ) {
        isMouseInHero = true;
        mouseX = e.clientX - cachedCanvasLeft;
        mouseY = e.clientY - cachedCanvasTop;

        const nx = (mouseX - W / 2) / (W / 2);
        const ny = (mouseY - H / 2) / (H / 2);
        targetParallaxX = nx * 14;
        targetParallaxY = ny * 10;
      } else {
        isMouseInHero = false;
        targetParallaxX = 0;
        targetParallaxY = 0;
      }
    };

    const handleMouseLeave = () => {
      isMouseInHero = false;
      mouseX = -9999;
      mouseY = -9999;
      targetParallaxX = 0;
      targetParallaxY = 0;
    };

    const handleWindowScroll = () => {
      if (!forceSettleRef.current && window.scrollY > 40) {
        handleSkip();
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('scroll', handleWindowScroll, { passive: true });

    let initialized = false;

    function setup() {
      if (!canvas) return;
      // Batch DOM geometry reads BEFORE mutating canvas width/height to avoid forced synchronous reflow
      const heroParent = canvas.parentElement;
      const nextW = heroParent?.clientWidth || canvas.clientWidth || window.innerWidth;
      const nextH = heroParent?.clientHeight || canvas.clientHeight || window.innerHeight;
      const isMob = nextW < 900;

      W = nextW;
      H = nextH;
      updateCardTargetCache();

      // Render mobile at 0.8x backing scale to reduce full-hero canvas pixel fill-rate by ~36% while preserving sharpness
      dpr = isMob ? 0.8 : Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!initialized) {
        initialized = true;
        stars = Array.from({ length: isMob ? 75 : 120 }, () => ({
          nx: Math.random(),
          ny: Math.random() * 0.85,
          r: Math.random() * 1.3 + 0.25,
          p: Math.random() * Math.PI * 2,
        }));

        // Precompute static continent, internal line, and grid unit-sphere caches
        polyCaches = CONTINENT_POLYGONS.map((poly) => createPolyCache(poly));
        internalCaches = CONTINENT_INTERNAL_LINES.map((line) => createPolyCache(line));

        latCaches = LATITUDE_RINGS.map((latDeg) => {
          const pts: [number, number][] = [];
          for (let lonDeg = -180; lonDeg <= 180; lonDeg += 5) pts.push([lonDeg, latDeg]);
          return createPolyCache(pts);
        });

        lonCaches = LONGITUDE_MERIDIANS.map((lonDeg) => {
          const pts: [number, number][] = [];
          for (let latDeg = -75; latDeg <= 75; latDeg += 5) pts.push([lonDeg, latDeg]);
          return createPolyCache(pts);
        });

        nodeUnitPts = ALL_NETWORK_NODES.map((n) => toUnitPoint(n.lon, n.lat));

        const edgeMap = new Set<string>();
        meshEdges = [];
        const MAX_EDGE_DIST = 0.58;

        for (let i = 0; i < ALL_NETWORK_NODES.length; i++) {
          const pA = nodeUnitPts[i];
          const dists: { j: number; d: number }[] = [];

          for (let j = 0; j < ALL_NETWORK_NODES.length; j++) {
            if (i === j) continue;
            const pB = nodeUnitPts[j];
            const dx = pA.xb - pB.xb;
            const dy = pA.yb - pB.yb;
            const dz = pA.zb - pB.zb;
            const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
            if (d < MAX_EDGE_DIST) dists.push({ j, d });
          }

          dists.sort((a, b) => a.d - b.d);
          const kMax = Math.min(4, dists.length);
          for (let m = 0; m < kMax; m++) {
            const nb = dists[m];
            const a = Math.min(i, nb.j);
            const b = Math.max(i, nb.j);
            const key = `${a}-${b}`;
            if (!edgeMap.has(key)) {
              edgeMap.add(key);
              meshEdges.push({ from: a, to: b });
            }
          }
        }

        const airArcMap = new Set<string>();
        airArcs = [];

        GRAND_COMM_ARCS.forEach((arc) => {
          const a = Math.min(arc.from, arc.to);
          const b = Math.max(arc.from, arc.to);
          airArcMap.add(`${a}-${b}`);
          airArcs.push(arc);
        });

        for (let i = 0; i < ALL_NETWORK_NODES.length; i += 2) {
          const pA = nodeUnitPts[i];
          const dists: { j: number; d: number }[] = [];

          for (let j = 0; j < ALL_NETWORK_NODES.length; j++) {
            if (i === j) continue;
            const pB = nodeUnitPts[j];
            const dx = pA.xb - pB.xb;
            const dy = pA.yb - pB.yb;
            const dz = pA.zb - pB.zb;
            const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
            if (d >= 0.50 && d <= 1.30) dists.push({ j, d });
          }

          dists.sort((a, b) => a.d - b.d);
          const count = Math.min(2, dists.length);
          for (let m = 0; m < count; m++) {
            const nb = dists[m];
            const a = Math.min(i, nb.j);
            const b = Math.max(i, nb.j);
            const key = `${a}-${b}`;
            if (!airArcMap.has(key)) {
              airArcMap.add(key);
              const arcHeight = Math.min(0.055, Math.max(0.035, nb.d * 0.04));
              airArcs.push({ from: a, to: b, arcHeight });
            }
          }
        }

        // Precompute all airArc step coordinates into unit-sphere caches
        arcCaches = airArcs.map((arc) => {
          const fromNode = ALL_NETWORK_NODES[arc.from];
          const toNode = ALL_NETWORK_NODES[arc.to];
          let dLon = toNode.lon - fromNode.lon;
          if (dLon > 180) dLon -= 360;
          if (dLon < -180) dLon += 360;

          const steps = 22;
          const nPts = steps + 1;
          const xb = new Float32Array(nPts);
          const yb = new Float32Array(nPts);
          const zb = new Float32Array(nPts);
          const height = arc.arcHeight || 0.045;

          for (let sIdx = 0; sIdx <= steps; sIdx++) {
            const k = sIdx / steps;
            const lonK = fromNode.lon + dLon * k;
            const latK = fromNode.lat + (toNode.lat - fromNode.lat) * k;
            const altK = height * Math.sin(k * Math.PI);
            const u = toUnitPoint(lonK, latK, altK);
            xb[sIdx] = u.xb;
            yb[sIdx] = u.yb;
            zb[sIdx] = u.zb;
          }

          return {
            xb,
            yb,
            zb,
            px: new Float32Array(nPts),
            py: new Float32Array(nPts),
            pz: new Float32Array(nPts),
          };
        });
      }

      if (lastWireIsMobile !== isMob) {
        lastWireIsMobile = isMob;
        wireMesh = buildIndexedWireframeMesh(isMob ? 4.6 : 2.5, isMob ? 5.4 : 2.9);
        const vLen = wireMesh.xb.length;
        wirePx = new Float32Array(vLen);
        wirePy = new Float32Array(vLen);
        wirePz = new Float32Array(vLen);
      }
    }

    let transitionTriggered = false;
    let morphStart: { cx: number; cy: number; R: number } | null = null;

    function computeGeometry(t: number) {
      const isMobile = W < 900;

      const R_full = Math.max(W, H) * (isMobile ? 0.78 : 0.85);
      const cx_full = W * 0.5;
      const cy_full = H + R_full * 0.58;

      const cx_card = cachedCardTarget.cx || (isMobile ? W * 0.5 : W * 0.75);
      const cy_card = cachedCardTarget.cy || (isMobile ? H * 0.82 : H * 0.90);
      const R_card =
        cachedCardTarget.R ||
        (isMobile ? Math.max(W * 0.75, 360) : Math.max(W * 0.38, 560));

      if (forceSettleRef.current || prefersReducedMotion) {
        return {
          cx: cx_card,
          cy: cy_card,
          R: R_card,
          lift: 0,
          progress: 1,
          isSettled: true,
        };
      }

      const TRANSITION_START = 4.6;
      const TRANSITION_DURATION = 2.4;
      const TRANSITION_END = TRANSITION_START + TRANSITION_DURATION;

      if (t < TRANSITION_START) {
        const rise = ease(t / 2.0);
        const lift = (1 - rise) * H * 0.45;
        morphStart = { cx: cx_full, cy: cy_full, R: R_full };
        return {
          cx: cx_full,
          cy: cy_full,
          R: R_full,
          lift,
          progress: 0,
          isSettled: false,
        };
      } else if (t >= TRANSITION_START && t < TRANSITION_END) {
        if (!transitionTriggered) {
          transitionTriggered = true;
          updateCardTargetCache();
        }

        const startGeom = morphStart || { cx: cx_full, cy: cy_full, R: R_full };
        const morphProgress = (t - TRANSITION_START) / TRANSITION_DURATION;
        const eased = easeInOutCubic(morphProgress);
        const cx = startGeom.cx + (cx_card - startGeom.cx) * eased;
        const cy = startGeom.cy + (cy_card - startGeom.cy) * eased;
        const R = startGeom.R + (R_card - startGeom.R) * eased;
        return {
          cx,
          cy,
          R,
          lift: 0,
          progress: eased,
          isSettled: false,
        };
      } else {
        if (!transitionTriggered) {
          transitionTriggered = true;
        }
        if (!forceSettleRef.current) {
          forceSettleRef.current = true;
          setIsSettled(true);
        }
        return {
          cx: cx_card,
          cy: cy_card,
          R: R_card,
          lift: 0,
          progress: 1,
          isSettled: true,
        };
      }
    }

    function state(t: number, settled: boolean) {
      if (settled || forceSettleRef.current) {
        return { rise: 1, net: 1, logo: 1, wave: 9999 };
      }
      return {
        rise: ease(t / 2.0),
        net: clamp((t - 1.2) / 2.0),
        logo: ease((t - 2.8) / 1.8),
        wave: Math.max(0, (t - 3.8) / 2.0) * Math.max(W, H) * 1.4,
      };
    }

    function logoBox(
      s: { logo: number },
      t: number,
      cx: number,
      cy: number,
      R: number,
      settled: boolean
    ) {
      const isMobile = W < 900;
      const size = settled
        ? (isMobile ? 125 : 180)
        : Math.min(R * 0.32, 175);

      const apexY = cy - R;
      const desiredRestY = settled
        ? apexY - size - 10
        : apexY - size * 0.88;

      const topSafeMargin = isMobile ? 62 : 76;
      const restY = Math.max(topSafeMargin, desiredRestY);

      const startY = apexY + size * 0.55;
      const float = settled ? Math.sin(t * 1.5) * 6 : 0;
      const y = startY + (restY - startY) * s.logo + float;

      return { x: cx - size / 2, y, size, c: { x: cx, y: y + size / 2 } };
    }

    let isVisible = true;
    let isTabVisible = typeof document !== 'undefined' ? !document.hidden : true;

    function projectCached(
      cache: PolyCache,
      cosRot: number,
      sinRot: number,
      cx: number,
      cy: number,
      R: number,
      parX: number,
      parY: number
    ) {
      const len = cache.xb.length;
      const xbArr = cache.xb;
      const ybArr = cache.yb;
      const zbArr = cache.zb;
      const pxArr = cache.px;
      const pyArr = cache.py;
      const pzArr = cache.pz;
      for (let i = 0; i < len; i++) {
        const xb = xbArr[i];
        const yb = ybArr[i];
        const zb = zbArr[i];
        const x0 = xb * cosRot + zb * sinRot;
        const z0 = zb * cosRot - xb * sinRot;
        const y1 = yb * COS_PITCH - z0 * SIN_PITCH;
        const z1 = yb * SIN_PITCH + z0 * COS_PITCH;
        pxArr[i] = cx + x0 * R + parX;
        pyArr[i] = cy - y1 * R + parY;
        pzArr[i] = z1;
      }
    }

    // Reusable per-frame scratch buffers and cached gradients (zero per-frame GC allocations)
    const starBuckets: StarItem[][] = [[], [], []];
    const cyanMesh: number[] = [];
    const goldMesh: number[] = [];
    const hotMesh: number[] = [];
    const cyanArcMidPts: number[] = [];
    const goldArcMidPts: number[] = [];
    const cyanArcPaths: number[][] = [];
    const goldArcPaths: number[][] = [];
    const majorDotsX: number[] = [];
    const majorDotsY: number[] = [];
    const majorDotsR: number[] = [];
    const minorDotsX: number[] = [];
    const minorDotsY: number[] = [];
    const minorDotsR: number[] = [];

    let cachedBodyGrad: CanvasGradient | null = null;
    let cachedBodyKey = '';
    let cachedHazeGrad: CanvasGradient | null = null;
    let cachedHazeKey = '';
    let cachedGlowGrad: CanvasGradient | null = null;
    let cachedGlowKey = '';

    function draw(now: number) {
      if (!running || !isVisible || !isTabVisible) {
        animId = 0;
        return;
      }

      const isMob = W < 900;

      // Smooth 30fps pacing on mobile and ~40fps on desktop prevents main-thread TBT stalls
      const minFrameMs = isMob ? 32 : 24;
      if (now - lastMobileDrawTime < minFrameMs) {
        animId = requestAnimationFrame(draw);
        return;
      }
      lastMobileDrawTime = now;

      const t = Math.max(0, (now - startTime) / 1000);
      const geom = computeGeometry(t);

      const dt = Math.min((now - prevFrameTime) / 1000, 0.05);
      prevFrameTime = now;

      // Smooth mouse parallax lerp
      currentParallaxX += (targetParallaxX - currentParallaxX) * 0.08;
      currentParallaxY += (targetParallaxY - currentParallaxY) * 0.08;

      const s = state(t, geom.isSettled);

      // Delta-time rotation keeps visual rotation speed identical across 30/60/120Hz displays
      const speedBoost = isMouseInHero ? (currentParallaxX / 14) * 0.0003 : 0;
      const rotPerFrame = (geom.isSettled ? 0.0005 : 0.0004) + speedBoost;
      rot += rotPerFrame * (dt * 60);

      const cosRot = Math.cos(rot);
      const sinRot = Math.sin(rot);

      ctx.clearRect(0, 0, W, H);

      const introFade = clamp(t / 0.6);
      ctx.globalAlpha = introFade;

      ctx.save();
      ctx.translate(0, geom.lift);

      const L = logoBox(s, t, geom.cx, geom.cy, geom.R, geom.isSettled);

      const goldAmt = (px: number, py: number) => {
        if (s.wave <= 0) return 0;
        const dx = px - L.c.x;
        const dy = py - L.c.y;
        const d2 = dx * dx + dy * dy;
        const maxD = s.wave;
        if (d2 >= maxD * maxD) return 0;
        return clamp((s.wave - Math.sqrt(d2)) / 160);
      };

      const rimGold = goldAmt(geom.cx, geom.cy - geom.R);
      const rimC = mix(BLUE, GOLD, rimGold * 0.7);

      // 1. Twinkling Stars in background space (batched into 3 twinkle opacity buckets)
      starBuckets[0].length = 0;
      starBuckets[1].length = 0;
      starBuckets[2].length = 0;
      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        const tw = 0.5 + 0.5 * Math.sin(t * 2 + st.p);
        const bIdx = tw < 0.33 ? 0 : tw < 0.66 ? 1 : 2;
        starBuckets[bIdx].push(st);
      }
      const bucketAlphas = [0.22 * s.rise, 0.44 * s.rise, 0.64 * s.rise];
      for (let bIdx = 0; bIdx < 3; bIdx++) {
        const list = starBuckets[bIdx];
        if (list.length === 0) continue;
        ctx.fillStyle = `rgba(200,225,255,${bucketAlphas[bIdx].toFixed(3)})`;
        ctx.beginPath();
        let hasArcStars = false;
        for (let i = 0; i < list.length; i++) {
          const st = list[i];
          const sx = st.nx * W + currentParallaxX * 0.2;
          const sy = st.ny * H - geom.lift + currentParallaxY * 0.2;
          if (st.r <= 1.25) {
            const d = st.r * 2;
            ctx.fillRect(sx - st.r, sy - st.r, d, d);
          } else {
            hasArcStars = true;
            ctx.moveTo(sx + st.r, sy);
            ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
          }
        }
        if (hasArcStars) ctx.fill();
      }

      // 2. Soft Atmospheric Nebula Glow behind Earth (cached gradient when geometry/phase steady)
      const qCx = Math.round(geom.cx);
      const qCy = Math.round(geom.cy);
      const qR = Math.round(geom.R);
      const glowR = Math.min(geom.R * 0.55, Math.max(W, H) * 0.48);
      const glowKey = `${qCx}:${qCy}:${qR}:${Math.round(rimGold * 20)}:${Math.round(s.rise * 20)}`;
      if (!cachedGlowGrad || cachedGlowKey !== glowKey) {
        cachedGlowKey = glowKey;
        const g = ctx.createRadialGradient(geom.cx, geom.cy - geom.R, 0, geom.cx, geom.cy - geom.R, glowR);
        g.addColorStop(0, rgba(rimC, 0.30 * s.rise));
        g.addColorStop(0.35, rgba(rimC, 0.13 * s.rise));
        g.addColorStop(0.7, rgba(rimC, 0.03 * s.rise));
        g.addColorStop(1, rgba(rimC, 0));
        cachedGlowGrad = g;
      }
      ctx.fillStyle = cachedGlowGrad;
      ctx.beginPath();
      ctx.arc(geom.cx, geom.cy - geom.R, Math.max(0, glowR), 0, Math.PI * 2);
      ctx.fill();

      // 3. Rising Logo behind Earth (during intro rise only)
      if (!geom.isSettled && s.logo > 0 && s.logo < 0.9) {
        if (goldSprite) {
          const prevA = ctx.globalAlpha;
          ctx.globalAlpha = introFade * 0.42 * s.logo;
          ctx.drawImage(goldSprite, L.c.x - L.size, L.c.y - L.size, L.size * 2, L.size * 2);
          ctx.globalAlpha = prevA;
        }
        if (logoImg.complete && logoImg.naturalWidth > 0) {
          ctx.drawImage(logoImg, L.x, L.y, L.size, L.size);
        }
      }

      // 4. Earth Sphere Body (Deep midnight blue radial base, cached once geometry settles)
      const geomKey = `${qCx}:${qCy}:${qR}`;
      if (!cachedBodyGrad || cachedBodyKey !== geomKey) {
        cachedBodyKey = geomKey;
        const b = ctx.createRadialGradient(
          geom.cx,
          geom.cy - geom.R * 0.88,
          Math.max(0, geom.R * 0.05),
          geom.cx,
          geom.cy,
          Math.max(0, geom.R)
        );
        b.addColorStop(0, '#0d2866');
        b.addColorStop(0.45, '#06163b');
        b.addColorStop(0.85, '#030a1e');
        b.addColorStop(1, '#020617');
        cachedBodyGrad = b;
      }
      ctx.fillStyle = cachedBodyGrad;
      ctx.beginPath();
      ctx.arc(geom.cx, geom.cy, Math.max(0, geom.R), 0, Math.PI * 2);
      ctx.fill();

      // -------------------------------------------------------------
      // 5. WORLD MAP & SURFACE NETWORK (Inside Earth Body Clip)
      // -------------------------------------------------------------
      ctx.save();
      ctx.beginPath();
      ctx.arc(geom.cx, geom.cy, Math.max(0, geom.R), 0, Math.PI * 2);
      ctx.clip();

      // Upper atmosphere haze wash inside top limb
      const hazeKey = `${geomKey}:${Math.round(s.rise * 20)}`;
      if (!cachedHazeGrad || cachedHazeKey !== hazeKey) {
        cachedHazeKey = hazeKey;
        const h = ctx.createRadialGradient(
          geom.cx,
          geom.cy - geom.R,
          0,
          geom.cx,
          geom.cy - geom.R,
          Math.max(0, geom.R * 0.65)
        );
        h.addColorStop(0, rgba([100, 200, 255], 0.20 * s.rise));
        h.addColorStop(0.5, rgba([50, 140, 240], 0.07 * s.rise));
        h.addColorStop(1, 'rgba(0, 10, 30, 0)');
        cachedHazeGrad = h;
      }
      ctx.fillStyle = cachedHazeGrad;
      ctx.beginPath();
      ctx.arc(geom.cx, geom.cy, Math.max(0, geom.R), 0, Math.PI * 2);
      ctx.fill();

      // Project all network nodes once using cached unit-sphere coordinates
      const nCount = nodeUnitPts.length;
      const hoverRadius = 130;
      for (let i = 0; i < nCount; i++) {
        const u = nodeUnitPts[i];
        const x0 = u.xb * cosRot + u.zb * sinRot;
        const z0 = u.zb * cosRot - u.xb * sinRot;
        const y1 = u.yb * COS_PITCH - z0 * SIN_PITCH;
        const z1 = u.yb * SIN_PITCH + z0 * COS_PITCH;
        const px = geom.cx + x0 * geom.R + currentParallaxX;
        const py = geom.cy - y1 * geom.R + currentParallaxY;
        nodePx[i] = px;
        nodePy[i] = py;
        nodePz[i] = z1;
        nodeFadeArr[i] = clamp(z1 / 0.18);

        if (!isMob && isMouseInHero && z1 > 0) {
          const dist = Math.hypot(px - mouseX, py - mouseY);
          nodeProxArr[i] = dist < hoverRadius ? Math.pow(1 - dist / hoverRadius, 1.4) : 0;
        } else {
          nodeProxArr[i] = 0;
        }
      }

      // --- 5A. Planetary Latitude & Longitude Matrix Lines (batched) ---
      ctx.beginPath();
      for (let rIdx = 0; rIdx < latCaches.length; rIdx++) {
        const c = latCaches[rIdx];
        projectCached(c, cosRot, sinRot, geom.cx, geom.cy, geom.R, currentParallaxX, currentParallaxY);
        let started = false;
        for (let i = 0; i < c.px.length; i++) {
          if (c.pz[i] > 0.04) {
            if (!started) {
              ctx.moveTo(c.px[i], c.py[i]);
              started = true;
            } else {
              ctx.lineTo(c.px[i], c.py[i]);
            }
          } else {
            started = false;
          }
        }
      }
      for (let mIdx = 0; mIdx < lonCaches.length; mIdx++) {
        const c = lonCaches[mIdx];
        projectCached(c, cosRot, sinRot, geom.cx, geom.cy, geom.R, currentParallaxX, currentParallaxY);
        let started = false;
        for (let i = 0; i < c.px.length; i++) {
          if (c.pz[i] > 0.04) {
            if (!started) {
              ctx.moveTo(c.px[i], c.py[i]);
              started = true;
            } else {
              ctx.lineTo(c.px[i], c.py[i]);
            }
          } else {
            started = false;
          }
        }
      }
      ctx.strokeStyle = rgba(BLUE, 0.06 * s.rise);
      ctx.lineWidth = 0.45;
      ctx.stroke();

      // --- 5B0 & 5B. CONTINENT FILL & LUMINOUS OUTLINES (single projection + single fill pass!) ---
      ctx.fillStyle = rgba(MAP_ELECTRIC, 0.08 * s.rise);
      ctx.beginPath();
      let hasFilledContinent = false;
      for (let pIdx = 0; pIdx < polyCaches.length; pIdx++) {
        const c = polyCaches[pIdx];
        projectCached(c, cosRot, sinRot, geom.cx, geom.cy, geom.R, currentParallaxX, currentParallaxY);
        let allFront = true;
        for (let i = 0; i < c.pz.length; i++) {
          if (c.pz[i] <= 0.04) {
            allFront = false;
            break;
          }
        }
        if (allFront) {
          hasFilledContinent = true;
          for (let i = 0; i < c.px.length; i++) {
            if (i === 0) ctx.moveTo(c.px[i], c.py[i]);
            else ctx.lineTo(c.px[i], c.py[i]);
          }
          ctx.closePath();
        }
      }
      if (hasFilledContinent) {
        ctx.fill();
      }

      // Batched continent outlines with dual-stroke glow (replaces expensive shadowBlur!)
      ctx.beginPath();
      for (let pIdx = 0; pIdx < polyCaches.length; pIdx++) {
        const c = polyCaches[pIdx];
        let started = false;
        for (let i = 0; i < c.px.length; i++) {
          if (c.pz[i] > 0.02) {
            if (!started) {
              ctx.moveTo(c.px[i], c.py[i]);
              started = true;
            } else {
              ctx.lineTo(c.px[i], c.py[i]);
            }
          } else {
            started = false;
          }
        }
      }
      ctx.strokeStyle = rgba(MAP_BRIGHT_CYAN, 0.22 * s.rise);
      ctx.lineWidth = 4.2;
      ctx.stroke();
      ctx.strokeStyle = rgba(MAP_BRIGHT_CYAN, 0.88 * s.rise);
      ctx.lineWidth = 1.35;
      ctx.stroke();

      // --- 5B2. CONTINENT INTERNAL DETAIL LINES (batched single stroke) ---
      ctx.beginPath();
      for (let lIdx = 0; lIdx < internalCaches.length; lIdx++) {
        const c = internalCaches[lIdx];
        projectCached(c, cosRot, sinRot, geom.cx, geom.cy, geom.R, currentParallaxX, currentParallaxY);
        let started = false;
        for (let i = 0; i < c.px.length; i++) {
          if (c.pz[i] > 0.02) {
            if (!started) {
              ctx.moveTo(c.px[i], c.py[i]);
              started = true;
            } else {
              ctx.lineTo(c.px[i], c.py[i]);
            }
          } else {
            started = false;
          }
        }
      }
      ctx.strokeStyle = rgba(MAP_BRIGHT_CYAN, 0.52 * s.rise);
      ctx.lineWidth = 0.85;
      ctx.stroke();

      // --- 5B3. CONTINENT INTERNAL WIREFRAME LATTICE (indexed vertices projected once!) ---
      if (wireMesh) {
        const wXb = wireMesh.xb;
        const wYb = wireMesh.yb;
        const wZb = wireMesh.zb;
        const vCount = wXb.length;
        for (let i = 0; i < vCount; i++) {
          const xb = wXb[i];
          const yb = wYb[i];
          const zb = wZb[i];
          const x0 = xb * cosRot + zb * sinRot;
          const z0 = zb * cosRot - xb * sinRot;
          const y1 = yb * COS_PITCH - z0 * SIN_PITCH;
          const z1 = yb * SIN_PITCH + z0 * COS_PITCH;
          wirePx[i] = geom.cx + x0 * geom.R + currentParallaxX;
          wirePy[i] = geom.cy - y1 * geom.R + currentParallaxY;
          wirePz[i] = z1;
        }

        const edges = wireMesh.edges;
        ctx.beginPath();
        for (let i = 0; i < edges.length; i += 2) {
          const a = edges[i];
          const b = edges[i + 1];
          if (wirePz[a] > 0.02 && wirePz[b] > 0.02) {
            ctx.moveTo(wirePx[a], wirePy[a]);
            ctx.lineTo(wirePx[b], wirePy[b]);
          }
        }
        ctx.strokeStyle = rgba(MAP_BRIGHT_CYAN, 0.40 * s.rise);
        ctx.lineWidth = 0.55;
        ctx.stroke();
      }

      // --- 5C. Extensive Polygonal Mesh Topology (reusable scratch buffers) ---
      cyanMesh.length = 0;
      goldMesh.length = 0;
      hotMesh.length = 0;
      for (let i = 0; i < meshEdges.length; i++) {
        const edge = meshEdges[i];
        const a = edge.from;
        const b = edge.to;
        if (nodePz[a] > 0 && nodePz[b] > 0) {
          const lineFade = Math.min(nodeFadeArr[a], nodeFadeArr[b]) * s.rise;
          if (lineFade <= 0.02) continue;
          const maxProx = Math.max(nodeProxArr[a], nodeProxArr[b]);
          if (maxProx > 0.15) {
            hotMesh.push(nodePx[a], nodePy[a], nodePx[b], nodePy[b]);
          } else {
            const mx = (nodePx[a] + nodePx[b]) * 0.5;
            const my = (nodePy[a] + nodePy[b]) * 0.5;
            const g = goldAmt(mx, my);
            if (g > 0.5) goldMesh.push(nodePx[a], nodePy[a], nodePx[b], nodePy[b]);
            else cyanMesh.push(nodePx[a], nodePy[a], nodePx[b], nodePy[b]);
          }
        }
      }
      if (cyanMesh.length > 0) {
        ctx.beginPath();
        for (let i = 0; i < cyanMesh.length; i += 4) {
          ctx.moveTo(cyanMesh[i], cyanMesh[i + 1]);
          ctx.lineTo(cyanMesh[i + 2], cyanMesh[i + 3]);
        }
        ctx.strokeStyle = rgba(BLUE, 0.12 * s.rise);
        ctx.lineWidth = 0.48;
        ctx.stroke();
      }
      if (goldMesh.length > 0) {
        ctx.beginPath();
        for (let i = 0; i < goldMesh.length; i += 4) {
          ctx.moveTo(goldMesh[i], goldMesh[i + 1]);
          ctx.lineTo(goldMesh[i + 2], goldMesh[i + 3]);
        }
        ctx.strokeStyle = rgba(GOLD, 0.14 * s.rise);
        ctx.lineWidth = 0.52;
        ctx.stroke();
      }
      if (hotMesh.length > 0) {
        ctx.beginPath();
        for (let i = 0; i < hotMesh.length; i += 4) {
          ctx.moveTo(hotMesh[i], hotMesh[i + 1]);
          ctx.lineTo(hotMesh[i + 2], hotMesh[i + 3]);
        }
        ctx.strokeStyle = rgba(GOLD, 0.28 * s.rise);
        ctx.lineWidth = 0.72;
        ctx.stroke();
      }

      // --- 5D. Network Nodes: Sprite Blits + Batched Center Dot Fill ---
      const baseAlpha = ctx.globalAlpha;
      majorDotsX.length = 0;
      majorDotsY.length = 0;
      majorDotsR.length = 0;
      minorDotsX.length = 0;
      minorDotsY.length = 0;
      minorDotsR.length = 0;

      for (let i = 0; i < nCount; i++) {
        if (nodePz[i] <= 0.02) continue;
        const nodeFade = nodeFadeArr[i] * s.rise;
        if (nodeFade <= 0.02) continue;

        const px = nodePx[i];
        const py = nodePy[i];
        const node = ALL_NETWORK_NODES[i];
        const g = goldAmt(px, py);
        const prox = nodeProxArr[i];
        const tPulse = 1 + 0.12 * Math.sin(t * 3.2 + i * 0.55);

        if (node.isMajor) {
          const sz = (node.size * (1 + g * 0.25) + prox * 1.6) * tPulse;
          const lightRadius = sz * 4.6;
          if (cyanSprite && g < 0.95) {
            ctx.globalAlpha = baseAlpha * nodeFade * (1 - g);
            ctx.drawImage(cyanSprite, px - lightRadius, py - lightRadius, lightRadius * 2, lightRadius * 2);
          }
          if (goldSprite && g > 0.05) {
            ctx.globalAlpha = baseAlpha * nodeFade * g;
            ctx.drawImage(goldSprite, px - lightRadius, py - lightRadius, lightRadius * 2, lightRadius * 2);
          }
          majorDotsX.push(px);
          majorDotsY.push(py);
          majorDotsR.push(sz * 0.65);
        } else {
          const sz = (node.size + prox * 1.0) * tPulse;
          const lightRadius = sz * 3.2;
          if (cyanSprite && g < 0.95) {
            ctx.globalAlpha = baseAlpha * nodeFade * (1 - g) * 0.85;
            ctx.drawImage(cyanSprite, px - lightRadius, py - lightRadius, lightRadius * 2, lightRadius * 2);
          }
          if (goldSprite && g > 0.05) {
            ctx.globalAlpha = baseAlpha * nodeFade * g * 0.85;
            ctx.drawImage(goldSprite, px - lightRadius, py - lightRadius, lightRadius * 2, lightRadius * 2);
          }
          minorDotsX.push(px);
          minorDotsY.push(py);
          minorDotsR.push(sz * 0.55);
        }
      }
      ctx.globalAlpha = baseAlpha;
      if (majorDotsX.length > 0) {
        ctx.fillStyle = rgba([255, 255, 255], s.rise);
        ctx.beginPath();
        for (let i = 0; i < majorDotsX.length; i++) {
          const r = majorDotsR[i];
          ctx.moveTo(majorDotsX[i] + r, majorDotsY[i]);
          ctx.arc(majorDotsX[i], majorDotsY[i], r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      if (minorDotsX.length > 0) {
        ctx.fillStyle = rgba([255, 255, 255], 0.94 * s.rise);
        ctx.beginPath();
        for (let i = 0; i < minorDotsX.length; i++) {
          const r = minorDotsR[i];
          ctx.moveTo(minorDotsX[i] + r, minorDotsY[i]);
          ctx.arc(minorDotsX[i], minorDotsY[i], r, 0, Math.PI * 2);
        }
        ctx.fill();
      }

      ctx.restore(); // End clipping inside Earth body

      // -------------------------------------------------------------
      // 6. LONG 3D NETWORK LINES WITH LOW ARC HEIGHT & MOVING DOTS
      // -------------------------------------------------------------
      cyanArcMidPts.length = 0;
      goldArcMidPts.length = 0;
      cyanArcPaths.length = 0;
      goldArcPaths.length = 0;

      for (let aIdx = 0; aIdx < arcCaches.length; aIdx++) {
        const arc = airArcs[aIdx];
        if (nodePz[arc.from] <= -0.15 && nodePz[arc.to] <= -0.15) continue;
        const ac = arcCaches[aIdx];
        projectCached(ac, cosRot, sinRot, geom.cx, geom.cy, geom.R, currentParallaxX, currentParallaxY);
        const midIdx = 11; // steps / 2
        if (ac.pz[midIdx] <= -0.1) continue;

        const g = goldAmt(ac.px[midIdx], ac.py[midIdx]);
        const maxProx = Math.max(nodeProxArr[arc.from], nodeProxArr[arc.to]);
        const isGoldOrHot = g > 0.45 || maxProx > 0.15;

        const segCoords: number[] = [];
        let hasValid = false;
        let prevValid = false;
        for (let i = 0; i < ac.px.length; i++) {
          if (ac.pz[i] > -0.08) {
            segCoords.push(prevValid ? 1 : 0, ac.px[i], ac.py[i]);
            prevValid = true;
            hasValid = true;
          } else {
            prevValid = false;
          }
        }
        if (hasValid) {
          if (isGoldOrHot) goldArcPaths.push(segCoords);
          else cyanArcPaths.push(segCoords);
        }

        if (ac.pz[midIdx] > 0.04) {
          if (isGoldOrHot) goldArcMidPts.push(ac.px[midIdx], ac.py[midIdx]);
          else cyanArcMidPts.push(ac.px[midIdx], ac.py[midIdx]);
        }
      }

      const strokeArcBatch = (paths: number[][], col: number[]) => {
        if (paths.length === 0) return;
        ctx.beginPath();
        for (let p = 0; p < paths.length; p++) {
          const coords = paths[p];
          for (let i = 0; i < coords.length; i += 3) {
            if (coords[i] === 0) ctx.moveTo(coords[i + 1], coords[i + 2]);
            else ctx.lineTo(coords[i + 1], coords[i + 2]);
          }
        }
        ctx.strokeStyle = rgba(col, 0.18 * s.rise);
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.strokeStyle = rgba(col, 0.58 * s.rise);
        ctx.lineWidth = 0.95;
        ctx.stroke();
      };

      strokeArcBatch(cyanArcPaths, MAP_BRIGHT_CYAN);
      strokeArcBatch(goldArcPaths, GOLD);

      if (cyanArcMidPts.length > 0 || goldArcMidPts.length > 0) {
        ctx.fillStyle = rgba([255, 255, 255], 0.90 * s.rise);
        ctx.beginPath();
        for (let i = 0; i < cyanArcMidPts.length; i += 2) {
          ctx.moveTo(cyanArcMidPts[i] + 1.4, cyanArcMidPts[i + 1]);
          ctx.arc(cyanArcMidPts[i], cyanArcMidPts[i + 1], 1.4, 0, Math.PI * 2);
        }
        for (let i = 0; i < goldArcMidPts.length; i += 2) {
          ctx.moveTo(goldArcMidPts[i] + 1.4, goldArcMidPts[i + 1]);
          ctx.arc(goldArcMidPts[i], goldArcMidPts[i + 1], 1.4, 0, Math.PI * 2);
        }
        ctx.fill();
      }

      // Continuous Data Pulses travelling along 3D Space Arcs
      if (s.net > 0.70 && pulses.length < (isMob ? 12 : 24) && Math.random() < 0.45) {
        if (airArcs.length) {
          pulses.push({
            arcIdx: Math.floor(Math.random() * airArcs.length),
            u: 0,
          });
        }
      }

      const pulseStep = 0.015 * (dt * 60);
      let writeIdx = 0;
      for (let i = 0; i < pulses.length; i++) {
        const p = pulses[i];
        p.u += pulseStep;
        if (p.u < 1) {
          pulses[writeIdx++] = p;
        }
      }
      pulses.length = writeIdx;
      for (let i = 0; i < pulses.length; i++) {
        const pulse = pulses[i];
        const arc = airArcs[pulse.arcIdx];
        if (!arc) continue;
        const fromNode = ALL_NETWORK_NODES[arc.from];
        const toNode = ALL_NETWORK_NODES[arc.to];

        let dLon = toNode.lon - fromNode.lon;
        if (dLon > 180) dLon -= 360;
        if (dLon < -180) dLon += 360;

        const u = pulse.u;
        const lonU = fromNode.lon + dLon * u;
        const latU = fromNode.lat + (toNode.lat - fromNode.lat) * u;
        const altU = (arc.arcHeight || 0.045) * Math.sin(u * Math.PI);
        const pPulse = project3D(
          lonU,
          latU,
          cosRot,
          sinRot,
          geom.cx,
          geom.cy,
          geom.R,
          currentParallaxX,
          currentParallaxY,
          altU
        );

        if (pPulse.z > -0.06) {
          const g = goldAmt(pPulse.x, pPulse.y);
          const sprite = g > 0.5 ? goldSprite : cyanSprite;
          if (sprite) {
            ctx.drawImage(sprite, pPulse.x - 6, pPulse.y - 6, 12, 12);
          }
          ctx.fillStyle = 'rgba(255, 255, 255, 0.98)';
          ctx.beginPath();
          ctx.arc(pPulse.x, pPulse.y, 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 7. Luminous Golden Horizon Rim Corona (multi-layer smooth strokes without software shadowBlur)
      const rimAngle = Math.PI * 0.55;
      const coronaColor = geom.isSettled ? GOLD : mix(BLUE, GOLD, rimGold * 0.7);
      ctx.lineCap = 'round';
      // Wide soft outer corona halo
      ctx.strokeStyle = rgba(coronaColor, 0.14 * s.rise);
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(geom.cx, geom.cy, Math.max(0, geom.R + 2), -Math.PI / 2 - rimAngle, -Math.PI / 2 + rimAngle);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = rgba(coronaColor, (0.55 - i * 0.11) * s.rise);
        ctx.lineWidth = 2.0 + i * 2.8;
        ctx.beginPath();
        ctx.arc(
          geom.cx,
          geom.cy,
          Math.max(0, geom.R + i * 1.5),
          -Math.PI / 2 - rimAngle,
          -Math.PI / 2 + rimAngle
        );
        ctx.stroke();
      }

      // 8. DCS Logo & Golden Glow in Hero / Settled State
      if (geom.isSettled || s.logo >= 0.9) {
        const glowA =
          0.42 * s.logo * (geom.isSettled ? 0.88 + 0.12 * Math.sin(t * 2) : 1);
        if (goldSprite) {
          const rLogo = Math.max(0, L.size * 0.85);
          const prevA = ctx.globalAlpha;
          ctx.globalAlpha = introFade * glowA * 1.15;
          ctx.drawImage(goldSprite, L.c.x - rLogo, L.c.y - rLogo, rLogo * 2, rLogo * 2);
          ctx.globalAlpha = prevA;
        }
        if (logoImg.complete && logoImg.naturalWidth > 0) {
          ctx.drawImage(logoImg, L.x, L.y, L.size, L.size);
        }
      }

      // 9. Periodic Gold Ripple expanding from Logo (every ~3s in hero state)
      if (geom.isSettled) {
        const rp = Math.max(0, Math.min(1, ((t % 3) + 3) % 3 / 3));
        const rippleR = Math.max(0, L.size * 0.52 + rp * geom.R * 0.75);
        ctx.strokeStyle = rgba(GOLD, 0.40 * (1 - rp));
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(L.c.x, L.c.y, rippleR, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 10. Expanding Energy Wave Ring from Logo during intro
      if (!geom.isSettled && s.wave > 0 && s.wave < Math.max(W, H) * 1.4) {
        const waveR = Math.max(0, s.wave);
        ctx.strokeStyle = rgba(GOLD, 0.50 * (1 - waveR / (Math.max(W, H) * 1.4)));
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(L.c.x, L.c.y, waveR, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
      ctx.globalAlpha = 1.0;

      if (running && isVisible && isTabVisible) {
        animId = requestAnimationFrame(draw);
      } else {
        animId = 0;
      }
    }

    let resizeTimer: NodeJS.Timeout | null = null;
    const handleResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(setup, 100);
    };
    window.addEventListener('resize', handleResize, { passive: true });

    let cacheRafId = 0;
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        if (cacheRafId) return;
        cacheRafId = requestAnimationFrame(() => {
          cacheRafId = 0;
          updateCardTargetCache();
        });
      });
      const cardEl = document.querySelector('.hero-visual');
      if (cardEl) resizeObserver.observe(cardEl);
      if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);
    }

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isVisible && running && !animId && !initRafId) {
        prevFrameTime = performance.now();
        animId = requestAnimationFrame(draw);
      } else if (!isTabVisible && animId) {
        cancelAnimationFrame(animId);
        animId = 0;
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Visibility observer to pause canvas rendering when off-screen
    let observer: IntersectionObserver | null = null;
    try {
      observer = new IntersectionObserver(
        ([entry]) => {
          const visible = entry.isIntersecting;
          if (visible !== isVisible) {
            isVisible = visible;
            if (isVisible && isTabVisible && running && !animId && !initRafId) {
              prevFrameTime = performance.now();
              animId = requestAnimationFrame(draw);
            } else if (!isVisible && animId) {
              cancelAnimationFrame(animId);
              animId = 0;
            }
          }
        },
        { rootMargin: '100px 0px 100px 0px' }
      );
      if (containerRef.current) observer.observe(containerRef.current);
    } catch {
      isVisible = true;
    }

    // Split initial setup and first canvas draw across rAF frames to avoid blocking hydration frame
    initRafId = requestAnimationFrame(() => {
      initRafId = 0;
      if (!running) return;
      setup();
      animId = requestAnimationFrame(() => {
        animId = 0;
        if (!running) return;
        prevFrameTime = performance.now();
        animId = requestAnimationFrame(draw);
      });
    });

    return () => {
      running = false;
      if (initRafId) cancelAnimationFrame(initRafId);
      if (cacheRafId) cancelAnimationFrame(cacheRafId);
      if (resizeTimer) clearTimeout(resizeTimer);
      if (animId) cancelAnimationFrame(animId);
      animId = 0;
      observer?.disconnect();
      resizeObserver?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('scroll', handleWindowScroll);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="hero-globe-layer"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1,
        overflow: 'hidden',
        contain: 'strict',
      }}
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
          willChange: 'transform',
          transform: 'translateZ(0)',
        }}
      />

      {/* Skip button during cinematic entrance */}
      {!isSettled && (
        <button
          onClick={handleSkip}
          type="button"
          className="hero-skip-intro-btn"
          aria-label="Skip to interactive hero"
        >
          Skip &rarr;
        </button>
      )}
    </div>
  );
}
