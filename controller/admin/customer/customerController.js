const bcrypt = require('bcrypt');
const prisma = require('../../../config/db');

// API for getting customer information..................................................................
const getCustomer = async (req, res) => {
  try {
    const customerId = req.params.id;

    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
      select: {
        id: true,
        fullName: true,
        gender: true,
        dob: true,
        phone: true,
        email: true,
        address: true,
        profileImage: true,
        BillingAddresses: true,
        ShippingAddress: true,
      },
    });

    res.status(200).json(customer);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Internal Server error!' });
  }
};

// API for updating customer information..................................................................
const updateCustomer = async (req, res) => {
  try {
    const customerId = req.params.id;

    const {
      fullName,
      gender,
      dob,
      phone,
      address,
      email,
      houseNo,
      pincode,
      street,
      landmark,
      city,
      state,
      profileImage,
    } = req.body;

    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
    });
    if (!customer) {
      return res.status(400).json({ message: `Customer not found!` });
    }

    const data = {
      fullName,
      dob,
      gender,
      phone,
      address,
      email,
      houseNo,
      pincode,
      street,
      landmark,
      city,
      state,
      profileImage,
    };

    if (req.body.fileUrls && req.body.fileUrls !== 0) {
      data.profileImage = req.body.fileUrls[0].location;
    }
    const customerUpdated = await prisma.customer.update({
      where: { id: customerId },
      data,
    });

    res.status(201).json(customerUpdated);
  } catch (err) {
    res.status(500).json({ message: 'Internal Server error!' });
  }
};

