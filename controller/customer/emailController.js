const prisma = require('../../config/db');
const sendMail = require('../../middlewares/email');

const emailController = {
  sendOrderDetails: async (req, res) => {
    try {
      const { customerEmail, products } = req.body;
      console.log('req.body', req.body);

      const adminEmail = process.env.ADMIN_EMAIL_ID;
      let totalAmount = 0;
      const productDetailsArray = await Promise.all(
        products.map(async (product) => {
          const findProduct = await prisma.product.findFirst({
            where: { id: product.productId },
          });

          totalAmount += findProduct.afterDiscountPrice * product.quantity;
          const orderedDate = new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          });

          return `
            <tr style="border-bottom: 1px solid #e0e0e0; padding: 15px 0;">
              <td style="padding-right: 20px;">
                <img src="${findProduct.thumbnail}" alt="${findProduct.productTitle
            }" width="100" style="border-radius: 5px;" />
              </td>
              <td style="padding-right: 20px;">
                <div>
                  <h3 style="margin: 0; font-size: 16px; color: #333;">${findProduct.productTitle
            }</h3>
                  <p style="margin: 5px 0; color: #888;">Ordered on:${orderedDate} </p>
                </div>
              </td>
              <td>
                <p style="margin: 0; font-weight: bold; color: #333;">₹${findProduct.afterDiscountPrice * product.quantity
            }</p>
              </td>
            </tr>
          `;
        })
      );

      const productDetails = productDetailsArray.join('');
      console.log('product details', productDetails);

      const emailContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
          <h2 style="color: #333;">Order Confirmation</h2>
          <p style="color: #555;">Thank you for your purchase! Your order details are as follows:</p>
          
          <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
            ${productDetails}
          </table>
          
          <h3 style="margin-top: 20px; color: #333;">Total Amount Payable: ₹${totalAmount}</h3>
          
          <p style="color: #555; margin-top: 20px;">
            Your order will be delivered within the estimated delivery dates. You can track your order using the link in the email or in your account dashboard.
          </p>
          
          <p style="color: #888;">For any questions or concerns, feel free to contact our support team.</p>
          
          <div style="margin-top: 30px; text-align: center;">
            <a href="${process.env.FRONTEND_URL}dashboard/customer/myorder" style="background-color: #4CAF50; color: white; padding: 10px 20px; border-radius: 5px; text-decoration: none;">Track Order</a>
          </div>
        </div>
      `;

      const customerMailOptions = {
        email: customerEmail,
        subject: 'Order Confirmation - Your Products',
        html: emailContent,
      };

      const adminMailOptions = {
        email: adminEmail,
        subject: 'Order Confirmation - Admin',
        html: emailContent,
      };

      await sendMail(customerMailOptions);
      await sendMail(adminMailOptions);

      return res.status(200).json({ message: 'Emails sent successfully!' });
    } catch (error) {
      console.error('Error sending email:', error);
      return res.status(500).json({ message: 'Server error' });
    }
  },
};

module.exports = emailController;
