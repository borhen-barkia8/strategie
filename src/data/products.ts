export type ProductCategory = 'Gaming' | 'Wearables' | 'Audio';

export interface ProductSpec {
  label: string;
  value: string;
}

export type MediaType = 'image' | 'video';

export interface ProductMediaItem {
  id: string;
  type: MediaType;
  src: string;
  poster?: string;
  label: string;
  caption: string;
  fit?: 'cover' | 'contain';
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: ProductCategory;
  priceDT: number;
  marketSource: string;
  image: string;
  hoverImage: string;
  gallery: ProductMediaItem[];
  shortTagline: string;
  description: string;
  availability: string;
  warranty: string;
  variants: string[];
  connectivity: string;
  battery: string;
  keyFeature: string;
  specs: ProductSpec[];
}

export interface CartItem {
  productId: string;
  variant: string;
  quantity: number;
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  phone: string;
  governorate: string;
  address: string;
  postalCode: string;
  items: Array<{
    productId: string;
    name: string;
    variant: string;
    quantity: number;
    unitPriceDT: number;
  }>;
  subtotalDT: number;
  shippingDT: number;
  totalDT: number;
}

export const FREE_SHIPPING_THRESHOLD_DT = 200;
export const STANDARD_SHIPPING_DT = 7;

export const TUNISIA_GOVERNORATES = [
  'Tunis',
  'Ariana',
  'Ben Arous',
  'Manouba',
  'Nabeul',
  'Bizerte',
  'Sousse',
  'Monastir',
  'Mahdia',
  'Sfax',
  'Kairouan',
  'Gabès',
  'Médenine',
  'Gafsa',
  'Béja',
  'Jendouba',
  'Kef',
  'Siliana',
  'Zaghouan',
  'Kasserine',
  'Sidi Bouzid',
  'Tozeur',
  'Kébili',
  'Tataouine',
];

