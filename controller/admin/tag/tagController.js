const prisma = require('./../../../config/db');

// Api for creating a tag...................................................
const createTag = async (req, res) => {
  try {
    const { tagName } = req.body;
    const duplicateTagName = await prisma.tag.findFirst({
      where: {
        name: tagName,
      },
    });
    console.log('duplicate name', duplicateTagName);
    if (duplicateTagName) {
      return res
        .status(400)
        .json({ message: 'This tag name is already exist!' });
    }
    const tag = await prisma.tag.create({
      data: {
        name: tagName,
      },
    });
    res.status(201).json(tag);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Internal Server Error',
    });
  }
};

// Api for getting all the tags...................................................
const getAllTags = async (req, res) => {
  try {
    const tags = await prisma.tag.findMany();
    res.status(200).json({
      message: 'Tags retrieved successfully',
      data: tags,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Internal Server Error',
    });
  }
};

// Api for getting a tag...................................................
const getTag = async (req, res) => {
  try {
    const { tagId } = req.params;
    const tag = await prisma.tag.findUnique({
      where: { id: tagId },
    });
    res.status(200).json({
      message: 'Tag retrieved successfully',
      data: tag,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Internal Server Error',
    });
  }
};

// Api for deleting a tag...................................................
const deleteTag = async (req, res) => {
  try {
    const { tagId } = req.params;
    await prisma.tag.delete({
      where: { id: tagId },
    });
    res.status(204).json({
      message: 'Tag deleted successfully',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Internal Server Error',
    });
  }
};

// Api for updating a tag...................................................
const updateTag = async (req, res) => {
  try {
    const { tagId } = req.params;
    const { tagName } = req.body;
    const tag = await prisma.tag.update({
      where: { id: tagId },
      data: {
        tagName,
      },
    });
    res.status(200).json({
      message: 'Tag updated successfully',
      data: tag,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Internal Server Error',
    });
  }
};

module.exports = {
  createTag,
  getTag,
  getAllTags,
  deleteTag,
  updateTag,
};
