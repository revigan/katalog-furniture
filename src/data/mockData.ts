import heroLivingImg from '@/assets/hero-living.jpg';
import sofaNordicImg from '@/assets/sofa-nordic.svg';
import diningOakImg from '@/assets/dining-oak.svg';
import loungeChairImg from '@/assets/lounge-chair.svg';
import credenzaOakImg from '@/assets/credenza-oak.svg';
import bedLinenImg from '@/assets/bed-linen.svg';
import coffeeTableImg from '@/assets/coffee-table.svg';
import deskStudioImg from '@/assets/desk-studio.svg';
import type { Category, Product, WebsiteSettings } from '@/types';

export const HERO_IMAGE = heroLivingImg;

export const INITIAL_SETTINGS: WebsiteSettings = {
  id: 'settings_default',
  site_name: 'Katalog Furniture',
  logo: '',
  description:
    'Kurasi furniture minimalis modern bergaya Skandinavia yang memadukan kehangatan kayu solid alami, proporsi seimbang, dan kenyamanan ruang jangka panjang.',
  whatsapp: '6281234567890',
  email: 'halo@katalogfurniture.id',
  address: 'Jl. Kemang Raya No. 48, Jakarta Selatan 12730',
  instagram: '@katalogfurniture.id',
};

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat_sofa',
    name: 'Sofa & Ruang Tamu',
    slug: 'sofa-ruang-tamu',
    description:
      'Sofa modular, sectional, dan kursi santai dengan pelapis linen maupun bouclé yang lembut.',
    image: sofaNordicImg,
    created: '2026-10-01T09:00:00Z',
  },
  {
    id: 'cat_meja',
    name: 'Meja Makan & Kopi',
    slug: 'meja-makan-kopi',
    description:
      'Meja makan kayu solid dan coffee table travertine berkarakter hangat untuk ruang berkumpul.',
    image: diningOakImg,
    created: '2026-10-02T09:00:00Z',
  },
  {
    id: 'cat_kursi',
    name: 'Kursi & Lounge',
    slug: 'kursi-lounge',
    description:
      'Kursi aksen, dining chair ergonomis, dan lounge chair berdesain Skandinavia yang ringan.',
    image: loungeChairImg,
    created: '2026-10-03T09:00:00Z',
  },
  {
    id: 'cat_penyimpanan',
    name: 'Lemari & Credenza',
    slug: 'lemari-credenza',
    description:
      'Bufet minimalis, rak konsol, dan lemari penyimpanan dengan detail kisi kayu presisi.',
    image: credenzaOakImg,
    created: '2026-10-04T09:00:00Z',
  },
  {
    id: 'cat_kamar',
    name: 'Kamar Tidur',
    slug: 'kamar-tidur',
    description:
      'Rangka tempat tidur rendah, nakas samping, dan elemen kamar tidur yang menenangkan.',
    image: bedLinenImg,
    created: '2026-10-05T09:00:00Z',
  },
  {
    id: 'cat_kerja',
    name: 'Meja Kerja',
    slug: 'meja-kerja',
    description:
      'Meja tulis minimalis dengan tata ruang rapi untuk produktivitas di rumah maupun studio.',
    image: deskStudioImg,
    created: '2026-10-06T09:00:00Z',
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod_1',
    name: 'Sofa Nordik Ålesund 3-Seater',
    slug: 'sofa-nordik-alesund-3-seater',
    category: 'cat_sofa',
    categoryName: 'Sofa & Ruang Tamu',
    categorySlug: 'sofa-ruang-tamu',
    price: 12450000,
    description:
      'Sofa 3 dudukan bergaya Skandinavia dengan siluet rendah dan bantalan busa berdensitas tinggi berlapis kain bouclé oatmeal. Rangka dalam menggunakan kayu keras kering oven untuk kestabilan jangka panjang, dipadukan kaki kayu oak solid.',
    material: 'Kayu White Oak Solid & Kain Bouclé Premium',
    dimensions: '218 x 92 x 78 cm',
    color: 'Oatmeal Cream / Natural Oak',
    main_image: sofaNordicImg,
    gallery: [sofaNordicImg, heroLivingImg, coffeeTableImg],
    is_active: true,
    is_featured: true,
    created: '2026-11-28T10:00:00Z',
  },
  {
    id: 'prod_2',
    name: 'Set Meja Makan Bergen Oak 6 Orang',
    slug: 'set-meja-makan-bergen-oak',
    category: 'cat_meja',
    categoryName: 'Meja Makan & Kopi',
    categorySlug: 'meja-makan-kopi',
    price: 15800000,
    description:
      'Meja makan kayu oak Eropa solid dengan tepi bevel halus dan sambungan presisi tanpa sekrup terlihat. Dilengkapi finishing matte natural oil yang mempertahankan tekstur serat kayu asli sekaligus tahan noda harian.',
    material: 'Kayu White Oak Solid Grade A',
    dimensions: '200 x 95 x 75 cm',
    color: 'Natural Matte Oak',
    main_image: diningOakImg,
    gallery: [diningOakImg, loungeChairImg, credenzaOakImg],
    is_active: true,
    is_featured: true,
    created: '2026-11-26T09:30:00Z',
  },
  {
    id: 'prod_3',
    name: 'Kursi Lounge Skagen Ash & Linen',
    slug: 'kursi-lounge-skagen-ash-linen',
    category: 'cat_kursi',
    categoryName: 'Kursi & Lounge',
    categorySlug: 'kursi-lounge',
    price: 4650000,
    description:
      'Kursi santai berlengan ramping dengan sudut sandaran ergonomis 105 derajat. Rangka kayu ash melengkung berpadu dengan bantalan linen tenun alami yang dapat dilepas untuk perawatan mudah.',
    material: 'Kayu Ash Solid & Kain Linen Belgia',
    dimensions: '72 x 78 x 76 cm',
    color: 'Warm Beige / Natural Ash',
    main_image: loungeChairImg,
    gallery: [loungeChairImg, heroLivingImg, sofaNordicImg],
    is_active: true,
    is_featured: true,
    created: '2026-11-24T11:15:00Z',
  },
  {
    id: 'prod_4',
    name: 'Credenza Slatted Oak Oslo 180',
    slug: 'credenza-slatted-oak-oslo-180',
    category: 'cat_penyimpanan',
    categoryName: 'Lemari & Credenza',
    categorySlug: 'lemari-credenza',
    price: 9750000,
    description:
      'Kabinet credenza minimalis dengan pintu geser kisi kayu vertikal dan rak internal yang dapat disesuaikan tingginya. Cocok sebagai meja TV maupun bufet ruang makan modern.',
    material: 'Kayu Oak Solid, Veneer Oak & Matte Brass',
    dimensions: '180 x 45 x 74 cm',
    color: 'Light Warm Oak',
    main_image: credenzaOakImg,
    gallery: [credenzaOakImg, diningOakImg, heroLivingImg],
    is_active: true,
    is_featured: true,
    created: '2026-11-21T14:20:00Z',
  },
  {
    id: 'prod_5',
    name: 'Rangka Tempat Tidur Platform Malmö Queen',
    slug: 'rangka-tempat-tidur-platform-malmo-queen',
    category: 'cat_kamar',
    categoryName: 'Kamar Tidur',
    categorySlug: 'kamar-tidur',
    price: 11200000,
    description:
      'Rangka tempat tidur bergaya platform rendah yang menciptakan kesan kamar tidur lebih lapang dan tenang. Dilengkapi headboard miring ringan untuk kenyamanan membaca sebelum tidur.',
    material: 'Kayu Jati Perhutani / Oak Finishing Natural',
    dimensions: '215 x 172 x 88 cm (Matras 160x200)',
    color: 'Sandstone Wood',
    main_image: bedLinenImg,
    gallery: [bedLinenImg, credenzaOakImg],
    is_active: true,
    is_featured: false,
    created: '2026-11-18T08:45:00Z',
  },
  {
    id: 'prod_6',
    name: 'Coffee Table Travertine & Oak Vega',
    slug: 'coffee-table-travertine-oak-vega',
    category: 'cat_meja',
    categoryName: 'Meja Makan & Kopi',
    categorySlug: 'meja-makan-kopi',
    price: 5900000,
    description:
      'Meja kopi bundar dengan permukaan batu travertine honed alami yang memiliki pori-pori organik unik, ditopang kaki silinder kayu oak solid berdesain arsitektural.',
    material: 'Batu Travertine Alami & Kayu Oak Solid',
    dimensions: 'Diameter 95 x Tinggi 36 cm',
    color: 'Ivory Travertine / Warm Oak',
    main_image: coffeeTableImg,
    gallery: [coffeeTableImg, heroLivingImg, sofaNordicImg],
    is_active: true,
    is_featured: false,
    created: '2026-11-15T16:10:00Z',
  },
  {
    id: 'prod_7',
    name: 'Meja Kerja Studio Aarhus 140',
    slug: 'meja-kerja-studio-aarhus-140',
    category: 'cat_kerja',
    categoryName: 'Meja Kerja',
    categorySlug: 'meja-kerja',
    price: 6450000,
    description:
      'Meja kerja minimalis dengan dua laci tersembunyi berel lembut (soft-close) dan jalur kabel terintegrasi di bagian belakang agar area kerja tetap rapi bebas kabel.',
    material: 'Kayu Teak Solid & Rel Soft-Close',
    dimensions: '140 x 65 x 75 cm',
    color: 'Warm Teak Natural',
    main_image: deskStudioImg,
    gallery: [deskStudioImg, loungeChairImg],
    is_active: true,
    is_featured: false,
    created: '2026-11-12T10:00:00Z',
  },
  {
    id: 'prod_8',
    name: 'Sofa Modular Linen Gotland L-Shape',
    slug: 'sofa-modular-linen-gotland',
    category: 'cat_sofa',
    categoryName: 'Sofa & Ruang Tamu',
    categorySlug: 'sofa-ruang-tamu',
    price: 18900000,
    description:
      'Sofa modular fleksibel dengan konfigurasi sudut yang dapat ditukar sisi kiri atau kanan. Sarung bantal dapat dilepas dan dicuci dengan konstruksi busa feather-blend empuk.',
    material: 'Linen Blend Premium & Rangka Kayu Solid',
    dimensions: '285 x 165 x 76 cm',
    color: 'Warm Off-White / Linen',
    main_image: heroLivingImg,
    gallery: [heroLivingImg, sofaNordicImg, coffeeTableImg],
    is_active: true,
    is_featured: true,
    created: '2026-11-10T09:00:00Z',
  },
  {
    id: 'prod_9',
    name: 'Kursi Makan Minimalis Odense (Arsip)',
    slug: 'kursi-makan-minimalis-odense',
    category: 'cat_kursi',
    categoryName: 'Kursi & Lounge',
    categorySlug: 'kursi-lounge',
    price: 2350000,
    description:
      'Kursi makan berstruktur ringan dengan dudukan berlapis kain wol lembut. Produk ini sedang dalam masa penyesuaian stok musiman (nonaktif sementara di katalog publik).',
    material: 'Kayu Beech Solid & Wool Bouclé',
    dimensions: '52 x 50 x 79 cm',
    color: 'Warm Brown / Cream',
    main_image: loungeChairImg,
    gallery: [loungeChairImg, diningOakImg],
    is_active: false,
    is_featured: false,
    created: '2026-11-01T13:00:00Z',
  },
];