export const PRODUCTS: Product[] = [
  {
    id: 'white-shark-gpw-8040',
    sku: 'PT-WS-8040',
    name: 'White Shark GPW-8040',
    brand: 'White Shark',
    category: 'Gaming',
    priceDT: 129,
    marketSource: 'Wiki.tn',
    image: '/src/assets/images/ws_gpw8040_studio_1797050880630.jpg',
    hoverImage: '/src/assets/images/ws_gpw8040_lifestyle_1797050879733.jpg',
    gallery: [
      {
        id: 'ws-studio',
        type: 'image',
        src: '/src/assets/images/ws_gpw8040_studio_1797050880630.jpg',
        label: 'Studio Photo',
        caption: 'Front studio view showing the matte geometric shell and lower RGB indicator strip.',
        fit: 'cover',
      },
      {
        id: 'ws-lifestyle',
        type: 'image',
        src: '/src/assets/images/ws_gpw8040_lifestyle_1797050879733.jpg',
        label: 'Desk Setup',
        caption: 'In-situ gaming desk photo highlighting the ergonomic grips and textured analog sticks.',
        fit: 'cover',
      },
      {
        id: 'ws-video',
        type: 'video',
        src: '/assets/aistudio/gemini_generated_video_6b221cc0_a367e16f.mp4',
        poster: '/src/assets/images/ws_gpw8040_studio_1797050880630.jpg',
        label: 'Product Video',
        caption: 'HD 360° showcase video of the White Shark GPW-8040 wireless controller.',
        fit: 'contain',
      },
    ],
    shortTagline: 'Wireless geometric-shell gamepad with RGB accent bar',
    description:
      'Ergonomic wireless controller built for precision PC, console, and mobile play. Features textured grips, dual vibration motors, responsive analog sticks, and subtle bottom RGB illumination.',
    availability: 'In Stock',
    warranty: '1-Year Local Warranty',
    variants: ['Stealth Geometric Black', 'Black + USB-C Braided Cable'],
    connectivity: 'Bluetooth 5.0 & USB-C',
    battery: 'Up to 10h playtime (600 mAh)',
    keyFeature: 'Dual vibration & RGB light strip',
    specs: [
      { label: 'Connectivity', value: 'Bluetooth / Wired USB-C' },
      { label: 'Compatibility', value: 'PC, PS4, Android, iOS' },
      { label: 'Battery Life', value: 'Up to 10 hours (600 mAh)' },
      { label: 'Feedback', value: 'Dual asymmetric vibration motors' },
      { label: 'Buttons', value: '19 tactile controls + touchpad' },
      { label: 'Market Reference', value: '129 DT on Wiki.tn' },
    ],
  },
  {
    id: 'mibro-watch-fit',
    sku: 'PT-MB-FIT1',
    name: 'Mibro Watch Fit',
    brand: 'Mibro',
    category: 'Wearables',
    priceDT: 359,
    marketSource: 'Mytek',
    image: '/src/assets/images/mibro_watch_studio_1797050881977.jpg',
    hoverImage: '/src/assets/images/mibro_watch_lifestyle_1797050881816.jpg',
    gallery: [
      {
        id: 'mibro-studio',
        type: 'image',
        src: '/src/assets/images/mibro_watch_studio_1797050881977.jpg',
        label: 'Studio Photo',
        caption: 'Macro studio shot showcasing the AMOLED display, rotating side crown, and woven strap.',
        fit: 'cover',
      },
      {
        id: 'mibro-lifestyle',
        type: 'image',
        src: '/src/assets/images/mibro_watch_lifestyle_1797050881816.jpg',
        label: 'On-Wrist Photo',
        caption: 'Outdoor daylight wrist shot showing display legibility and lightweight loop fit.',
        fit: 'cover',
      },
      {
        id: 'mibro-video',
        type: 'video',
        src: '/assets/aistudio/gemini_generated_video_22075995_049c9145.mp4',
        poster: '/src/assets/images/mibro_watch_studio_1797050881977.jpg',
        label: 'Product Video',
        caption: 'HD showcase video of the Mibro Watch Fit AMOLED display and rotating crown.',
        fit: 'contain',
      },
    ],
    shortTagline: 'AMOLED fitness smartwatch with breathable woven strap',
    description:
      'Lightweight everyday smartwatch with a vivid AMOLED display, rotating crown navigation, continuous heart-rate and SpO2 monitoring, and multi-day battery life for active routines.',
    availability: 'In Stock',
    warranty: '1-Year Local Warranty',
    variants: ['Graphite Nylon Loop', 'Graphite Silicone Sport'],
    connectivity: 'Bluetooth 5.3 + GPS',
    battery: 'Up to 10 days typical use',
    keyFeature: '1.75" AMOLED & 5ATM water resistance',
    specs: [
      { label: 'Display', value: '1.75" HD AMOLED (60 Hz)' },
      { label: 'Health Sensors', value: '24/7 Heart Rate, SpO2, Sleep' },
      { label: 'Water Resistance', value: '5ATM (Swim-ready)' },
      { label: 'Battery Life', value: 'Up to 10 days typical use' },
      { label: 'Navigation', value: 'Digital rotating crown' },
      { label: 'Market Reference', value: '359 DT on Mytek' },
    ],
  },
  {
    id: 'inkax-t03-blanc',
    sku: 'PT-IK-T03W',
    name: 'INKAX T03 Blanc',
    brand: 'INKAX',
    category: 'Audio',
    priceDT: 69,
    marketSource: 'TunisiaTech',
    image: '/src/assets/images/inkax_t03_studio_1797050883415.jpg',
    hoverImage: '/src/assets/images/inkax_t03_lifestyle_1797050883069.jpg',
    gallery: [
      {
        id: 'inkax-studio',
        type: 'image',
        src: '/src/assets/images/inkax_t03_studio_1797050883415.jpg',
        label: 'Studio Photo',
        caption: 'Gallery studio shot of the pearl-white pebble case, LED bar, and metallic-accented stems.',
        fit: 'cover',
      },
      {
        id: 'inkax-lifestyle',
        type: 'image',
        src: '/src/assets/images/inkax_t03_lifestyle_1797050883069.jpg',
        label: 'Workspace Photo',
        caption: 'Everyday desk photo illustrating the compact footprint beside a laptop.',
        fit: 'cover',
      },
      {
        id: 'inkax-video',
        type: 'video',
        src: '/assets/aistudio/gemini_generated_video_973ce5f9_03e8730d.mp4',
        poster: '/src/assets/images/inkax_t03_studio_1797050883415.jpg',
        label: 'Product Video',
        caption: 'HD showcase video of the INKAX T03 Blanc earbuds and charging case.',
        fit: 'contain',
      },
    ],
    shortTagline: 'Compact true wireless earbuds with clear voice calls',
    description:
      'Pocket-sized white wireless earbuds engineered for daily commuting, lectures, and calls. Instant Bluetooth pairing, intuitive touch controls, and a pebble charging case with LED battery indicator.',
    availability: 'In Stock',
    warranty: '1-Year Local Warranty',
    variants: ['Pure White', 'Pure White + Silicone Case'],
    connectivity: 'Bluetooth 5.3 Auto-Pair',
    battery: 'Up to 24h with charging case',
    keyFeature: 'ENC call clarity & touch controls',
    specs: [
      { label: 'Connectivity', value: 'Bluetooth 5.3 (10m range)' },
      { label: 'Playtime', value: '5h earbuds / 24h total with case' },
      { label: 'Charging Port', value: 'USB-C fast charge' },
      { label: 'Controls', value: 'Capacitive touch (play, skip, call)' },
      { label: 'Acoustic Design', value: 'In-ear ergonomic silicone tips' },
      { label: 'Market Reference', value: '69 DT on TunisiaTech' },
    ],
  },
];

export function formatDT(amount: number): string {
  return `${amount.toLocaleString('en-US')} DT`;
}
