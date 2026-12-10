import { cleanFloat, formatNumber } from './mathEngine';

export interface UnitDefinition {
  id: string;
  symbol: string;
  nameAr: string;
  nameEn: string;
  /** Factor to convert 1 unit -> base unit (not used for affine temperature) */
  toBase: number;
  subGroup?: string;
}

export interface UnitCategory {
  id: string;
  nameAr: string;
  nameEn: string;
  shortAr: string;
  shortEn: string;
  subGroups?: { id: string; nameAr: string; nameEn: string }[];
  units: UnitDefinition[];
}

export const UNIT_CATEGORIES: UnitCategory[] = [
  {
    id: 'length',
    nameAr: 'الطول والمسافة',
    nameEn: 'Length & Distance',
    shortAr: 'الطول',
    shortEn: 'Length',
    units: [
      { id: 'mm', symbol: 'mm', nameAr: 'ملليمتر', nameEn: 'Millimeter', toBase: 0.001 },
      { id: 'cm', symbol: 'cm', nameAr: 'سنتيمتر', nameEn: 'Centimeter', toBase: 0.01 },
      { id: 'm', symbol: 'm', nameAr: 'متر', nameEn: 'Meter', toBase: 1 },
      { id: 'km', symbol: 'km', nameAr: 'كيلومتر', nameEn: 'Kilometer', toBase: 1000 },
      { id: 'inch', symbol: 'in', nameAr: 'إنش (بوصة)', nameEn: 'Inch', toBase: 0.0254 },
      { id: 'ft', symbol: 'ft', nameAr: 'قدم', nameEn: 'Foot', toBase: 0.3048 },
      { id: 'yard', symbol: 'yd', nameAr: 'ياردة', nameEn: 'Yard', toBase: 0.9144 },
      { id: 'mile', symbol: 'mi', nameAr: 'ميل', nameEn: 'Mile', toBase: 1609.344 },
      { id: 'nmi', symbol: 'nmi', nameAr: 'ميل بحري', nameEn: 'Nautical Mile', toBase: 1852 },
    ],
  },
  {
    id: 'area',
    nameAr: 'المساحة',
    nameEn: 'Area',
    shortAr: 'المساحة',
    shortEn: 'Area',
    units: [
      { id: 'mm2', symbol: 'mm²', nameAr: 'ملليمتر مربع', nameEn: 'Square Millimeter', toBase: 1e-6 },
      { id: 'cm2', symbol: 'cm²', nameAr: 'سنتيمتر مربع', nameEn: 'Square Centimeter', toBase: 1e-4 },
      { id: 'm2', symbol: 'm²', nameAr: 'متر مربع', nameEn: 'Square Meter', toBase: 1 },
      { id: 'km2', symbol: 'km²', nameAr: 'كيلومتر مربع', nameEn: 'Square Kilometer', toBase: 1e6 },
      { id: 'in2', symbol: 'in²', nameAr: 'إنش مربع', nameEn: 'Square Inch', toBase: 0.00064516 },
      { id: 'ft2', symbol: 'ft²', nameAr: 'قدم مربع', nameEn: 'Square Foot', toBase: 0.09290304 },
      { id: 'yd2', symbol: 'yd²', nameAr: 'ياردة مربعة', nameEn: 'Square Yard', toBase: 0.83612736 },
      { id: 'ha', symbol: 'ha', nameAr: 'هكتار', nameEn: 'Hectare', toBase: 10000 },
      { id: 'acre', symbol: 'acre', nameAr: 'فدان (Acre)', nameEn: 'Acre', toBase: 4046.8564224 },
      { id: 'donum_iq', symbol: 'دونم', nameAr: 'دونم عراقي (2500 م²)', nameEn: 'Iraqi Donum (2500 m²)', toBase: 2500 },
    ],
  },
  {
    id: 'volume',
    nameAr: 'الحجم والسعة',
    nameEn: 'Volume & Capacity',
    shortAr: 'الحجم',
    shortEn: 'Volume',
    units: [
      { id: 'mm3', symbol: 'mm³', nameAr: 'ملليمتر مكعب', nameEn: 'Cubic Millimeter', toBase: 1e-9 },
      { id: 'ml', symbol: 'cm³/mL', nameAr: 'ملليلتر / سم³', nameEn: 'Milliliter / cm³', toBase: 1e-6 },
      { id: 'l', symbol: 'L', nameAr: 'لتر', nameEn: 'Liter', toBase: 0.001 },
      { id: 'm3', symbol: 'm³', nameAr: 'متر مكعب', nameEn: 'Cubic Meter', toBase: 1 },
      { id: 'in3', symbol: 'in³', nameAr: 'إنش مكعب', nameEn: 'Cubic Inch', toBase: 1.6387064e-5 },
      { id: 'ft3', symbol: 'ft³', nameAr: 'قدم مكعب', nameEn: 'Cubic Foot', toBase: 0.028316846592 },
      { id: 'gal_us', symbol: 'gal', nameAr: 'غالون أمريكي', nameEn: 'US Gallon', toBase: 0.003785411784 },
      { id: 'bbl', symbol: 'bbl', nameAr: 'برميل نفط', nameEn: 'Oil Barrel', toBase: 0.158987294928 },
    ],
  },
  {
    id: 'mass',
    nameAr: 'الكتلة والوزن',
    nameEn: 'Mass & Weight',
    shortAr: 'الكتلة',
    shortEn: 'Mass',
    units: [
      { id: 'mg', symbol: 'mg', nameAr: 'ملليغرام', nameEn: 'Milligram', toBase: 1e-6 },
      { id: 'g', symbol: 'g', nameAr: 'غرام', nameEn: 'Gram', toBase: 0.001 },
      { id: 'kg', symbol: 'kg', nameAr: 'كيلوغرام', nameEn: 'Kilogram', toBase: 1 },
      { id: 'ton', symbol: 't', nameAr: 'طن متري', nameEn: 'Metric Ton', toBase: 1000 },
      { id: 'oz', symbol: 'oz', nameAr: 'أونصة', nameEn: 'Ounce', toBase: 0.028349523125 },
      { id: 'lb', symbol: 'lb', nameAr: 'باوند (رطل)', nameEn: 'Pound', toBase: 0.45359237 },
    ],
  },
  {
    id: 'time',
    nameAr: 'الزمن',
    nameEn: 'Time',
    shortAr: 'الزمن',
    shortEn: 'Time',
    units: [
      { id: 'ms', symbol: 'ms', nameAr: 'مللي ثانية', nameEn: 'Millisecond', toBase: 0.001 },
      { id: 's', symbol: 's', nameAr: 'ثانية', nameEn: 'Second', toBase: 1 },
      { id: 'min', symbol: 'min', nameAr: 'دقيقة', nameEn: 'Minute', toBase: 60 },
      { id: 'hr', symbol: 'hr', nameAr: 'ساعة', nameEn: 'Hour', toBase: 3600 },
      { id: 'day', symbol: 'day', nameAr: 'يوم', nameEn: 'Day', toBase: 86400 },
      { id: 'wk', symbol: 'wk', nameAr: 'أسبوع', nameEn: 'Week', toBase: 604800 },
      { id: 'yr', symbol: 'yr', nameAr: 'سنة (365.25 يوم)', nameEn: 'Julian Year', toBase: 31557600 },
    ],
  },
  {
    id: 'angle',
    nameAr: 'الزوايا',
    nameEn: 'Angles',
    shortAr: 'الزاوية',
    shortEn: 'Angle',
    units: [
      { id: 'deg', symbol: '°', nameAr: 'درجة', nameEn: 'Degree', toBase: 1 },
      { id: 'rad', symbol: 'rad', nameAr: 'راديان', nameEn: 'Radian', toBase: 180 / Math.PI },
      { id: 'grad', symbol: 'grad', nameAr: 'غراديان', nameEn: 'Gradian', toBase: 0.9 },
      { id: 'arcmin', symbol: '′', nameAr: 'دقيقة قوسية', nameEn: 'Arcminute', toBase: 1 / 60 },
      { id: 'arcsec', symbol: '″', nameAr: 'ثانية قوسية', nameEn: 'Arcsecond', toBase: 1 / 3600 },
    ],
  },
  {
    id: 'force_pressure',
    nameAr: 'القوة والضغط',
    nameEn: 'Force & Pressure',
    shortAr: 'الإجهاد',
    shortEn: 'Stress',
    subGroups: [
      { id: 'pressure', nameAr: 'الضغط والإجهاد', nameEn: 'Pressure & Stress' },
      { id: 'force', nameAr: 'القوة', nameEn: 'Force' },
    ],
    units: [
      // Pressure (base: Pa)
      { id: 'pa', symbol: 'Pa', nameAr: 'باسكال (N/m²)', nameEn: 'Pascal', toBase: 1, subGroup: 'pressure' },
      { id: 'kpa', symbol: 'kPa', nameAr: 'كيلوباسكال', nameEn: 'Kilopascal', toBase: 1000, subGroup: 'pressure' },
      { id: 'mpa', symbol: 'MPa', nameAr: 'ميغاباسكال (N/mm²)', nameEn: 'Megapascal (N/mm²)', toBase: 1e6, subGroup: 'pressure' },
      { id: 'bar', symbol: 'bar', nameAr: 'بار', nameEn: 'Bar', toBase: 1e5, subGroup: 'pressure' },
      { id: 'psi', symbol: 'psi', nameAr: 'رطل/إنش² (psi)', nameEn: 'PSI', toBase: 6894.757293168, subGroup: 'pressure' },
      { id: 'atm', symbol: 'atm', nameAr: 'ضغط جوي', nameEn: 'Atmosphere', toBase: 101325, subGroup: 'pressure' },
      // Force (base: N)
      { id: 'n', symbol: 'N', nameAr: 'نيوتن', nameEn: 'Newton', toBase: 1, subGroup: 'force' },
      { id: 'kn', symbol: 'kN', nameAr: 'كيلونيوتن', nameEn: 'Kilonewton', toBase: 1000, subGroup: 'force' },
      { id: 'kgf', symbol: 'kgf', nameAr: 'كيلوغرام قوة', nameEn: 'Kilogram-force', toBase: 9.80665, subGroup: 'force' },
      { id: 'lbf', symbol: 'lbf', nameAr: 'باوند قوة', nameEn: 'Pound-force', toBase: 4.4482216152605, subGroup: 'force' },
    ],
  },
  {
    id: 'temperature',
    nameAr: 'الحرارة',
    nameEn: 'Temperature',
    shortAr: 'الحرارة',
    shortEn: 'Temp',
    units: [
      { id: 'c', symbol: '°C', nameAr: 'درجة مئوية', nameEn: 'Celsius', toBase: 1 },
      { id: 'f', symbol: '°F', nameAr: 'فهرنهايت', nameEn: 'Fahrenheit', toBase: 1 },
      { id: 'k', symbol: 'K', nameAr: 'كلفن', nameEn: 'Kelvin', toBase: 1 },
    ],
  },
  {
    id: 'speed',
    nameAr: 'السرعة',
    nameEn: 'Speed',
    shortAr: 'السرعة',
    shortEn: 'Speed',
    units: [
      { id: 'ms_speed', symbol: 'm/s', nameAr: 'متر / ثانية', nameEn: 'Meter / second', toBase: 1 },
      { id: 'kmh', symbol: 'km/h', nameAr: 'كيلومتر / ساعة', nameEn: 'Kilometer / hour', toBase: 1 / 3.6 },
      { id: 'mph', symbol: 'mph', nameAr: 'ميل / ساعة', nameEn: 'Mile / hour', toBase: 0.44704 },
      { id: 'knot', symbol: 'kn', nameAr: 'عقدة بحرية', nameEn: 'Knot', toBase: 1852 / 3600 },
      { id: 'fts', symbol: 'ft/s', nameAr: 'قدم / ثانية', nameEn: 'Foot / second', toBase: 0.3048 },
    ],
  },
  {
    id: 'energy_power',
    nameAr: 'الطاقة والقدرة',
    nameEn: 'Energy & Power',
    shortAr: 'الطاقة',
    shortEn: 'Energy',
    subGroups: [
      { id: 'energy', nameAr: 'الطاقة', nameEn: 'Energy' },
      { id: 'power', nameAr: 'القدرة', nameEn: 'Power' },
    ],
    units: [
      // Energy (base: J)
      { id: 'j', symbol: 'J', nameAr: 'جول', nameEn: 'Joule', toBase: 1, subGroup: 'energy' },
      { id: 'kj', symbol: 'kJ', nameAr: 'كيلوجول', nameEn: 'Kilojoule', toBase: 1000, subGroup: 'energy' },
      { id: 'kwh', symbol: 'kWh', nameAr: 'كيلوواط ساعة', nameEn: 'Kilowatt-hour', toBase: 3600000, subGroup: 'energy' },
      { id: 'cal', symbol: 'cal', nameAr: 'سعرة حرارية', nameEn: 'Calorie', toBase: 4.184, subGroup: 'energy' },
      { id: 'kcal', symbol: 'kcal', nameAr: 'كيلو كالوري', nameEn: 'Kilocalorie', toBase: 4184, subGroup: 'energy' },
      { id: 'btu', symbol: 'BTU', nameAr: 'وحدة حرارية بريطانية', nameEn: 'BTU', toBase: 1055.05585262, subGroup: 'energy' },
      // Power (base: W)
      { id: 'w', symbol: 'W', nameAr: 'واط', nameEn: 'Watt', toBase: 1, subGroup: 'power' },
      { id: 'kw', symbol: 'kW', nameAr: 'كيلوواط', nameEn: 'Kilowatt', toBase: 1000, subGroup: 'power' },
      { id: 'hp', symbol: 'HP', nameAr: 'حصان ميكانيكي', nameEn: 'Horsepower', toBase: 745.6998715822702, subGroup: 'power' },
    ],
  },
  {
    id: 'data',
    nameAr: 'البيانات',
    nameEn: 'Digital Data',
    shortAr: 'البيانات',
    shortEn: 'Data',
    units: [
      { id: 'b', symbol: 'B', nameAr: 'بايت', nameEn: 'Byte', toBase: 1 },
      { id: 'kb', symbol: 'KB', nameAr: 'كيلوبايت (1024 B)', nameEn: 'Kilobyte', toBase: 1024 },
      { id: 'mb', symbol: 'MB', nameAr: 'ميغابايت', nameEn: 'Megabyte', toBase: 1024 ** 2 },
      { id: 'gb', symbol: 'GB', nameAr: 'غيغابايت', nameEn: 'Gigabyte', toBase: 1024 ** 3 },
      { id: 'tb', symbol: 'TB', nameAr: 'تيرابايت', nameEn: 'Terabyte', toBase: 1024 ** 4 },
    ],
  },
];

