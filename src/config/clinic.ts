import type { DentalService, GalleryItem, SectionId, TimeSlot } from '../types/clinic';

export const CLINIC_INFO = {
  brandShort: "Dr. Roopa Shahapur's",
  fullName: "Dr. Roopa Shahapur's Multispeciality Dental Clinic",
  doctorName: 'Dr. Roopa Shahapur',
  city: 'Vijayapura',
  state: 'Karnataka',
  country: 'India',
  locationDisplay: 'Vijayapura, Karnataka, India',
  phoneDisplay: '+91 94498 56474',
  phoneHref: 'tel:+919449856474',
  whatsappNumber: '919449856474',
  whatsappBaseUrl: 'https://wa.me/919449856474',
  googleMapsSearchUrl:
    'https://www.google.com/maps/search/?api=1&query=Vijayapura+Karnataka+India',
  adminPlaceholders: {
    streetAddress: 'Exact street address & landmark to be updated by clinic administrator',
    timings: 'Clinic consultation hours to be updated by clinic administrator',
    qualifications: 'Qualifications & dental council registration to be updated by clinic administrator',
    email: 'Clinic email address to be updated by clinic administrator',
    feePolicy: 'Consultation & treatment fees are shared after clinical evaluation (fee schedule to be updated by clinic administrator).',
  },
} as const;

export const SECTION_SEO: Record<
  SectionId,
  { title: string; description: string }
> = {
  home: {
    title: "Dr. Roopa Shahapur's Multispeciality Dental Clinic | Vijayapura, Karnataka",
    description:
      "Comprehensive multispeciality dental care in Vijayapura, Karnataka, India. Book dental appointments online or call +91 94498 56474.",
  },
  about: {
    title: "About Us | Dr. Roopa Shahapur's Multispeciality Dental Clinic",
    description:
      "Learn about Dr. Roopa Shahapur's Multispeciality Dental Clinic in Vijayapura, Karnataka, our clinical approach, and patient-focused dental environment.",
  },
  services: {
    title: "Dental Services | Dr. Roopa Shahapur's Multispeciality Dental Clinic",
    description:
      "Root canal treatment, crowns and bridges, braces, tooth extraction, surgical dental procedures, laser dentistry, children's dental care, and general consultation in Vijayapura.",
  },
  booking: {
    title: "Book Appointment | Dr. Roopa Shahapur's Multispeciality Dental Clinic",
    description:
      "Schedule your dental appointment online with Dr. Roopa Shahapur's Multispeciality Dental Clinic in Vijayapura, Karnataka. Call +91 94498 56474.",
  },
  gallery: {
    title: "Clinic Gallery | Dr. Roopa Shahapur's Multispeciality Dental Clinic",
    description:
      "Preview the treatment room, dental equipment, and reception area at Dr. Roopa Shahapur's Multispeciality Dental Clinic in Vijayapura.",
  },
  contact: {
    title: "Contact Us | Dr. Roopa Shahapur's Multispeciality Dental Clinic",
    description:
      "Contact Dr. Roopa Shahapur's Multispeciality Dental Clinic in Vijayapura, Karnataka. Phone: +91 94498 56474, WhatsApp support, and directions.",
  },
};

