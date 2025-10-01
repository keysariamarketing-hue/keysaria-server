const prisma = require('./../../../config/db');

const taggingMultipleProduct = async (req, res) => {
  try {
    const { productIds, tagId } = req.body;

    // Check if tagId and productIds are provided
    if (
      !tagId ||
      !productIds ||
      !Array.isArray(productIds) ||
      productIds.length === 0
    ) {
      return res
        .status(400)
        .json({ error: 'Tag ID and product IDs are required' });
    }
    let updatedTag = [];
    for (const product of productIds) {
      // Connect multiple products to the tag
      const updateProduct = await prisma.product.update({
        where: { id: product },
        data: {
          tagId: tagId,
        },
      });
      updatedTag.push(updateProduct);
    }

    res.status(200).json(updatedTag);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ error: 'An error occurred while tagging the products' });
  }
};

const removeTagFromProducts = async (req, res) => {
  try {
    const { productIds} = req.body;

    if (
      !productIds ||
      !Array.isArray(productIds) ||
      productIds.length === 0
    ) {
      return res
        .status(400)
        .json({ error: 'Tag ID and product IDs are required' });
    }

    let updatedTag = [];
    for (const product of productIds) {
      // Connect multiple products to the tag
      const updateProduct = await prisma.product.update({
        where: { id: product },
        data: {
          tagId: null,
        },
      });
      updatedTag.push(updateProduct);
    }

    res.status(200).json(updatedTag);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'An error occurred while removing the tag from products',
    });
  }
};

module.exports = { taggingMultipleProduct, removeTagFromProducts };