export function convertUnitValue(
  categoryId: string,
  fromUnitId: string,
  toUnitId: string,
  value: number
): number {
  if (!Number.isFinite(value)) return NaN;
  if (fromUnitId === toUnitId) return cleanFloat(value);

  if (categoryId === 'temperature') {
    let celsius = value;
    if (fromUnitId === 'f') celsius = (value - 32) * (5 / 9);
    else if (fromUnitId === 'k') celsius = value - 273.15;

    if (toUnitId === 'c') return cleanFloat(celsius);
    if (toUnitId === 'f') return cleanFloat(celsius * (9 / 5) + 32);
    if (toUnitId === 'k') return cleanFloat(celsius + 273.15);
    return NaN;
  }

  const category = UNIT_CATEGORIES.find((c) => c.id === categoryId);
  if (!category) return NaN;

  const fromUnit = category.units.find((u) => u.id === fromUnitId);
  const toUnit = category.units.find((u) => u.id === toUnitId);
  if (!fromUnit || !toUnit) return NaN;

  if (fromUnit.subGroup && toUnit.subGroup && fromUnit.subGroup !== toUnit.subGroup) {
    return NaN;
  }

  const baseValue = value * fromUnit.toBase;
  return cleanFloat(baseValue / toUnit.toBase);
}

export function formatConvertedValue(value: number, decimals = 3): string {
  if (!Number.isFinite(value)) return '—';
  const cleaned = cleanFloat(value);
  if (Math.abs(cleaned) >= 1e12 || (cleaned !== 0 && Math.abs(cleaned) < 1e-6)) {
    return formatNumber(cleaned, decimals);
  }
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: decimals,
  }).format(cleaned);
}
