const prisma = require('../../config/db');

const createBanner = async (req, res) => {
  const bannerImage = req.body.fileUrls;

  image = bannerImage.filter((image) => image.fieldname === 'bannerImage')[0]
    .location;

  mobilebanner = bannerImage.filter(
    (image) => image.fieldname === 'mobilebanner'
  )[0].location;

  console.log(image, mobilebanner);

  try {
    const banner = await prisma.bannerImage.create({
      data: {
        image: image,
        mobilebanner: mobilebanner,
      },
    });
    res.status(201).json(banner);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

const getBanner = async (req, res) => {
  try {
    const banner = await prisma.bannerImage.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
    res.status(200).json(banner);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

const getActiveBanner = async (req, res) => {
  try {
    const banner = await prisma.bannerImage.findMany({
      where: { isActive: true },
    });
    res.status(200).json(banner);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

const deleteBanner = async (req, res) => {
  const { bannerId } = req.params;
  try {
    await prisma.bannerImage.delete({
      where: { id: bannerId },
    });
    res.status(200).json({ message: 'Banner deleted successfully' });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

const updateBanner = async (req, res) => {
  const { bannerId } = req.params;
  try {
    const isActive = await prisma.bannerImage.findUnique({
      where: { id: bannerId },
    });

    await prisma.bannerImage.update({
      where: { id: bannerId },
      data: {
        isActive: isActive.isActive ? false : true,
      },
    });
    res.status(200).json({ message: 'Banner updated successfully' });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

module.exports = {
  createBanner,
  getBanner,
  deleteBanner,
  getActiveBanner,
  updateBanner,
};
