const Razorpay = require('razorpay');
const prisma = require('../../config/db');
const crypto = require('crypto');
const { RAZORPAY_ID_KEY, RAZORPAY_SECRET_KEY } = process.env;

const getOrderId = async (req, res) => {
  console.log("===============CHECKING================")
  const { amount, receipt } = req.body;
  console.log(req.body);

  try {
    const razorpay = new Razorpay({
      key_id: RAZORPAY_ID_KEY,
      key_secret: RAZORPAY_SECRET_KEY,
    });

    console.log("RAZORPAY ==");

    const options = { receipt, currency: 'INR', amount };
    console.log("OPTIONS");
    console.log(options);

    const order = await razorpay.orders.create(options);
    console.log('order ==', order);

    if (!order) {
      return res.status(500).send('Error');
    }

    res.json(order);
  } catch (err) {
    console.log("@@@@@@@@@@@@@ ERROR @@@@@@@@@@@@@@@", err);
    console.log(err);
    res.status(500).send(err);
  }
};

const paymentCallBack = async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    req.body;

  const sha = crypto.createHmac('sha256', RAZORPAY_SECRET_KEY);
  sha.update(`${razorpay_order_id}|${razorpay_payment_id}`);
  const digest = sha.digest('hex');

  // Log the calculated digest for debugging
  console.log('Calculated Digest:', digest);

  if (digest !== razorpay_signature) {
    return res.status(400).json({ msg: 'Transaction is not legit!' });
  }

  try {
    // Create a payment record in the database
    const payment = await prisma.payment.create({
      data: {
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        paymentStatus: true, // Assuming the payment was successful
        signature: razorpay_signature,
        // Add more fields as needed
      },
    });

    res.json({
      msg: 'success',
      payment,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send('Error');
  }
};

const getPaymentDetails = async (req, res) => {
  try {
    const { id, signature, paymentSubscriptionId, email } = req.params;
    console.log('payment req.params', req.params);
    console.log('payment email', email);

    const findCustomer = await prisma.customer.findFirst({
      where: {
        email: email,
      },
    });
    console.log('findCustomer===', findCustomer);

    const paymentId = id;

    var instance = new Razorpay({
      key_id: RAZORPAY_ID_KEY,
      key_secret: RAZORPAY_SECRET_KEY,
    });

    let paymentDetails = await instance.payments.fetch(paymentId);
    // Create a new entry in the Payment model
    const payment = await prisma.payment.create({
      data: {
        paymentId: paymentDetails.id,
        orderId: paymentDetails.order_id,
        paymentStatus: paymentDetails.status === 'captured',
        paymentAmount: paymentDetails.amount / 100, // Convert amount from paise to rupees
        paymentMethod: paymentDetails.method,
        paymentDate: new Date(paymentDetails.created_at * 1000), // Convert timestamp to Date object
        // Add other fields as needed
        email: paymentDetails.email,
        contact: paymentDetails.contact,
        customerId: paymentDetails.customer_id,
        token_id: paymentDetails.token_id,
        fee: paymentDetails.fee / 100, // Convert amount from paise to rupees
        tax: paymentDetails.tax / 100, // Convert amount from paise to rupees
        rrn: paymentDetails.acquirer_data?.rrn,
        upiTransactionId: paymentDetails.acquirer_data?.upi_transaction_id,
        signature: signature,
        paymentSubscriptionId,
      },
    });
    // console.log(paymentDetails);
    // console.log('Payment created:', payment);
    res.json(201).json(payment);
  } catch (error) {
    console.log(error);
    res.status(500).send('Error');
  }
};

module.exports = {
  getPaymentDetails,
  paymentCallBack,
  getOrderId,
};
