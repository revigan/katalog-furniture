import fs from 'node:fs';
import path from 'node:path';
import PocketBase from 'pocketbase';

const PB_URL = process.env.PB_URL || process.env.VITE_POCKETBASE_URL || 'http://127.0.0.1:8090';
const SUPERUSER_EMAIL = process.env.PB_SUPERUSER_EMAIL;
const SUPERUSER_PASSWORD = process.env.PB_SUPERUSER_PASSWORD;
const ADMIN_EMAIL = process.env.PB_ADMIN_EMAIL || SUPERUSER_EMAIL;
const ADMIN_PASSWORD = process.env.PB_ADMIN_PASSWORD || SUPERUSER_PASSWORD;
const SHOULD_SEED = process.argv.includes('--seed');

if (!SUPERUSER_EMAIL || !SUPERUSER_PASSWORD) {
  console.error('Error: Set PB_SUPERUSER_EMAIL dan PB_SUPERUSER_PASSWORD terlebih dahulu.');
  console.error('Contoh PowerShell:');
  console.error('  $env:PB_SUPERUSER_EMAIL="email@anda.com"; $env:PB_SUPERUSER_PASSWORD="passwordanda"; node scripts/setup-pocketbase.mjs --seed');
  process.exit(1);
}

const pb = new PocketBase(PB_URL);

async function authenticateSuperuser() {
  try {
    await pb.collection('_superusers').authWithPassword(SUPERUSER_EMAIL, SUPERUSER_PASSWORD);
    console.log('✓ Terautentikasi sebagai Superuser (_superusers).');
  } catch (err) {
    if (err?.status === 404) {
      await pb.admins.authWithPassword(SUPERUSER_EMAIL, SUPERUSER_PASSWORD);
      console.log('✓ Terautentikasi sebagai Admin PocketBase (legacy).');
    } else {
      throw err;
    }
  }
}

async function ensureUsersCollection() {
  const usersCol = await pb.collections.getOne('users');
  const existingFields = Array.isArray(usersCol.fields) ? usersCol.fields : usersCol.schema || [];
  const hasRole = existingFields.some((f) => f.name === 'role');
  const hasName = existingFields.some((f) => f.name === 'name');

  const nextFields = [...existingFields];
  if (!hasName) {
    nextFields.push({ name: 'name', type: 'text', required: false });
  }
  if (!hasRole) {
    nextFields.push({
      name: 'role',
      type: 'select',
      required: true,
      maxSelect: 1,
      values: ['admin'],
    });
  }

  const payload = {
    listRule: 'id = @request.auth.id',
    viewRule: 'id = @request.auth.id',
    createRule: null,
    updateRule: 'id = @request.auth.id && @request.body.role:isset = false',
    deleteRule: null,
  };

  if (Array.isArray(usersCol.fields)) {
    payload.fields = nextFields;
  } else {
    payload.schema = nextFields;
  }

  await pb.collections.update(usersCol.id, payload);
  console.log('✓ Collection "users" diperbarui (field role & API rules).');
}

async function ensureCollection(schemaDef) {
  try {
    const existing = await pb.collections.getOne(schemaDef.name);
    console.log(`• Collection "${schemaDef.name}" sudah ada (id: ${existing.id}), melewati pembuatan.`);
    return existing;
  } catch (err) {
    if (err?.status !== 404) throw err;
  }

  const created = await pb.collections.create(schemaDef);
  console.log(`✓ Collection "${schemaDef.name}" berhasil dibuat (id: ${created.id}).`);
  return created;
}

async function ensureAdminUser() {
  try {
    const existing = await pb.collection('users').getFirstListItem(`email="${ADMIN_EMAIL}"`);
    await pb.collection('users').update(existing.id, {
      name: existing.name || 'Administrator',
      role: 'admin',
    });
    console.log(`✓ Akun admin "${ADMIN_EMAIL}" sudah ada di collection "users" (role: admin).`);
    return;
  } catch (err) {
    if (err?.status !== 404) throw err;
  }

  await pb.collection('users').create({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    passwordConfirm: ADMIN_PASSWORD,
    name: 'Administrator',
    role: 'admin',
    emailVisibility: true,
    verified: true,
  });
  console.log(`✓ Akun admin "${ADMIN_EMAIL}" berhasil dibuat di collection "users".`);
}

function readAssetAsBlob(filename) {
  const filePath = path.resolve(process.cwd(), 'src', 'assets', filename);
  if (!fs.existsSync(filePath)) return null;
  const ext = path.extname(filename).toLowerCase();
  const mime = ext === '.svg' ? 'image/svg+xml' : 'image/jpeg';
  const buffer = fs.readFileSync(filePath);
  return { blob: new Blob([buffer], { type: mime }), filename };
}

