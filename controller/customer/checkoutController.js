const bcrypt = require('bcrypt');
const prisma = require('./../../config/db');

//========================================================[billing address]===================================================//

// API for creating a new billing address for customer
const createCustomerBillingAddress = async (req, res) => {
  try {
    const {
      customerId,
      fullName,
      phone,
      email,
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
        email,
        houseNo,
        street,
        landmark,
        address,
        pincode,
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

// API for retrieving billing addresses of a customer......................................................................
const getCustomerBillingAddressByCustomerId = async (req, res) => {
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

// API for updating a billing address for customer
const updateCustomerBillingAddress = async (req, res) => {
  try {
    const {
      id,
      customerId,
      fullName,
      phone,
      email,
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
        email,
        houseNo,
        street,
        landmark,
        address,
        pincode,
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

// API for deleting a billing address for customer
const deleteCustomerBillingAddress = async (req, res) => {
  try {
    const { id } = req.params;
    console.log('id', id);
    await prisma.billingAddresses.delete({
      where: { id },
    });
    res.status(200).json({ message: 'Deleted successfully!' });
  } catch (error) {
    console.log(error);

    res.status(500).json({ message: 'Internal server error!' });
  }
};

//========================================================[ shipping address ] ======================================================================================//

// API for creating a new shipping address for customer
const createCustomerShippingAddress = async (req, res) => {
  try {
    const {
      customerId,
      fullName,
      phone,
      email,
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
        email,
        houseNo,
        street,
        address,
        landmark,
        pincode,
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

// API for retrieving shipping addresses of a customer
const getCustomerShippingAddressByCustomerId = async (req, res) => {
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

// API for updating a shipping address for customer..........................................................................
const updateCustomerShippingAddress = async (req, res) => {
  try {
    const {
      id,
      customerId,
      fullName,
      phone,
      email,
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
        email,
        houseNo,
        street,
        landmark,
        address,
        pincode,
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
  createCustomerBillingAddress,
  getCustomerBillingAddressById,
  getCustomerBillingAddressByCustomerId,
  updateCustomerBillingAddress,
  deleteCustomerBillingAddress,
  createCustomerShippingAddress,
  getCustomerShippingAddressById,
  getCustomerShippingAddressByCustomerId,
  updateCustomerShippingAddress,
  deleteCustomerShippingAddress,
};
