export interface StandardDimensionItem {
  id: string;
  labelAr: string;
  labelEn: string;
  valueText: string;
  scaleValue?: number;
  scaleUnit?: 'm' | 'cm' | 'mm';
}

export interface StandardCategory {
  id: string;
  titleAr: string;
  titleEn: string;
  items: StandardDimensionItem[];
}

export const ARCHITECTURAL_STANDARDS: StandardCategory[] = [
  {
    id: 'iso_paper',
    titleAr: 'مقاسات الورق (ISO)',
    titleEn: 'Paper Sizes (ISO)',
    items: [
      { id: 'a0', labelAr: 'لوحة A0 المعمارية', labelEn: 'A0 Sheet', valueText: '841 × 1189 mm', scaleValue: 1189, scaleUnit: 'mm' },
      { id: 'a1', labelAr: 'لوحة A1 الهندسية', labelEn: 'A1 Sheet', valueText: '594 × 841 mm', scaleValue: 841, scaleUnit: 'mm' },
      { id: 'a2', labelAr: 'لوحة A2 المتوسطة', labelEn: 'A2 Sheet', valueText: '420 × 594 mm', scaleValue: 594, scaleUnit: 'mm' },
      { id: 'a3', labelAr: 'لوحة A3 العرضية', labelEn: 'A3 Sheet', valueText: '297 × 420 mm', scaleValue: 420, scaleUnit: 'mm' },
      { id: 'a4', labelAr: 'لوحة A4 القياسية', labelEn: 'A4 Sheet', valueText: '210 × 297 mm', scaleValue: 297, scaleUnit: 'mm' },
    ],
  },
  {
    id: 'doors_corridors',
    titleAr: 'الأبواب والممرات',
    titleEn: 'Doors & Corridors',
    items: [
      { id: 'main-door', labelAr: 'باب المدخل الرئيسي', labelEn: 'Main Entrance Door', valueText: '100–120 cm', scaleValue: 1.2, scaleUnit: 'm' },
      { id: 'room-door', labelAr: 'باب الغرف السكنية', labelEn: 'Bedroom / Room Door', valueText: '80–90 cm', scaleValue: 0.9, scaleUnit: 'm' },
      { id: 'bath-door', labelAr: 'باب الحمام والخدمات', labelEn: 'Bathroom Door', valueText: '70–80 cm', scaleValue: 0.8, scaleUnit: 'm' },
      { id: 'door-h', labelAr: 'ارتفاع الباب القياسي', labelEn: 'Standard Door Height', valueText: '210–220 cm', scaleValue: 2.2, scaleUnit: 'm' },
      { id: 'res-corr', labelAr: 'ممر سكني داخلي', labelEn: 'Residential Corridor', valueText: '110–120 cm', scaleValue: 1.2, scaleUnit: 'm' },
      { id: 'pub-corr', labelAr: 'ممر عام / ذوي الهمم', labelEn: 'Public / Accessible Corridor', valueText: '150–180 cm', scaleValue: 1.8, scaleUnit: 'm' },
    ],
  },
  {
    id: 'stairs_ramps',
    titleAr: 'الدرج والمنحدرات',
    titleEn: 'Stairs & Ramps',
    items: [
      { id: 'riser', labelAr: 'ارتفاع القائمة المثالي (R)', labelEn: 'Ideal Riser (R)', valueText: '15–17.5 cm', scaleValue: 16.5, scaleUnit: 'cm' },
      { id: 'tread', labelAr: 'عمق النائمة المثالي (T)', labelEn: 'Ideal Tread (T)', valueText: '28–30 cm', scaleValue: 30, scaleUnit: 'cm' },
      { id: 'blondel', labelAr: 'معيار بلونديل (2R + T)', labelEn: 'Blondel Formula (2R + T)', valueText: '60–64 cm', scaleValue: 62, scaleUnit: 'cm' },
      { id: 'headroom', labelAr: 'أقل خلوص رأسي للدرج', labelEn: 'Minimum Headroom', valueText: '210 cm', scaleValue: 2.1, scaleUnit: 'm' },
      { id: 'handrail', labelAr: 'ارتفاع الدرابزين', labelEn: 'Handrail Height', valueText: '90–100 cm', scaleValue: 1.0, scaleUnit: 'm' },
      { id: 'acc-ramp', labelAr: 'منحدر ذوي الهمم', labelEn: 'Accessible Ramp Slope', valueText: '1:12 (8.3%)' },
      { id: 'car-ramp', labelAr: 'منحدر السيارات', labelEn: 'Car Ramp Slope', valueText: '1:8 (أقصى 1:6)' },
    ],
  },
  {
    id: 'parking',
    titleAr: 'مواقف السيارات',
    titleEn: 'Parking Standards',
    items: [
      { id: 'std-bay', labelAr: 'موقف سيارة قياسي', labelEn: 'Standard Parking Bay', valueText: '2.50 × 5.00 m', scaleValue: 5.0, scaleUnit: 'm' },
      { id: 'acc-bay', labelAr: 'موقف ذوي الهمم', labelEn: 'Accessible Parking Bay', valueText: '3.60 × 5.00 m', scaleValue: 3.6, scaleUnit: 'm' },
      { id: 'aisle', labelAr: 'ممر المناورة باتجاهين', labelEn: 'Two-Way Driveway Aisle', valueText: '6.00 m', scaleValue: 6.0, scaleUnit: 'm' },
      { id: 'garage-h', labelAr: 'أقل ارتفاع صافي للكراج', labelEn: 'Min Garage Clearance', valueText: '2.20–2.40 m', scaleValue: 2.4, scaleUnit: 'm' },
    ],
  },
  {
    id: 'ergonomics_furniture',
    titleAr: 'الأبعاد الإنسانية والأثاث',
    titleEn: 'Ergonomics & Furniture',
    items: [
      { id: 'desk-h', labelAr: 'ارتفاع طاولة الطعام والمكتب', labelEn: 'Dining / Desk Height', valueText: '75 cm', scaleValue: 75, scaleUnit: 'cm' },
      { id: 'chair-h', labelAr: 'ارتفاع مقعد الكرسي', labelEn: 'Chair Seat Height', valueText: '45 cm', scaleValue: 45, scaleUnit: 'cm' },
      { id: 'kitchen-h', labelAr: 'ارتفاع كاونتر المطبخ', labelEn: 'Kitchen Counter Height', valueText: '85–90 cm', scaleValue: 90, scaleUnit: 'cm' },
      { id: 'single-bed', labelAr: 'سرير فردي قياسي', labelEn: 'Single Bed', valueText: '90 × 200 cm', scaleValue: 2.0, scaleUnit: 'm' },
      { id: 'double-bed', labelAr: 'سرير مزدوج قياسي', labelEn: 'Double Bed', valueText: '160–180 × 200 cm', scaleValue: 1.8, scaleUnit: 'm' },
      { id: 'ceil-h', labelAr: 'أقل ارتفاع سقف للغرف', labelEn: 'Min Room Ceiling Height', valueText: '2.80–3.00 m', scaleValue: 3.0, scaleUnit: 'm' },
    ],
  },
];
