const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('./../../config/db');
const crypto = require('crypto');
const sendEmail = require('../../middlewares/email');
require('dotenv').config();

// Api to register a new customer..........................................
const registerCustomer = async (req, res) => {
  try {
    const { fullName, phone, email, password } = req.body;

    console.log('req.body:', req.body);

    // Check if all required fields are provided
    if (!fullName || !phone || !email || !password) {
      return res.status(400).json({ message: 'All fields are mandatory!' });
    }

    // // Check if a customer with the same email or phone number already exists
    // const duplicate = await prisma.customer.findMany({
    //   where: {
    //     OR: [{ email }, { phone }],
    //   },
    // });

    // // If duplicate customer exists, return conflict status
    // if (duplicate.length > 0) {
    //   return res
    //     .status(409)
    //     .json({ message: 'This email or phone is already registered!' });
    // }

    // Check if a customer with the same email exists
    const existingEmail = await prisma.customer.findFirst({
      where: { email },
    });


    // Check if a customer with the same phone exists
    const existingPhone = await prisma.customer.findFirst({
      where: { phone },
    });

    // If duplicate customer exists, return conflict status with specific message
    if (existingEmail && existingPhone) {
      return res.status(409).json({
        message: "This email and phone number are already registered!",
      });
    } else if (existingEmail) {
      return res.status(409).json({
        message: "This email is already registered!",
      });
    } else if (existingPhone) {
      return res.status(409).json({
        message: "This phone number is already registered!",
      });
    }

    // Hash the customer's password
    const hashedPassword = await bcrypt.hash(password, 10);

    const createCustomer = await prisma.customer.create({
      data: {
        fullName,
        phone,
        email,
        password: hashedPassword,
      },
    });

    if (!createCustomer) return res.status(400).json({ message: 'Error while creating account' });

    // Prepare verification URL
    const verifyURL = `${process.env.FRONTEND_URL}verify-email/${createCustomer.id}`;
    const message = `Verifying your Email? Hi ${createCustomer.fullName}, Please click here to this link ${verifyURL} for your email verification!`;

    try {
      // Send verification email
      await sendEmail({
        email: createCustomer.email,
        subject: 'Your Email verification!',
        message,
      });

      // Return success message for verification email
      return res.status(200).json({
        message: 'Verification link sent to email!',
      });
    } catch (error) {
      console.error(error);
    }

    // Return created customer with status 201
    res.status(201).json(createCustomer);
  } catch (error) {
    console.log(error);

    // Return server error if any exception occurs
    res
      .status(500)
      .json({ error: 'User registration and image upload failed.' });
  }
};

// Api to verify user's email...........................................................................
const verifyEmail = async (req, res, next) => {
  const verifyId = req.params.id;

  try {
    // Find the user with the provided verification ID
    const user = await prisma.customer.findFirst({
      where: {
        id: verifyId,
      },
    });

    // Check if the user exists
    if (!user) {
      return res.status(400).json({ message: 'verifyId is invalid' });
    } else {
      // Update the user's email verification status
      await prisma.customer.update({
        where: {
          id: user.id,
        },
        data: {
          isVerifiedEmail: true,
        },
      });
    }

    // Return success response
    return res.status(200).json({
      status: 'success',
      message: 'Email verified successfully',
    });
  } catch (error) {
    // Log the error and return server error response
    //console.error(error);
    res.status(500).json({
      message: 'Internal server error',
    });
  }
};

// Api to login a customer...........................................................................
const customerLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if both email and password are provided
    if (!email || !password) {
      return res.status(400).json({ message: 'All fields are mandatory!' });
    }

    // Find the customer by email
    const CustomerLogin = await prisma.customer.findUnique({
      where: { email },
    });

    console.log(CustomerLogin);


    // Check if the customer exists
    if (!CustomerLogin) {
      return res.status(401).send('User does not exist');
    }

    // Check if the customer is active
    if (CustomerLogin.isActive == false) {
      return res
        .status(401)
        .json({ message: 'You do not have permission to login!' });
    }

    if (CustomerLogin.isVerifiedEmail == false) {
      return res.status(401).json({
        message:
          'You do not have permission to login! Please verify your mail.',
      });
    }

    // Compare the provided password with the stored hashed password
    const match = await bcrypt.compare(password, CustomerLogin.password);

    if (!match) {
      return res.status(401).json({ message: 'Invalid email and password!' });
    }

    // If the customer login is successful, generate JWT tokens
    if (CustomerLogin) {
      // Create an access token
      const accessToken = jwt.sign(
        {
          userInfo: {
            fullName: CustomerLogin.fullName,
            id: CustomerLogin.id,
          },
        },
        process.env.ACCESS_TOKEN,
        {
          expiresIn: '5d',
        }
      );

      // Create a refresh token
      const refreshToken = jwt.sign(
        {
          userInfo: {
            fullName: CustomerLogin.fullName,
            id: CustomerLogin.id,
          },
        },
        process.env.REFRESH_TOKEN,
        {
          expiresIn: '7d',
        }
      );

      // Update the customer record with the new refresh token
      const result = await prisma.customer.update({
        where: { email },
        data: {
          refreshToken: refreshToken,
        },
      });

      res.cookie('userjwt', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production', // Change to true in production
        sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax', // 'Lax' works for most use cases, 'None' only if needed
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      // Prepare customer details to be sent in the response
      const CustomerDetails = {
        CustomerName: CustomerLogin.fullName,
        email: CustomerLogin.email,
        phone: CustomerLogin.phone,
        gender: CustomerLogin.gender,
        CustomerId: CustomerLogin.id,
        profileImage: CustomerLogin.profileImage,
      };

      // Send the access token and customer details in the response
      return res.json({ accessToken, result: CustomerDetails });
    }
  } catch (err) {
    console.error(err);
    // Handle any errors and send the error message in the response
    res.json(err);
  }
};

