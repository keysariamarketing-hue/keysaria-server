const prisma = require('../../config/db');
require('dotenv').config();

const createPermitedRoutes = async (req, res) => {
  console.log(req.body);
  const providedRoutes = [];
  try {
    const { staffId, data } = req.body;

    // Use Promise.all to handle asynchronous operations
    const routePromises = data.map(async (route) => {
      const newRoute = await prisma.permitedRoutes.findFirst({
        where: {
          routeName: route.routeName,
          userId: staffId, // Ensure this matches the actual field name in your Prisma schema
        },
      });
      if (!newRoute) {
        const createdRoute = await prisma.permitedRoutes.create({
          data: {
            name: route.name,
            routeName: route.route,
            link: route.link,
            userId: staffId, // Ensure this matches the actual field name in your Prisma schema
          },
        });
        providedRoutes.push(createdRoute);
      }
    });

    // Wait for all promises to complete
    await Promise.all(routePromises);

    res.status(201).json({
      message: 'Permited routes created successfully',
      providedRoutes,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Internal server error!',
    });
  }
};

const deletePermitedRoutes = async (req, res) => {
  try {
    const { staffId, permitedRouteId } = req.params;
    //console.log('staffId', staffId, 'and permittedNames', permitedRouteId);

    const userStaff = await prisma.permitedRoutes.findUnique({
      where: { id: permitedRouteId, userId: staffId },
    });

    if (!userStaff) {
      return res.status(404).json({
        message: 'Staff record not found',
      });
    }

    // Find and delete multiple permitted routes
    const deletedRoutes = await prisma.permitedRoutes.delete({
      where: {
        id: permitedRouteId,
      },
    });

    if (deletedRoutes.count === 0) {
      return res.status(401).json({
        message: 'No matching permissions found for deletion',
      });
    }

    res.status(200).json({
      message: 'Permitted routes deleted successfully',
      deletedRoutes: deletedRoutes.count,
    });
  } catch (error) {
    //console.log(error);
    res.status(500).json({
      message: 'Internal server error!',
    });
  }
};

const getPermittedRouteByStaffId = async (req, res) => {
  try {
    const staffId = req.params.id;
    const findPermittedRoute = await prisma.permitedRoutes.findMany({
      where: {
        id: staffId,
      },
    });
    res.status(200).json(findPermittedRoute);
  } catch (error) {
    //console.log(error);
    res.status(500).json({ message: 'Internal server error!' });
  }
};

module.exports = {
  createPermitedRoutes,
  getPermittedRouteByStaffId,
  deletePermitedRoutes,
};