async function seedInitialData(categoriesColId) {
  void categoriesColId;

  const existingSettings = await pb.collection('settings').getList(1, 1);
  if (existingSettings.totalItems === 0) {
    await pb.collection('settings').create({
      site_name: 'Katalog Furniture',
      description:
        'Kurasi furniture minimalis modern bergaya Skandinavia yang memadukan kehangatan kayu solid alami, proporsi seimbang, dan kenyamanan ruang jangka panjang.',
      whatsapp: '6281234567890',
      email: 'halo@katalogfurniture.id',
      address: 'Jl. Kemang Raya No. 48, Jakarta Selatan 12730',
      instagram: '@katalogfurniture.id',
    });
    console.log('✓ Data awal "settings" berhasil diisi.');
  }

  const existingCats = await pb.collection('categories').getList(1, 1);
  if (existingCats.totalItems > 0) {
    console.log('• Data kategori sudah ada, melewati seeding kategori & produk.');
    return;
  }

  const seedCategories = [
    {
      name: 'Sofa & Ruang Tamu',
      slug: 'sofa-ruang-tamu',
      description: 'Sofa modular, sectional, dan kursi santai dengan pelapis linen maupun bouclé yang lembut.',
      asset: 'sofa-nordic.svg',
    },
    {
      name: 'Meja Makan & Kopi',
      slug: 'meja-makan-kopi',
      description: 'Meja makan kayu solid dan coffee table travertine berkarakter hangat untuk ruang berkumpul.',
      asset: 'dining-oak.svg',
    },
    {
      name: 'Kursi & Lounge',
      slug: 'kursi-lounge',
      description: 'Kursi aksen, dining chair ergonomis, dan lounge chair berdesain Skandinavia yang ringan.',
      asset: 'lounge-chair.svg',
    },
    {
      name: 'Lemari & Credenza',
      slug: 'lemari-credenza',
      description: 'Bufet minimalis, rak konsol, dan lemari penyimpanan dengan detail kisi kayu presisi.',
      asset: 'credenza-oak.svg',
    },
    {
      name: 'Kamar Tidur',
      slug: 'kamar-tidur',
      description: 'Rangka tempat tidur rendah, nakas samping, dan elemen kamar tidur yang menenangkan.',
      asset: 'bed-linen.svg',
    },
    {
      name: 'Meja Kerja',
      slug: 'meja-kerja',
      description: 'Meja tulis minimalis dengan tata ruang rapi untuk produktivitas di rumah maupun studio.',
      asset: 'desk-studio.svg',
    },
  ];

  const categoryMap = {};
  for (const cat of seedCategories) {
    const fd = new FormData();
    fd.append('name', cat.name);
    fd.append('slug', cat.slug);
    fd.append('description', cat.description);
    const asset = readAssetAsBlob(cat.asset);
    if (asset) fd.append('image', asset.blob, asset.filename);
    const created = await pb.collection('categories').create(fd);
    categoryMap[cat.slug] = created.id;
  }
  console.log(`✓ ${seedCategories.length} kategori awal berhasil ditambahkan.`);

  const seedProducts = [
    {
      name: 'Sofa Nordik Ålesund 3-Seater',
      slug: 'sofa-nordik-alesund-3-seater',
      categorySlug: 'sofa-ruang-tamu',
      price: 12450000,
      description:
        'Sofa 3 dudukan bergaya Skandinavia dengan siluet rendah dan bantalan busa berdensitas tinggi berlapis kain bouclé oatmeal.',
      material: 'Kayu White Oak Solid & Kain Bouclé Premium',
      dimensions: '218 x 92 x 78 cm',
      color: 'Oatmeal Cream / Natural Oak',
      asset: 'sofa-nordic.svg',
      is_active: true,
      is_featured: true,
    },
    {
      name: 'Set Meja Makan Bergen Oak 6 Orang',
      slug: 'set-meja-makan-bergen-oak',
      categorySlug: 'meja-makan-kopi',
      price: 15800000,
      description:
        'Meja makan kayu oak Eropa solid dengan tepi bevel halus dan finishing matte natural oil yang mempertahankan tekstur serat kayu asli.',
      material: 'Kayu White Oak Solid Grade A',
      dimensions: '200 x 95 x 75 cm',
      color: 'Natural Matte Oak',
      asset: 'dining-oak.svg',
      is_active: true,
      is_featured: true,
    },
    {
      name: 'Kursi Lounge Skagen Ash & Linen',
      slug: 'kursi-lounge-skagen-ash-linen',
      categorySlug: 'kursi-lounge',
      price: 4650000,
      description:
        'Kursi santai berlengan ramping dengan sudut sandaran ergonomis 105 derajat dan bantalan linen tenun alami.',
      material: 'Kayu Ash Solid & Kain Linen Belgia',
      dimensions: '72 x 78 x 76 cm',
      color: 'Warm Beige / Natural Ash',
      asset: 'lounge-chair.svg',
      is_active: true,
      is_featured: true,
    },
    {
      name: 'Credenza Slatted Oak Oslo 180',
      slug: 'credenza-slatted-oak-oslo-180',
      categorySlug: 'lemari-credenza',
      price: 9750000,
      description:
        'Kabinet credenza minimalis dengan pintu geser kisi kayu vertikal dan rak internal yang dapat disesuaikan tingginya.',
      material: 'Kayu Oak Solid, Veneer Oak & Matte Brass',
      dimensions: '180 x 45 x 74 cm',
      color: 'Light Warm Oak',
      asset: 'credenza-oak.svg',
      is_active: true,
      is_featured: true,
    },
    {
      name: 'Rangka Tempat Tidur Platform Malmö Queen',
      slug: 'rangka-tempat-tidur-platform-malmo-queen',
      categorySlug: 'kamar-tidur',
      price: 11200000,
      description:
        'Rangka tempat tidur bergaya platform rendah yang menciptakan kesan kamar tidur lebih lapang dan tenang.',
      material: 'Kayu Jati Perhutani / Oak Finishing Natural',
      dimensions: '215 x 172 x 88 cm',
      color: 'Sandstone Wood',
      asset: 'bed-linen.svg',
      is_active: true,
      is_featured: false,
    },
    {
      name: 'Coffee Table Travertine & Oak Vega',
      slug: 'coffee-table-travertine-oak-vega',
      categorySlug: 'meja-makan-kopi',
      price: 5900000,
      description:
        'Meja kopi bundar dengan permukaan batu travertine honed alami dan kaki silinder kayu oak solid berdesain arsitektural.',
      material: 'Batu Travertine Alami & Kayu Oak Solid',
      dimensions: 'Diameter 95 x Tinggi 36 cm',
      color: 'Ivory Travertine / Warm Oak',
      asset: 'coffee-table.svg',
      is_active: true,
      is_featured: false,
    },
  ];

  for (const prod of seedProducts) {
    const fd = new FormData();
    fd.append('name', prod.name);
    fd.append('slug', prod.slug);
    fd.append('category', categoryMap[prod.categorySlug]);
    fd.append('price', String(prod.price));
    fd.append('description', prod.description);
    fd.append('material', prod.material);
    fd.append('dimensions', prod.dimensions);
    fd.append('color', prod.color);
    fd.append('is_active', String(prod.is_active));
    fd.append('is_featured', String(prod.is_featured));
    const asset = readAssetAsBlob(prod.asset);
    if (asset) {
      fd.append('main_image', asset.blob, asset.filename);
      fd.append('gallery', asset.blob, asset.filename);
    }
    await pb.collection('products').create(fd);
  }
  console.log(`✓ ${seedProducts.length} produk awal berhasil ditambahkan.`);
}

async function main() {
  console.log(`Menghubungkan ke PocketBase di ${PB_URL}...`);
  await authenticateSuperuser();
  await ensureUsersCollection();

  const schemaPath = path.resolve(process.cwd(), 'pocketbase', 'pb_schema.json');
  const schemas = JSON.parse(fs.readFileSync(schemaPath, 'utf-8'));

  const categoriesSchema = schemas.find((s) => s.name === 'categories');
  const categoriesCol = await ensureCollection(categoriesSchema);

  const productsSchema = schemas.find((s) => s.name === 'products');
  const catField = productsSchema.fields.find((f) => f.name === 'category');
  if (catField) catField.collectionId = categoriesCol.id;
  await ensureCollection(productsSchema);

  const settingsSchema = schemas.find((s) => s.name === 'settings');
  await ensureCollection(settingsSchema);

  await ensureAdminUser();

  if (SHOULD_SEED) {
    await seedInitialData(categoriesCol.id);
  }

  console.log('\nSelesai! Database PocketBase Katalog Furniture siap digunakan.');
}

main().catch((err) => {
  console.error('Setup PocketBase gagal:', err?.response || err);
  process.exit(1);
});
