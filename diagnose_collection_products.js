require('dotenv').config({ path: '.env' });
const prisma = require('./config/db');

async function main() {
  const collectionId = process.argv[2] || '1e030d00-f015-4fae-9eee-7b2eb77220c2';
  console.log(`Diagnosing products for collectionId: ${collectionId}`);
  const fs = require('fs');
  const logPath = 'diagnose_collection_products.log';
  const log = (obj) => {
    try {
      fs.appendFileSync(logPath, `${typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2)}\n`);
    } catch (e) {
      // ignore file errors
    }
  };

  try {
    // Show top collections with product counts (helper)
    const topCollections = await prisma.product.groupBy({
      by: ['collectionId'],
      _count: { collectionId: true },
      orderBy: { _count: { collectionId: 'desc' } },
      take: 5,
    });
    console.log('Top collections by product count:', topCollections);
    log({ TopCollections: topCollections });

    // Verify collection exists
    const collection = await prisma.collection.findUnique({
      where: { id: collectionId },
      select: { id: true, collectionName: true, isActive: true },
    });
    if (!collection) {
      console.log('Collection not found in DB.');
      log('Collection not found in DB.');
      return;
    }
    console.log('Collection:', collection);
    log({ Collection: collection });

    // Count products linked to this collection
    const totalProducts = await prisma.product.count({
      where: { collectionId },
    });
    console.log('Total products linked to collection:', totalProducts);
    log({ TotalProducts: totalProducts });

    // Fetch a small sample to inspect
    const sample = await prisma.product.findMany({
      where: { collectionId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        productTitle: true,
        isActive: true,
        price: true,
        afterDiscountPrice: true,
        thumbnail: true,
      },
    });
    console.log('Sample products:', sample);
    log({ SampleProducts: sample });

    // Check pagination logic similar to API
    const page = 1;
    const pageSize = 10;
    const paged = await prisma.product.findMany({
      where: { collectionId },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        productTitle: true,
        thumbnail: true,
        price: true,
        afterDiscountPrice: true,
      },
    });
    console.log(`Paged products (page=${page}, size=${pageSize}):`, paged.length);
    log({ PagedCount: paged.length, FirstPagedItem: paged[0] });
    if (paged.length) {
      console.log('First paged item:', paged[0]);
    }
  } catch (err) {
    console.error('Diagnostic error:', err);
    log({ Error: err.message });
  } finally {
    await prisma.$disconnect();
  }
}

main();