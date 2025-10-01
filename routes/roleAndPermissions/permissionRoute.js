const express = require('express');
const permissionsController = require('../../controller/roleAndPermission/permissionController');
const router = express.Router();

router.post(
  '/createPermissions',
  permissionsController.createPermitedRoutes
);

router.get(
  '/getAllRoles',
  permissionsController.getPermittedRouteByStaffId
);

router.delete(
  '/getAllRoles/:staffId/:permitedRouteId',
  permissionsController.deletePermitedRoutes
);

module.exports = router;
