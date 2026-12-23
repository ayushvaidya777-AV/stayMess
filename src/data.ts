import roomBudgetImg from './assets/images/room_budget_student_1798017506498.jpg';
import roomStandardImg from './assets/images/room_standard_student_1798017506235.jpg';
import roomPremiumImg from './assets/images/room_premium_studio_1798017508273.jpg';
import messBudgetImg from './assets/images/mess_budget_thali_1798017508412.jpg';
import messStandardImg from './assets/images/mess_standard_dining_1798017507471.jpg';
import messPremiumImg from './assets/images/mess_premium_meal_1798017510138.jpg';

export type ListingType = 'room' | 'mess';

export type PriceCategory = 'Budget' | 'Standard' | 'Premium';

export type RoomWho = 'Boys' | 'Girls' | 'Co-living';
export type MessWho = 'Veg' | 'Veg and non-veg';
export type ListingWho = RoomWho | MessWho;

export type AreaName =
  | 'Rajapeth'
  | 'Sai Nagar'
  | 'Gadge Nagar'
  | 'Kathora Naka'
  | 'Camp'
  | 'Panchavati'
  | 'Badnera Road';

export interface Listing {
  id: string;
  type: ListingType;
  name: string;
  area: AreaName;
  price: number;
  rating: number;
  who: ListingWho;
  info: string;
  lat: number;
  lng: number;
  ownerName: string;
  contact: string;
  address: string;
  upiId?: string;
  image?: string;
  gallery?: string[];
  isOwnerListing?: boolean;
}