// API for deleting a customer (soft delete)......................................................................
const deleteCustomer = async (req, res) => {
  try {
    const customerId = req.params.id;

    const customer = await prisma.customer.findFirst({
      where: { id: customerId },
    });

    await prisma.customer.update({
      where: { id: customerId },
      data: { isActive: !customer.isActive },
    });

    res.json({ message: 'Customer deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// API for retrieving all customers with filtering and pagination..................................................
const getAllCustomers = async (req, res) => {
  try {
    let { fullName, search, phoneNo, active, page, pageSize, orderBy, order } =
      req.query;

    page = Number(page) || 1;
    pageSize = Number(pageSize) || 10;

    // Convert 'active' query param to boolean if provided
    if (active !== undefined) {
      active = active === 'true';
    }
    const filterConditions = {
      AND: [
        fullName
          ? { fullName: { contains: fullName, mode: 'insensitive' } }
          : {},
        phoneNo ? { phoneNo: { contains: phoneNo, mode: 'insensitive' } } : {},
        active !== undefined ? { isActive: active } : {},
        search
          ? {
              OR: [
                { fullName: { contains: search, mode: 'insensitive' } },
                { phoneNo: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {},
      ],
    };

    // Get the total number of customers matching the filter conditions
    const totalNumberOfCustomer = await prisma.customer.count({
      where: filterConditions,
    });
    console.log('totalNumberOfCustomer', totalNumberOfCustomer);
    // Reteive cuatomers based on search and active status with pagination
    const customers = await prisma.customer.findMany({
      where: filterConditions,
      orderBy: orderBy ? { [orderBy]: order ? order : 'desc' } : {},
      skip: (page - 1) * pageSize,
      take: parseInt(pageSize),
    });

    // If no categories are found, return an empty array
    if (customers.length === 0) {
      return res.status(200).json({ customers: [] });
    }

    // Calculate pagination details
    const totalPage = Math.ceil(totalNumberOfCustomer / pageSize);
    const lastPage = totalPage;

    // Validate the page number
    if (page < 1 || page > totalPage) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid page number',
      });
    }
    res.status(200).json({
      message: 'Get All Customer successfully!',
      customers,
      totalPage,
      totalNumberOfCustomer,
      currentPage: page,
      pageSize,
      prev: page > 1 ? page - 1 : null,
      next: page < lastPage ? page + 1 : null,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: 'Error retrieving customers' });
  }
};

// API for toggling customer's active/inactive status
const makeCustomerActiveInactive = async (req, res) => {
  console.log('object');
  try {
    const customerId = req.params.id;
    console.log(customerId);
    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
    });
    console.log(customer);
    if (!customer) {
      res.status(400).json({ message: 'Customer not exist' });
    }
    const updatedCustomer = await prisma.customer.update({
      where: { id: customer.id },
      data: { isActive: !customer.isActive },
    });
    return res.status(200).json(updatedCustomer);
  } catch (error) {
    console.log(error);
    return { message: 'Internal server error!' };
  }
};

// API for creating a new billing address for customer
const createCustomerBillingAddress = async (req, res) => {
  try {
    const {
      customerId,
      fullName,
      phone,
      houseNo,
      street,
      landmark,
      address,
      pincode,
      city,
      state,
    } = req.body;
    console.log(req.body);
    const newBillingAddress = await prisma.billingAddresses.create({
      data: {
        fullName,
        phone,
        houseNo,
        street,
        landmark,
        address,
        pincode: parseInt(pincode),
        city,
        state,
        customerId,
      },
    });
    res.status(201).json(newBillingAddress);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// API for updating a billing address for customer
const updateCustomerBillingAddress = async (req, res) => {
  try {
    const {
      id,
      customerId,
      fullName,
      phone,
      houseNo,
      street,
      landmark,
      address,
      pincode,
      city,
      state,
    } = req.body;

    const updatedBillingAddress = await prisma.billingAddresses.update({
      where: { id },
      data: {
        fullName,
        phone,
        houseNo,
        street,
        landmark,
        address,
        pincode: parseInt(pincode),
        city,
        state,
        customerId,
      },
    });

    res.status(201).json(updatedBillingAddress);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// API for updating a shipping address for customer..........................................................................
const updateCustomerShippingAddress = async (req, res) => {
  try {
    const {
      id,
      customerId,
      fullName,
      phone,
      houseNo,
      street,
      landmark,
      address,
      pincode,
      city,
      state,
    } = req.body;

    const updatedShippingAddress = await prisma.shippingAddress.update({
      where: { id },
      data: {
        fullName,
        phone,
        houseNo,
        street,
        landmark,
        address,
        pincode: parseInt(pincode),
        city,
        state,
        customerId,
      },
    });

    res.status(201).json(updatedShippingAddress);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// API for retrieving billing addresses of a customer......................................................................
const getCustomerBillingAddress = async (req, res) => {
  const { id } = req.params;
  try {
    const customerBillingAddress = await prisma.billingAddresses.findMany({
      where: { customerId: id },
    });
    res.status(200).json(customerBillingAddress);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// API for retrieving a billing address by its ID for customer
const getCustomerBillingAddressById = async (req, res) => {
  const { id } = req.params;
  try {
    const customerBillingAddress = await prisma.billingAddresses.findUnique({
      where: { id },
    });
    console.log('customerBillingAddress', customerBillingAddress);
    res.status(200).json(customerBillingAddress);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// API for retrieving shipping addresses of a customer
const getCustomerShippingAddress = async (req, res) => {
  const { id } = req.params;
  try {
    const customerShippingAddress = await prisma.shippingAddress.findMany({
      where: { customerId: id },
    });
    res.status(200).json(customerShippingAddress);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// API for retrieving a shipping address by its ID for customer
const getCustomerShippingAddressById = async (req, res) => {
  const { id } = req.params;
  try {
    const customerShippingAddress = await prisma.shippingAddress.findUnique({
      where: { id },
    });
    res.status(200).json(customerShippingAddress);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// API for deleting a billing address for customer
const deleteCustomerBillingAddress = async (req, res) => {
  try {
    const { id } = req.params;
    console.log('id', id);
    await prisma.billingAddresses.delete({
      where: { id },
    });
    res.status(200).json({ message: 'deleted successfully!' });
  } catch (error) {
    console.log(error);

    res.status(500).json({ message: 'Internal server error!' });
  }
};

// API for creating a new shipping address for customer
const createCustomerShippingAddress = async (req, res) => {
  try {
    const {
      customerId,
      fullName,
      phone,
      houseNo,
      street,
      address,
      landmark,
      pincode,
      city,
      state,
    } = req.body;

    const newShippingAddress = await prisma.shippingAddress.create({
      data: {
        fullName,
        phone,
        houseNo,
        street,
        address,
        landmark,
        pincode: parseInt(pincode),
        city,
        state,
        customerId,
      },
    });

    res.status(201).json(newShippingAddress);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// API for deleting a shipping address for customer
const deleteCustomerShippingAddress = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.shippingAddress.delete({
      where: { id },
    });

    res.status(201).json({ message: 'deleted successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!' });
  }
};

module.exports = {
  getCustomer,
  updateCustomer,
  deleteCustomer,
  getAllCustomers,
  makeCustomerActiveInactive,
  createCustomerBillingAddress,
  updateCustomerBillingAddress,
  updateCustomerShippingAddress,
  getCustomerBillingAddress,
  getCustomerBillingAddressById,
  getCustomerShippingAddress,
  getCustomerShippingAddressById,
  deleteCustomerBillingAddress,
  createCustomerShippingAddress,
  deleteCustomerShippingAddress,
};