// Api to refresh the access token using refresh token ...........................
const loginRefresh = async (req, res) => {
  try {
    const cookies = req.cookies;

    // Check if the refresh token cookie is present
    if (!cookies?.userjwt) {
      return res.status(400).json({ message: 'Unauthorized' });
    }

    const refreshToken = cookies.userjwt;

    // Find the user with the provided refresh token
    const foundUser = await prisma.customer.findFirst({
      where: {
        refreshToken: refreshToken,
      },
      include: {
        myorder: true,
        mycart: true,
      },
    });

    // Check if the user with the refresh token exists
    if (!foundUser) {
      return res.status(400).json({ message: 'Unauthorized' });
    }

    // Verify the refresh token
    jwt.verify(refreshToken, process.env.REFRESH_TOKEN, (err, decoded) => {
      if (err || foundUser.fullName !== decoded.userInfo.fullName) {
        return res.status(400).json({ message: 'Unauthorized' });
      }

      // Create a new access token
      const accessToken = jwt.sign(
        {
          userInfo: {
            fullName: decoded.userInfo.fullName,
            id: decoded.userInfo.id,
          },
        },
        process.env.ACCESS_TOKEN,
        { expiresIn: '7d' }
      );

      // Prepare customer details to be sent in the response
      const CustomerDetails = {
        CustomerName: foundUser.fullName,
        email: foundUser.email,
        phone: foundUser.phone,
        gender: foundUser.gender,
        CustomerId: foundUser.id,
        profileImage: foundUser.profileImage,
      };

      // Send the new access token and customer details in the response
      res.status(200).json({ accessToken, result: CustomerDetails });
    });
  } catch (error) {
    // Handle any errors and send an error message in the response
    res.status(500).json({ message: 'Something went wrong', error });
  }
};

// Api to update customer profile details ...........................
const customerLogout = (req, res) => {
  const cookies = req.cookies;

  // Check if the refresh token cookie is present
  if (!cookies?.userjwt) return res.sendStatus(204); // No content

  // Clear the refresh token cookie
  res.clearCookie('userjwt', {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
    secure: process.env.NODE_ENV === 'production', // Use secure cookie in production
  });

  // Send a response indicating successful logout
  res.json({ message: 'Customer logged out successfully' });
};

// Api to forgot password ...........................
const forgotPassword = async (req, res, next) => {
  const { email } = req.body;

  // 1. Get the user based on the posted email
  const customer = await prisma.customer.findUnique({
    where: {
      email: email,
    },
  });
  console.log('object', customer);
  // If no customer is found, return an error response
  if (!customer) {
    return res
      .status(404)
      .json({ message: 'There is no customer with this email address' });
  }

  // Generate a random reset token
  const resetToken = crypto.randomBytes(32).toString('hex');

  // Hash the reset token
  const hash = crypto.createHash('sha256').update(resetToken).digest('hex');

  // Set the token expiration time (60 minutes from now)
  let passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);

  // Update the customer record with the hashed reset token and expiration time
  const updateCustomer = await prisma.customer.update({
    where: {
      id: customer.id,
    },
    data: {
      resetToken: hash,
      resetTokenExpiry: passwordResetExpires,
    },
  });

  // Create the reset URL to be sent in the email
  const resetURL = `${process.env.FRONTEND_URL}reset-password/${resetToken}`;

  // Create the email message
  // const message = `Forgot your password? Submit a PATCH request with your new password to ${resetURL}.\nIf you didn't forget your password, please ignore this email!`;

  const message = `We received a request to reset your password. You can update it by clicking on this link - ${resetURL}.\n\nIf you didn't request a password reset, you can safely ignore this email. Your account is secure.`;

  try {
    // Send the reset email
    await sendEmail({
      email: updateCustomer.email,
      subject: 'Your password reset token (valid for 10 min)',
      message,
    });

    // Return a success response
    return res.status(200).json({
      message: 'Token sent to email!',
      resetToken,
    });
  } catch (error) {
    // In case of error, clear the reset token and expiration time from the user record
    updateCustomer.resetToken = undefined;
    updateCustomer.resetTokenExpiry = undefined;
    console.log('Error ', error);
    // Return an error response
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// Api to reset password ...................................................................
const resetPassword = async (req, res, next) => {
  try {
    // 1. Get the user based on the reset token
    const resetToken = req.params.token;
    const hashedToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    // Find the user with the hashed reset token and check if the token has not expired
    const customers = await prisma.customer.findFirst({
      where: {
        resetToken: hashedToken,
        resetTokenExpiry: {
          gt: new Date(Date.now()),
        },
      },
    });

    // If no user is found or the token is invalid/expired, return an error response
    if (!customers) {
      return res
        .status(400)
        .json({ message: 'Token is invalid or has expired' });
    }

    // Hash the new password
    const newPassword = req.body.password;
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update the user's password, clear the reset token and expiration time
    const updatedUser = await prisma.customer.update({
      where: {
        id: customers.id,
      },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null,
      },
    });

    // Function to generate a new access token
    const aToken = (id) => {
      return jwt.sign(
        {
          id,
        },
        process.env.ACCESS_TOKEN,
        { expiresIn: '10d' }
      );
    };

    // Generate a new access token for the user
    const token = aToken(customers.id);

    // Return a success response with the new access token
    res.status(200).json({
      status: 'success',
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error!' });
  }
};

module.exports = {
  verifyEmail,
  loginRefresh,
  registerCustomer,
  customerLogin,
  customerLogout,
  forgotPassword,
  resetPassword,
};