export interface FeedbackItem {
  id: string;
  listingId: string;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface AreaLocation extends Coordinates {
  name: AreaName;
  note: string;
}

export const AMRAVATI_AREAS: AreaLocation[] = [
  { name: 'Rajapeth', lat: 20.9296, lng: 77.7615, note: 'Central market and bus access' },
  { name: 'Sai Nagar', lat: 20.9032, lng: 77.7525, note: 'Near Badnera Road colleges' },
  { name: 'Gadge Nagar', lat: 20.9462, lng: 77.7662, note: 'Popular student residential belt' },
  { name: 'Kathora Naka', lat: 20.9602, lng: 77.7536, note: 'Close to SGBAU and engineering campus' },
  { name: 'Camp', lat: 20.9325, lng: 77.7795, note: 'Quiet green locality near HVPM' },
  { name: 'Panchavati', lat: 20.9415, lng: 77.754, note: 'Well-connected square and study hubs' },
  { name: 'Badnera Road', lat: 20.8965, lng: 77.7432, note: 'Near PRMIT and railway corridor' },
];

export interface CollegeLocation extends Coordinates {
  id: string;
  shortName: string;
  name: string;
  area: AreaName;
  keywords: string[];
}

export const DEFAULT_AREA: AreaName = 'Rajapeth';

/**
 * Major colleges and campuses in Amravati with approximate coordinates for distance sorting.
 */
export const AMRAVATI_COLLEGES: CollegeLocation[] = [
  {
    id: 'sgbau',
    shortName: 'SGBAU',
    name: 'Sant Gadge Baba Amravati University',
    area: 'Camp',
    lat: 20.9375,
    lng: 77.7813,
    keywords: ['university', 'tapovan', 'sgbau', 'mardi'],
  },
  {
    id: 'gcoea',
    shortName: 'GCOEA',
    name: 'Government College of Engineering, Amravati',
    area: 'Kathora Naka',
    lat: 20.9571,
    lng: 77.7568,
    keywords: ['gcoea', 'government engineering', 'kathora', 'vmt'],
  },
  {
    id: 'prmit',
    shortName: 'PRMIT&R',
    name: 'Prof. Ram Meghe Institute of Technology & Research',
    area: 'Badnera Road',
    lat: 20.8927,
    lng: 77.7443,
    keywords: ['prmit', 'prmitr', 'meghe', 'badnera', 'engineering'],
  },
  {
    id: 'hvpm',
    shortName: 'HVPM',
    name: 'HVPM College of Engineering & Technology',
    area: 'Camp',
    lat: 20.9225,
    lng: 77.7755,
    keywords: ['hvpm', 'hanuman vyayam', 'camp', 'sports'],
  },
  {
    id: 'gp-amravati',
    shortName: 'Gov. Polytechnic',
    name: 'Government Polytechnic, Amravati',
    area: 'Gadge Nagar',
    lat: 20.9465,
    lng: 77.7689,
    keywords: ['polytechnic', 'diploma', 'gadge nagar', 'gp'],
  },
  {
    id: 'shivaji-science',
    shortName: 'Shivaji Science',
    name: 'Shri Shivaji Science College',
    area: 'Panchavati',
    lat: 20.942,
    lng: 77.7558,
    keywords: ['shivaji', 'science', 'panchavati', 'morshi'],
  },
  {
    id: 'pr-pote',
    shortName: 'P. R. Pote',
    name: 'P. R. Pote Patil College of Engineering & Management',
    area: 'Kathora Naka',
    lat: 20.9647,
    lng: 77.7501,
    keywords: ['pote', 'patil', 'kathora', 'engineering'],
  },
  {
    id: 'pdmc',
    shortName: 'PDMC',
    name: 'Dr. Panjabrao Deshmukh Memorial Medical College',
    area: 'Panchavati',
    lat: 20.9442,
    lng: 77.7595,
    keywords: ['pdmc', 'medical', 'panjabrao', 'hospital', 'mbbs'],
  },
  {
    id: 'vbmv',
    shortName: 'Vidya Bharati',
    name: 'Vidya Bharati Mahavidyalaya',
    area: 'Camp',
    lat: 20.9308,
    lng: 77.7745,
    keywords: ['vidya bharati', 'vbmv', 'naidu road', 'camp'],
  },
  {
    id: 'sipna',
    shortName: 'Sipna COET',
    name: 'Sipna College of Engineering & Technology',
    area: 'Badnera Road',
    lat: 20.8961,
    lng: 77.7469,
    keywords: ['sipna', 'badnera', 'nemani', 'engineering'],
  },
];


/**
 * Sample listings for Amravati students (6 rooms, 6 mess).
 * Kept strictly in this file as static sample data.
 */
export const SAMPLE_LISTINGS: Listing[] = [
  // Rooms (6) — Budget (<= 3000), Standard (3001-5000), Premium (> 5000)
  {
    id: 'room-1',
    type: 'room',
    name: 'Shree Ganesh Boys Hostel',
    area: 'Rajapeth',
    price: 2400,
    rating: 4.3,
    who: 'Boys',
    info: 'Twin-sharing ventilated rooms with study table, steel cupboard, filtered drinking water, and two-wheeler parking. Walking distance to Rajapeth Square and local bus stops.',
    lat: 20.9304,
    lng: 77.7623,
    ownerName: 'Rajesh Deshmukh',
    contact: '+91 98000 00101',
    address: 'Plot 14, Near Rajapeth Police Station, Rajapeth Square, Amravati, Maharashtra 444601',
    image: roomBudgetImg,
  },
  {
    id: 'room-2',
    type: 'room',
    name: 'Vitthal Krupa Student Rooms',
    area: 'Badnera Road',
    price: 2900,
    rating: 4.1,
    who: 'Boys',
    info: 'Quiet single and shared rooms off Badnera Road suited for engineering and diploma students. Includes electricity backup for lights, ceiling fan, and morning hot water.',
    lat: 20.8979,
    lng: 77.7448,
    ownerName: 'Prakash Kulkarni',
    contact: '+91 98000 00102',
    address: 'House 8, Lane 3, Behind Vidarbha College Stop, Badnera Road, Amravati, Maharashtra 444605',
    image: roomBudgetImg,
  },
  {
    id: 'room-3',
    type: 'room',
    name: 'Savita Girls Residency',
    area: 'Gadge Nagar',
    price: 3800,
    rating: 4.7,
    who: 'Girls',
    info: 'Secure gated hostel with CCTV at the entrance, warden on site, Wi-Fi, RO water purifier, and common terrace drying space. 5 minutes from Gadge Nagar coaching classes.',
    lat: 20.9455,
    lng: 77.7675,
    ownerName: 'Savita Joshi',
    contact: '+91 98000 00103',
    address: 'Plot 27, Near Ambadevi Mandir Link Road, Gadge Nagar, Amravati, Maharashtra 444603',
    image: roomStandardImg,
  },
  {
    id: 'room-4',
    type: 'room',
    name: 'Panchavati Scholar Nest',
    area: 'Panchavati',
    price: 4500,
    rating: 4.4,
    who: 'Co-living',
    info: 'Clean independent studio rooms on separate boys and girls floors near Panchavati Square. Attached washroom, desk setup, high-speed Wi-Fi, and flexible monthly notice.',
    lat: 20.9424,
    lng: 77.7529,
    ownerName: 'Sandeep Patil',
    contact: '+91 98000 00104',
    address: 'Floor 2 & 3, Shree Arcade, Near Panchavati Square, Amravati, Maharashtra 444603',
    image: roomStandardImg,
  },
  {
    id: 'room-5',
    type: 'room',
    name: 'Camp Heritage Girls Living',
    area: 'Camp',
    price: 5800,
    rating: 4.8,
    who: 'Girls',
    info: 'Airy first-floor rooms in a calm leafy lane in Camp area. Includes attached balcony, geyser, wardrobe, Wi-Fi, housekeeping twice a week, and biometric main gate entry.',
    lat: 20.9334,
    lng: 77.7812,
    ownerName: 'Meera Gokhale',
    contact: '+91 98000 00105',
    address: 'Bungalow 12, Opposite HVPM Ground Lane, Camp, Amravati, Maharashtra 444602',
    image: roomPremiumImg,
  },
  {
    id: 'room-6',
    type: 'room',
    name: 'Campus View Studio Suites',
    area: 'Kathora Naka',
    price: 6500,
    rating: 4.6,
    who: 'Co-living',
    info: 'Modern furnished single and twin suites close to Kathora Naka and university road. Optional AC, study lamp, mini pantry shelf, power backup, and covered bike parking.',
    lat: 20.9614,
    lng: 77.7551,
    ownerName: 'Anil Wankhede',
    contact: '+91 98000 00106',
    address: 'Tower B, Near University Gate Road, Kathora Naka, Amravati, Maharashtra 444604',
    image: roomPremiumImg,
  },

  // Mess (6) — Budget (<= 2200), Standard (2201-3000), Premium (> 3000)
  {
    id: 'mess-1',
    type: 'mess',
    name: 'Annapurna Gharghuti Mess',
    area: 'Sai Nagar',
    price: 1900,
    rating: 4.5,
    who: 'Veg',
    info: 'Homely two-time vegetarian tiffin and dine-in thali with chapati, two seasonal sabzis, dal fry, steamed rice, and salad. Sunday special sweet dish included.',
    lat: 20.9041,
    lng: 77.7538,
    ownerName: 'Sunita Ingole',
    contact: '+91 98000 00107',
    address: 'Shop 4, Matoshree Apartment, Near Sai Nagar Square, Amravati, Maharashtra 444607',
    image: messBudgetImg,
  },
  {
    id: 'mess-2',
    type: 'mess',
    name: 'Mauli Bhojanalay',
    area: 'Rajapeth',
    price: 2200,
    rating: 4.0,
    who: 'Veg and non-veg',
    info: 'Pocket-friendly daily meals near Rajapeth main road. Pure veg thali daily, with optional egg curry and chicken curry served on Wednesday and Sunday evenings.',
    lat: 20.9281,
    lng: 77.7598,
    ownerName: 'Ganesh Bhoyar',
    contact: '+91 98000 00108',
    address: 'Shop 2, Beside Old Bus Stand Lane, Rajapeth Main Road, Amravati, Maharashtra 444601',
    image: messBudgetImg,
  },
  {
    id: 'mess-3',
    type: 'mess',
    name: 'Swad Vidarbha Veg Mess',
    area: 'Gadge Nagar',
    price: 2500,
    rating: 4.6,
    who: 'Veg',
    info: 'Clean bright dining hall known for warm jowar bhakri, fresh varan-bhat, pithla, and rotating Vidarbha-style curries. Both morning lunch and evening dinner slots.',
    lat: 20.9478,
    lng: 77.7648,
    ownerName: 'Rekha Thakare',
    contact: '+91 98000 00109',
    address: 'Ground Floor, Vidarbha Plaza, Near Gadge Maharaj Statue, Gadge Nagar, Amravati, Maharashtra 444603',
    image: messStandardImg,
  },
  {
    id: 'mess-4',
    type: 'mess',
    name: 'Sairam Tiffin & Dining',
    area: 'Badnera Road',
    price: 2800,
    rating: 4.2,
    who: 'Veg and non-veg',
    info: 'Flexible dine-in and hostel tiffin delivery covering Badnera Road and Sai Nagar. Fresh chapatis, dal tadka, paneer specials, and twice-weekly non-veg meals.',
    lat: 20.8952,
    lng: 77.7418,
    ownerName: 'Mahesh Sawant',
    contact: '+91 98000 00110',
    address: 'Plot 5, Opposite PRMIT Approach Lane, Badnera Road, Amravati, Maharashtra 444605',
    image: messStandardImg,
  },
  {
    id: 'mess-5',
    type: 'mess',
    name: 'Green Leaf Pure Veg Kitchen',
    area: 'Camp',
    price: 3300,
    rating: 4.8,
    who: 'Veg',
    info: 'Low-oil hygienic meals prepared with RO water, cold-pressed oil, and fresh farm vegetables. Includes morning breakfast option, buttermilk, curd, and weekday salads.',
    lat: 20.9316,
    lng: 77.7779,
    ownerName: 'Neha Chavan',
    contact: '+91 98000 00111',
    address: 'Hall 1, Garden View Road, Near Circuit House, Camp, Amravati, Maharashtra 444602',
    image: messPremiumImg,
  },
  {
    id: 'mess-6',
    type: 'mess',
    name: 'Zayka Student Dining Hall',
    area: 'Kathora Naka',
    price: 3600,
    rating: 4.4,
    who: 'Veg and non-veg',
    info: 'Spacious dining hall near Kathora Naka offering unlimited veg thali daily plus grilled chicken, egg bhurji, and pulao nights. Pause days carry forward next month.',
    lat: 20.9589,
    lng: 77.7521,
    ownerName: 'Imran Sheikh',
    contact: '+91 98000 00112',
    address: 'Plot 19, Engineering College Road, Kathora Naka, Amravati, Maharashtra 444604',
    image: messPremiumImg,
  },
];

export function getPriceCategory(type: ListingType, price: number): PriceCategory {
  if (type === 'room') {
    if (price <= 3000) return 'Budget';
    if (price <= 5000) return 'Standard';
    return 'Premium';
  }
  if (price <= 2200) return 'Budget';
  if (price <= 3000) return 'Standard';
  return 'Premium';
}

export function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function getGoogleMapsSearchUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

export function getGoogleMapsDirectionsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

export function getGoogleMapsEmbedUrl(lat: number, lng: number): string {
  return `https://maps.google.com/maps?q=${lat},${lng}&z=15&output=embed`;
}

/**
 * Straight-line distance in kilometers between two coordinates using the Haversine formula.
 */
export function haversineDistanceKm(a: Coordinates, b: Coordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return earthRadiusKm * c;
}

export function formatDistanceKm(distanceKm: number): string {
  return `${distanceKm.toFixed(1)} km away`;
}

export function getPhoneHref(contact: string): string {
  return `tel:${contact.replace(/[^+\d]/g, '')}`;
}

const BASE_RATING_WEIGHT = 4;

/**
 * Combines the sample baseline rating with session feedback ratings submitted by the user.
 */
export function getEffectiveRating(baseRating: number, items: FeedbackItem[]): number {
  if (items.length === 0) return baseRating;
  const userSum = items.reduce((sum, item) => sum + item.rating, 0);
  const combined = (baseRating * BASE_RATING_WEIGHT + userSum) / (BASE_RATING_WEIGHT + items.length);
  return Math.round(combined * 10) / 10;
}

export type UpiAppScheme = 'upi' | 'tez' | 'phonepe' | 'paytmmp';

const UPI_ID_REGEX = /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z][a-zA-Z0-9]{1,31}$/;

