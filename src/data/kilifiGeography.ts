export interface KilifiConstituency {
  name: string;
  wards: string[];
}

export const KILIFI_CONSTITUENCIES: KilifiConstituency[] = [
  {
    name: 'Kilifi North',
    wards: [
      'Tezo',
      'Sokoni',
      'Kibarani',
      'Dabaso',
      'Matsangoni',
      'Watamu',
      'Mnarani',
    ],
  },
  {
    name: 'Kilifi South',
    wards: [
      'Junju',
      'Mwarakaya',
      'Shimo La Tewa',
      'Chasimba',
      'Mtepeni',
    ],
  },
  {
    name: 'Malindi',
    wards: [
      'Jilore',
      'Kakuyuni',
      'Ganda',
      'Malindi Town',
      'Shella',
    ],
  },
  {
    name: 'Magarini',
    wards: [
      'Marafa',
      'Magarini',
      'Gongoni',
      'Adu',
      'Garashi',
      'Sabaki',
    ],
  },
  {
    name: 'Ganze',
    wards: [
      'Ganze',
      'Bamba',
      'Jaribuni',
      'Sokoke',
    ],
  },
  {
    name: 'Kaloleni',
    wards: [
      'Mariakani',
      'Kayafungo',
      'Kaloleni',
      'Mwanamwinga',
    ],
  },
  {
    name: 'Rabai',
    wards: [
      'Mwawesa',
      'Ruruma',
      'Kambe-Ribe',
      'Rabai/Kisurutini',
    ],
  },
];

export const ALL_CONSTITUENCY_NAMES = KILIFI_CONSTITUENCIES.map((c) => c.name);

export function getWardsForConstituency(constituencyName: string): string[] {
  const found = KILIFI_CONSTITUENCIES.find((c) => c.name === constituencyName);
  return found ? found.wards : [];
}

export function getAllWards(): string[] {
  return KILIFI_CONSTITUENCIES.flatMap((c) => c.wards);
}
