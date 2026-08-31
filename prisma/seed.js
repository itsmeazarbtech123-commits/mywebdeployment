const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('🌊 Seeding OceanFresh database...')

  // ─── Admin User ───────────────────────────────────────────────
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@oceanfresh.com'
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456'
  const passwordHash = await bcrypt.hash(adminPassword, 12)

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: 'Ocean Fresh Admin',
      email: adminEmail,
      passwordHash,
      role: 'ADMIN',
      isActive: true,
      admin: { create: { firstName: 'Ocean', lastName: 'Admin', phone: '+91 98765 43210' } },
    },
  })
  console.log('✅ Admin user:', adminEmail)

  await prisma.user.upsert({
    where: { email: 'manager@oceanfresh.com' },
    update: {},
    create: {
      name: 'Store Manager',
      email: 'manager@oceanfresh.com',
      passwordHash: await bcrypt.hash('Manager@123', 12),
      role: 'MANAGER',
      isActive: true,
    },
  })

  // ─── Sample Customer ──────────────────────────────────────────
  const customerUser = await prisma.user.upsert({
    where: { email: 'demo@customer.com' },
    update: {},
    create: {
      name: 'Demo Customer',
      email: 'demo@customer.com',
      passwordHash: await bcrypt.hash('Demo@123', 12),
      role: 'CUSTOMER',
      isActive: true,
      customer: {
        create: {
          firstName: 'Demo',
          lastName: 'Customer',
          phone: '+91 90000 00001',
          email: 'demo@customer.com',
        },
      },
    },
    include: { customer: true },
  })
  console.log('✅ Demo customer: demo@customer.com / Demo@123')

  // ─── Categories ───────────────────────────────────────────────
  const categories = [
    { name: 'Fish', slug: 'fish', description: 'Fresh and frozen fish varieties', sortOrder: 1 },
    { name: 'Prawns & Shrimp', slug: 'prawns', description: 'Tiger prawns, small shrimp, jumbo prawns', sortOrder: 2 },
    { name: 'Crabs', slug: 'crabs', description: 'Mud crabs, blue swimmer crabs', sortOrder: 3 },
    { name: 'Lobster', slug: 'lobster', description: 'Rock lobster, spiny lobster', sortOrder: 4 },
    { name: 'Squid & Calamari', slug: 'squid', description: 'Fresh squid and calamari rings', sortOrder: 5 },
    { name: 'Oysters & Clams', slug: 'oysters', description: 'Fresh oysters, mussels, clams', sortOrder: 6 },
    { name: 'Dried & Preserved', slug: 'dried', description: 'Dried fish, salted seafood', sortOrder: 7 },
    { name: 'Ready to Cook', slug: 'ready-to-cook', description: 'Marinated and seasoned seafood', sortOrder: 8 },
  ]

  const catMap = {}
  for (const cat of categories) {
    const c = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: { ...cat, isActive: true },
    })
    catMap[cat.slug] = c.id
  }
  console.log(`✅ ${categories.length} categories created`)

  // ─── Delivery Slots ───────────────────────────────────────────
  const slots = [
    { label: '7:00 AM – 9:00 AM', startTime: '07:00', endTime: '09:00', isSameDay: true, sortOrder: 1 },
    { label: '10:00 AM – 12:00 PM', startTime: '10:00', endTime: '12:00', isSameDay: true, sortOrder: 2 },
    { label: '2:00 PM – 4:00 PM', startTime: '14:00', endTime: '16:00', isSameDay: false, sortOrder: 3 },
    { label: '5:00 PM – 7:00 PM', startTime: '17:00', endTime: '19:00', isSameDay: false, sortOrder: 4 },
    { label: '8:00 PM – 9:30 PM', startTime: '20:00', endTime: '21:30', isSameDay: false, sortOrder: 5 },
  ]
  for (const slot of slots) {
    const existing = await prisma.deliverySlot.findFirst({ where: { label: slot.label } })
    if (!existing) {
      await prisma.deliverySlot.create({ data: slot })
    }
  }
  console.log('✅ Delivery slots created')

  // ─── Delivery Areas ───────────────────────────────────────────
  const areas = [
    { name: 'South Mumbai', pincode: '400001', city: 'Mumbai', state: 'Maharashtra', deliveryCharge: 0, freeDeliveryMin: 299 },
    { name: 'Bandra', pincode: '400050', city: 'Mumbai', state: 'Maharashtra', deliveryCharge: 30, freeDeliveryMin: 499 },
    { name: 'Andheri', pincode: '400058', city: 'Mumbai', state: 'Maharashtra', deliveryCharge: 30, freeDeliveryMin: 499 },
    { name: 'Borivali', pincode: '400066', city: 'Mumbai', state: 'Maharashtra', deliveryCharge: 49, freeDeliveryMin: 599 },
    { name: 'Thane', pincode: '400601', city: 'Thane', state: 'Maharashtra', deliveryCharge: 49, freeDeliveryMin: 599 },
    { name: 'Navi Mumbai', pincode: '400703', city: 'Navi Mumbai', state: 'Maharashtra', deliveryCharge: 49, freeDeliveryMin: 599 },
    { name: 'Pune City', pincode: '411001', city: 'Pune', state: 'Maharashtra', deliveryCharge: 79, freeDeliveryMin: 799 },
  ]
  for (const area of areas) {
    await prisma.deliveryArea.upsert({ where: { pincode: area.pincode }, update: {}, create: { ...area, isActive: true } })
  }
  console.log('✅ Delivery areas created')

  // ─── Coupons ──────────────────────────────────────────────────
  const coupons = [
    { code: 'WELCOME20', type: 'PERCENTAGE', discountValue: 20, minOrderAmount: 299, maxDiscount: 100, usageLimit: 1000 },
    { code: 'FRESH50', type: 'FLAT', discountValue: 50, minOrderAmount: 499, usageLimit: 500 },
    { code: 'OCEAN100', type: 'FLAT', discountValue: 100, minOrderAmount: 799, usageLimit: 200 },
    { code: 'PRAWN15', type: 'PERCENTAGE', discountValue: 15, minOrderAmount: 399, maxDiscount: 80, usageLimit: 300 },
  ]
  for (const c of coupons) {
    await prisma.coupon.upsert({ where: { code: c.code }, update: {}, create: { ...c, isActive: true } })
  }
  console.log('✅ Coupons created')

  // ─── Products ─────────────────────────────────────────────────
  const products = [
    // Fish
    {
      sku: 'FSH-ROHU-001', name: 'Fresh Rohu Fish', slug: 'fresh-rohu-fish', categoryId: catMap['fish'],
      basePrice: 180, mrp: 220, discount: 18, unit: 'kg', isFresh: true, isFeatured: true, isBestSeller: true, isFreshToday: true,
      origin: 'West Bengal', description: 'Farm-raised Rohu fish (Labeo rohita), prized for its mild, sweet flavor and firm flesh. Perfect for curries and fried preparations.',
      cookingSugg: 'Best for Bengali fish curry, shallow fry, or mustard marinade.',
      storageInst: 'Store at 0-4°C. Use within 2 days of delivery.',
      images: [{ url: 'https://images.unsplash.com/photo-1574781330855-d0db8cc6a79c?w=600', isPrimary: true, altText: 'Fresh Rohu Fish' }],
      cleaningOpts: [
        { name: 'Whole (Uncleaned)', additionalCost: 0, sortOrder: 0 },
        { name: 'Cleaned (Scaled & Gutted)', additionalCost: 0, sortOrder: 1 },
        { name: 'Curry Cut (6-8 pieces)', additionalCost: 10, sortOrder: 2 },
        { name: 'Fry Cut (thin slices)', additionalCost: 15, sortOrder: 3 },
      ],
      variants: [
        { name: '500g', weight: 500, price: 95, mrp: 110, sortOrder: 0 },
        { name: '1 kg', weight: 1000, price: 180, mrp: 220, sortOrder: 1 },
        { name: '2 kg', weight: 2000, price: 340, mrp: 420, sortOrder: 2 },
      ],
      inventory: { currentStock: 45, openingStock: 50, lowStockAlert: 5 },
    },
    {
      sku: 'FSH-POMF-001', name: 'Silver Pomfret', slug: 'silver-pomfret', categoryId: catMap['fish'],
      basePrice: 650, mrp: 750, discount: 13, unit: 'kg', isFresh: true, isFeatured: true, isBestSeller: false, isFreshToday: true,
      origin: 'Arabian Sea', description: 'Premium Silver Pomfret (Pampus argenteus) caught fresh from the Arabian Sea. Delicate, buttery white flesh with minimal bones.',
      cookingSugg: 'Excellent pan-fried with garlic butter, or in a light Goan curry.',
      storageInst: 'Refrigerate at 0-4°C. Best consumed within 24 hours.',
      images: [{ url: 'https://images.unsplash.com/photo-1551135049-8a33b5883817?w=600', isPrimary: true, altText: 'Silver Pomfret' }],
      cleaningOpts: [
        { name: 'Whole', additionalCost: 0, sortOrder: 0 },
        { name: 'Cleaned & Scaled', additionalCost: 0, sortOrder: 1 },
      ],
      variants: [
        { name: '500g (2-3 pieces)', weight: 500, price: 330, mrp: 380, sortOrder: 0 },
        { name: '1 kg (4-5 pieces)', weight: 1000, price: 650, mrp: 750, sortOrder: 1 },
      ],
      inventory: { currentStock: 12, openingStock: 15, lowStockAlert: 3 },
    },
    {
      sku: 'FSH-SURM-001', name: 'Seer Fish (Surmai)', slug: 'seer-fish-surmai', categoryId: catMap['fish'],
      basePrice: 550, mrp: 630, discount: 13, unit: 'kg', isFresh: true, isFeatured: true, isBestSeller: true, isFreshToday: true,
      origin: 'Arabian Sea', description: 'King Mackerel / Seer Fish (Scomberomorus commerson), prized for its rich, oily flesh and distinctive taste. Popular in coastal Maharashtra cuisine.',
      cookingSugg: 'Perfect for Surmai Rawa Fry, Goan Recheado, or Thai green curry.',
      images: [{ url: 'https://images.unsplash.com/photo-1559847844-5315695dadae?w=600', isPrimary: true, altText: 'Seer Fish Surmai' }],
      cleaningOpts: [
        { name: 'Whole', additionalCost: 0, sortOrder: 0 },
        { name: 'Cleaned', additionalCost: 0, sortOrder: 1 },
        { name: 'Steak Cut (1-inch slices)', additionalCost: 20, sortOrder: 2 },
      ],
      variants: [
        { name: '500g', weight: 500, price: 280, mrp: 320, sortOrder: 0 },
        { name: '1 kg', weight: 1000, price: 550, mrp: 630, sortOrder: 1 },
      ],
      inventory: { currentStock: 20, openingStock: 25, lowStockAlert: 4 },
    },
    {
      sku: 'FSH-BANG-001', name: 'Bangda (Indian Mackerel)', slug: 'bangda-indian-mackerel', categoryId: catMap['fish'],
      basePrice: 220, mrp: 260, discount: 15, unit: 'kg', isFresh: true, isFeatured: false, isBestSeller: true, isFreshToday: true,
      origin: 'West Coast, India', description: 'Fresh Indian Mackerel (Rastrelliger kanagurta). Omega-3 rich, affordable, and incredibly tasty when fried or curried.',
      cookingSugg: 'Best as Bangda Fry, Konkani Bangda Curry, or stuffed with recheado masala.',
      images: [{ url: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=600', isPrimary: true, altText: 'Bangda Indian Mackerel' }],
      cleaningOpts: [
        { name: 'Whole', additionalCost: 0, sortOrder: 0 },
        { name: 'Cleaned & Scaled', additionalCost: 0, sortOrder: 1 },
      ],
      variants: [
        { name: '500g (3-4 pieces)', weight: 500, price: 115, mrp: 135, sortOrder: 0 },
        { name: '1 kg (7-8 pieces)', weight: 1000, price: 220, mrp: 260, sortOrder: 1 },
      ],
      inventory: { currentStock: 30, openingStock: 40, lowStockAlert: 5 },
    },
    // Prawns
    {
      sku: 'PRW-TIGER-001', name: 'Tiger Prawns (Jumbo)', slug: 'tiger-prawns-jumbo', categoryId: catMap['prawns'],
      basePrice: 750, mrp: 899, discount: 17, unit: 'kg', isFresh: true, isFeatured: true, isBestSeller: true, isFreshToday: true,
      origin: 'Bay of Bengal', description: 'Premium jumbo Tiger Prawns (Penaeus monodon). Massive, succulent prawns perfect for grilling, butter garlic preparations, or Thai curries.',
      cookingSugg: 'Excellent for Butter Garlic Prawns, Prawn Masala, BBQ skewers, or Prawn Biryani.',
      storageInst: 'Fresh: 0-4°C, use within 2 days. Can be frozen for up to 3 months.',
      images: [{ url: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=600', isPrimary: true, altText: 'Tiger Prawns' }],
      cleaningOpts: [
        { name: 'Shell On (Whole)', additionalCost: 0, sortOrder: 0 },
        { name: 'Shell On, Deveined', additionalCost: 15, sortOrder: 1 },
        { name: 'Peeled & Deveined', additionalCost: 30, sortOrder: 2 },
        { name: 'Butterfly Cut', additionalCost: 40, sortOrder: 3 },
      ],
      variants: [
        { name: '250g (~8 pieces)', weight: 250, price: 195, mrp: 230, sortOrder: 0 },
        { name: '500g (~16 pieces)', weight: 500, price: 380, mrp: 450, sortOrder: 1 },
        { name: '1 kg (~32 pieces)', weight: 1000, price: 750, mrp: 899, sortOrder: 2 },
      ],
      inventory: { currentStock: 25, openingStock: 30, lowStockAlert: 3 },
    },
    {
      sku: 'PRW-WHITE-001', name: 'White Prawns (Medium)', slug: 'white-prawns-medium', categoryId: catMap['prawns'],
      basePrice: 380, mrp: 450, discount: 16, unit: 'kg', isFresh: true, isFeatured: false, isBestSeller: true, isFreshToday: true,
      origin: 'West Coast, India', description: 'Fresh white prawns (Litopenaeus vannamei), versatile and delicious. Great value for everyday cooking.',
      cookingSugg: 'Perfect for Prawn Curry, Prawn Fried Rice, Tempura, or quick stir-fries.',
      images: [{ url: 'https://images.unsplash.com/photo-1519662700853-a8c7f0e7568c?w=600', isPrimary: true, altText: 'White Prawns' }],
      cleaningOpts: [
        { name: 'Whole (Shell On)', additionalCost: 0, sortOrder: 0 },
        { name: 'Peeled & Deveined', additionalCost: 25, sortOrder: 1 },
      ],
      inventory: { currentStock: 40, openingStock: 50, lowStockAlert: 8 },
    },
    // Crabs
    {
      sku: 'CRB-MUD-001', name: 'Mud Crabs (Live)', slug: 'mud-crabs-live', categoryId: catMap['crabs'],
      basePrice: 900, mrp: 1100, discount: 18, unit: 'kg', isFresh: true, isFeatured: true, isBestSeller: false, isFreshToday: true,
      origin: 'Sundarbans', description: 'Live mud crabs (Scylla serrata) from the Sundarbans mangroves. Known for their thick, fleshy claws and rich flavour.',
      cookingSugg: 'Ideal for Butter Garlic Crab, Chilli Crab, Malvani Crab Curry, or steamed crabs.',
      images: [{ url: 'https://images.unsplash.com/photo-1567749187988-e75b5f0dea77?w=600', isPrimary: true, altText: 'Mud Crabs Live' }],
      cleaningOpts: [
        { name: 'Live (Whole)', additionalCost: 0, sortOrder: 0 },
        { name: 'Cleaned & Cut', additionalCost: 50, sortOrder: 1 },
      ],
      inventory: { currentStock: 8, openingStock: 10, lowStockAlert: 2 },
    },
    // Lobster
    {
      sku: 'LOB-ROCK-001', name: 'Rock Lobster', slug: 'rock-lobster', categoryId: catMap['lobster'],
      basePrice: 1800, mrp: 2200, discount: 18, unit: 'kg', isFresh: true, isFeatured: true, isBestSeller: false, isFreshToday: true,
      origin: 'Lakshadweep Islands', description: 'Premium Rock Lobster (Panulirus homarus) from Lakshadweep. Sweet, succulent meat that is a true delicacy.',
      cookingSugg: 'Best for Thermidor, grilled with lemon butter, or bisque.',
      images: [{ url: 'https://images.unsplash.com/photo-1560717789-0ac7c58ac90a?w=600', isPrimary: true, altText: 'Rock Lobster' }],
      cleaningOpts: [
        { name: 'Live (Whole)', additionalCost: 0, sortOrder: 0 },
        { name: 'Halved & Cleaned', additionalCost: 100, sortOrder: 1 },
      ],
      inventory: { currentStock: 5, openingStock: 6, lowStockAlert: 1 },
    },
    // Squid
    {
      sku: 'SQD-CAL-001', name: 'Fresh Squid (Calamari)', slug: 'fresh-squid-calamari', categoryId: catMap['squid'],
      basePrice: 320, mrp: 380, discount: 16, unit: 'kg', isFresh: true, isFeatured: false, isBestSeller: false, isFreshToday: true,
      origin: 'Arabian Sea', description: 'Fresh squid (Loligo duvaucelii) cleaned and ready for your recipes. Tender flesh with a mild, sweet flavour.',
      cookingSugg: 'Perfect for Calamari Rings, Squid Stir-fry, Stuffed Squid, or Ink Pasta.',
      images: [{ url: 'https://images.unsplash.com/photo-1604909052743-94e838986d24?w=600', isPrimary: true, altText: 'Fresh Squid Calamari' }],
      cleaningOpts: [
        { name: 'Whole', additionalCost: 0, sortOrder: 0 },
        { name: 'Cleaned Tubes Only', additionalCost: 30, sortOrder: 1 },
        { name: 'Rings (1cm)', additionalCost: 50, sortOrder: 2 },
      ],
      inventory: { currentStock: 15, openingStock: 20, lowStockAlert: 4 },
    },
  ]

  for (const prod of products) {
    const { images, cleaningOpts, variants, inventory, ...productData } = prod
    const existing = await prisma.product.findUnique({ where: { sku: productData.sku } })
    if (existing) continue

    const created = await prisma.product.create({
      data: {
        ...productData,
        images: { create: images },
        cleaningOpts: cleaningOpts ? { create: cleaningOpts } : undefined,
        variants: variants ? { create: variants } : undefined,
        inventory: { create: { ...inventory } },
      },
    })
    console.log(`  📦 ${created.name}`)
  }
  console.log(`✅ ${products.length} products seeded`)

  // ─── Sample Reviews ───────────────────────────────────────────
  const rohu = await prisma.product.findUnique({ where: { slug: 'fresh-rohu-fish' } })
  const customer = await prisma.customer.findFirst()

  if (rohu && customer && customerUser.customer) {
    await prisma.review.upsert({
      where: { productId_customerId: { productId: rohu.id, customerId: customerUser.customer.id } },
      update: {},
      create: {
        productId: rohu.id,
        customerId: customerUser.customer.id,
        userId: customerUser.id,
        rating: 5,
        title: 'Super Fresh!',
        body: 'The Rohu fish was absolutely fresh. Cleaned exactly as requested and delivered on time. Will order again!',
        isVerifiedPurchase: true,
        status: 'APPROVED',
      },
    })
  }

  console.log('\n🎉 Database seeding complete!')
  console.log('─'.repeat(50))
  console.log('Admin: admin@oceanfresh.com / Admin@123456')
  console.log('Demo:  demo@customer.com / Demo@123')
  console.log('─'.repeat(50))
}

main()
  .catch(e => { console.error('❌ Seed failed:', e); process.exit(1) })
  .finally(() => prisma.$disconnect())