export const DENTAL_SERVICES: DentalService[] = [
  {
    id: 'root-canal-treatment',
    number: '01',
    title: 'Root Canal Treatment',
    summary:
      'Endodontic care focused on relieving deep tooth pain, removing infected pulp tissue, and preserving your natural tooth structure.',
    focusAreas: [
      'Infected or inflamed tooth nerve care',
      'Digital diagnostic evaluation',
      'Tooth preservation planning',
    ],
    iconName: 'HeartPulse',
  },
  {
    id: 'dental-crowns-and-bridges',
    number: '02',
    title: 'Dental Crowns and Bridges',
    summary:
      'Custom-fitted restorative prosthetics designed to protect weakened teeth, restore chewing comfort, and bridge missing tooth spaces.',
    focusAreas: [
      'Post-root canal tooth protection',
      'Natural bite and shade alignment',
      'Fixed missing-tooth replacement',
    ],
    iconName: 'ShieldCheck',
  },
  {
    id: 'braces-and-orthodontics',
    number: '03',
    title: 'Braces and Orthodontics',
    summary:
      'Structured orthodontic alignment for children, teens, and adults to address crowding, spacing, and bite balance.',
    focusAreas: [
      'Bite and jaw alignment assessment',
      'Fixed and aesthetic orthodontic options',
      'Guided progress reviews',
    ],
    iconName: 'Smile',
  },
  {
    id: 'tooth-extraction',
    number: '04',
    title: 'Tooth Extraction',
    summary:
      'Gentle, controlled removal of severely damaged, decayed, or non-restorable teeth with clear post-procedure recovery guidance.',
    focusAreas: [
      'Comfort-focused local anaesthesia',
      'Atraumatic extraction technique',
      'Written aftercare instructions',
    ],
    iconName: 'Scissors',
  },
  {
    id: 'surgical-dental-procedures',
    number: '05',
    title: 'Surgical Dental Procedures',
    summary:
      'Minor oral surgical interventions including impacted tooth management and specialized tissue procedures under strict sterilization.',
    focusAreas: [
      'Impacted wisdom tooth evaluation',
      'Sterile minor oral surgery',
      'Structured healing follow-up',
    ],
    iconName: 'Stethoscope',
  },
  {
    id: 'laser-dentistry',
    number: '06',
    title: 'Laser Dentistry',
    summary:
      'Precision soft-tissue and clinical laser applications aimed at minimizing bleeding, swelling, and recovery discomfort.',
    focusAreas: [
      'Targeted soft-tissue procedures',
      'Reduced chairside discomfort',
      'Minimally invasive clinical care',
    ],
    iconName: 'Zap',
  },
  {
    id: 'childrens-dental-care',
    number: '07',
    title: "Children's Dental Care",
    summary:
      'Calm, age-appropriate preventive and restorative dental care tailored to build lifelong oral hygiene habits in young patients.',
    focusAreas: [
      'Gentle first-visit orientation',
      'Cavity prevention and guidance',
      'Developing tooth monitoring',
    ],
    iconName: 'Baby',
  },
  {
    id: 'general-dental-consultation',
    number: '08',
    title: 'General Dental Consultation',
    summary:
      'Thorough oral examination, preventive screening, and step-by-step treatment counselling tailored to your comfort and goals.',
    focusAreas: [
      'Complete oral health check-up',
      'Clear explanation of findings',
      'Personalized preventive care plan',
    ],
    iconName: 'ClipboardCheck',
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'treatment-room',
    title: 'Treatment Room',
    category: 'Treatment Room',
    description:
      'Sunlit clinical operatory designed for calm, hygienic consultations and multispeciality dental treatments.',
    imageSrc: '/src/assets/images/gallery_treatment_room_1795799558611.jpg',
    imageAlt: 'Modern dental treatment room with ergonomic dental chair and examination light',
    isPlaceholderNotice: true,
  },
  {
    id: 'dental-equipment',
    title: 'Dental Equipment',
    category: 'Dental Equipment',
    description:
      'Sterilized clinical instruments, laser dentistry handpieces, and digital diagnostic viewing stations.',
    imageSrc: '/src/assets/images/gallery_dental_equipment_1795799560116.jpg',
    imageAlt: 'Dental diagnostic screen, laser handpiece, and stainless steel clinical instruments',
    isPlaceholderNotice: true,
  },
  {
    id: 'reception-area',
    title: 'Reception Area',
    category: 'Reception Area',
    description:
      'Warm, organized patient reception desk and waiting lounge welcoming families in Vijayapura.',
    imageSrc: '/src/assets/images/gallery_reception_area_1795799560648.jpg',
    imageAlt: 'Welcoming dental clinic reception desk and comfortable patient seating area',
    isPlaceholderNotice: true,
  },
  {
    id: 'clinical-suite',
    title: 'Clinical Operatory Suite',
    category: 'Treatment Room',
    description:
      'Clean architectural layout separating patient consultation, sterilization, and treatment zones.',
    imageSrc: '/src/assets/images/hero_dental_clinic_1795799558496.jpg',
    imageAlt: 'Bright multispeciality dental clinic suite with natural light and cabinetry',
    isPlaceholderNotice: true,
  },
];

export const APPOINTMENT_SLOTS: TimeSlot[] = [
  { id: 'slot-1000', label: '10:00 AM', period: 'Morning' },
  { id: 'slot-1100', label: '11:00 AM', period: 'Morning' },
  { id: 'slot-1200', label: '12:00 PM', period: 'Morning' },
  { id: 'slot-1600', label: '04:00 PM', period: 'Afternoon' },
  { id: 'slot-1700', label: '05:00 PM', period: 'Evening' },
  { id: 'slot-1800', label: '06:00 PM', period: 'Evening' },
  { id: 'slot-1900', label: '07:00 PM', period: 'Evening' },
];

export const HERO_IMAGE = {
  src: '/src/assets/images/hero_dental_clinic_1795799558496.jpg',
  alt: "Illustrative dental clinic interior for Dr. Roopa Shahapur's Multispeciality Dental Clinic",
};

export const DOCTOR_IMAGE = {
  src: '/src/assets/images/doctor_portrait_1795799558645.jpg',
  alt: 'Illustrative dental specialist portrait — to be updated with Dr. Roopa Shahapur photograph by clinic administrator',
};