const UPI_SCHEME_PREFIXES: Record<UpiAppScheme, string> = {
  upi: 'upi://pay',
  tez: 'tez://upi/pay',
  phonepe: 'phonepe://pay',
  paytmmp: 'paytmmp://pay',
};

export function isValidUpiId(raw: string): boolean {
  const trimmed = raw.trim();
  return UPI_ID_REGEX.test(trimmed);
}

function sanitizeUpiText(raw: string, maxLength: number): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export interface UpiPaymentParams {
  upiId: string;
  payeeName: string;
  amount: number;
  note?: string;
  scheme?: UpiAppScheme;
}

/**
 * Builds a validated, percent-encoded NPCI UPI deep link for any compatible UPI app.
 * Returns null if the UPI ID or amount is invalid.
 */
export function buildUpiPaymentUrl({
  upiId,
  payeeName,
  amount,
  note,
  scheme = 'upi',
}: UpiPaymentParams): string | null {
  const cleanId = upiId.trim();
  if (!isValidUpiId(cleanId)) return null;
  if (!Number.isFinite(amount) || amount < 1 || amount > 100000) return null;

  const prefix = UPI_SCHEME_PREFIXES[scheme];
  if (!prefix) return null;

  const params = new URLSearchParams();
  params.set('pa', cleanId);
  params.set('pn', sanitizeUpiText(payeeName, 50) || 'StayMess Owner');
  params.set('am', amount.toFixed(2));
  params.set('cu', 'INR');

  const cleanNote = note ? sanitizeUpiText(note, 60) : '';
  if (cleanNote) {
    params.set('tn', cleanNote);
  }

  return `${prefix}?${params.toString()}`;
}
