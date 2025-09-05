import { asyncTryCatchErrorHandler } from "../middlewares/errorMiddleware.js";
import {Order} from "../models/Order.js"
import {Payment} from "../models/Payment.js"
// import { rpay_instance } from "../utils/PaymentProvider.js";
import ErrorHandler from "../utils/ErrorHandler.js";
import crypto from "crypto";

export const createOrder = asyncTryCatchErrorHandler(async (req, res, next) => {
    const {
        shippingInfo,
        orderItems,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingCharges,
        totalAmount,
        // user // uncomment after testing
    } = req.body;

    const user = req.user._id;

    const orderOptions = {
        shippingInfo,
        orderItems,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingCharges,
        totalAmount,
        user,
    };
    await Order.create(orderOptions);

    res.status(201).json({
        success: true,
        message: "Order placed successfully via COD",
    })
    next();
})

export const createOnlineOrder = asyncTryCatchErrorHandler(async (req, res, next) => {
    const {
        shippingInfo,
        orderItems,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingCharges,
        totalAmount,
        // user // uncomment after testing
    } = req.body;

    const user = req.user._id;

    const orderOptions = {
        shippingInfo,
        orderItems,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingCharges,
        totalAmount,
        user,
    };
    // await Order.create(orderOptions); // not here
    // once we verify that that the payment is done,
    // we will create order

    const options = {
        amount: totalAmount*100,
        currency: "INR",
    }

    const order = await rpay_instance.orders.create(options, function (err, order) {
        console.log(err, order);
    });

    if(!order) {
        return next(new ErrorHandler("Payment unsuccessful"));
    }

    res.status(201).json({
        success: true,
        orderOptions: orderOptions,
        order: order
    })
})

export const paymentVerification = asyncTryCatchErrorHandler(async (req, res, next) => {
    // we can do a callback on this but we will rn do this with a handler
    const {
        razorpay_payment_id,
        razorpay_order_id,
        razorpay_signature,
        orderOptions
    } = req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto.createHmac(
        "sh256",
        process.env.RAZORPAY_API_SECRET
    ).update(body).digest("hex");

    const isAuthentic = expectedSignature === razorpay_signature;

    if(isAuthentic) {
        const payment = await Payment.create({
            razorpay_order_id: razorpay_order_id,
            razorpay_payment_id: razorpay_payment_id,
            razorpay_signature: razorpay_signature,
            createdAt: new Date(Date.now())
        });

        const order = await Order.create({
            ...orderOptions, 
            "paymentMethod": "Online", 
            "paymentInfo": payment._id,
            paidAt: new Date(Date.now())
        });

        res.status(201).json({
            success: true,
            message: "Payment verified and online order placed successfully",
            order: order,
            payment_id: payment._id
        })
    } else {
        return next(new ErrorHandler(
            "Payment failed", 400
        ))
    }
})

export const getMyOrders = asyncTryCatchErrorHandler(
    async (req, res, next) => {
        // if (!req.user || !req.user._id) {
        //     return next(new ErrorHandler("User not authenticated", 401));
        // }
        const user = req.user._id; // or do req.user.id;
        
        const orders = await Order.find({
            user: user,
        }).populate("user", ["name", "role"]); 
        // this will get name & role of User using ref id of user in a dict
        // earlier: user: "asdkfsa"
        // now: user: {"_id", "name", "role"}

        res.status(201).json({
            success: true,
            message: "Fetched all user orders.",
            orders: orders,
        });
        next();
    }
)

export const getOrderDetails = asyncTryCatchErrorHandler(
    async (req, res, next) => {
        const orderid = req.params.id;
        const order = await Order.findById(orderid)
                                    .populate("user", ["name", "role"]);

        if(!order) return next(new ErrorHandler("Invalid order id", 404));

        res.status(200).json({
            success: true,
            message: "Order details fetched.",
            order: order
        })
    }
)

export const getAdminOrders = asyncTryCatchErrorHandler(async (req, res, next) => {
    const orders = await Order.find({}).populate("user", ["name", "role"])

    res.status(200).json({
        success: true,
        orders: orders
    })
})

export const processOrder = asyncTryCatchErrorHandler(async (req, res, next) => {
    const orderid = req.params.id;

    const order = await Order.findById(orderid);

    if(!order) {
        return next(new ErrorHandler(
            "Invalid order ID", 404
        ));
    }

    if(order.orderStatus === "Preparing") {
        order.orderStatus = "Shipped";
    } else if(order.orderStatus === "Shipped") {
        order.orderStatus = "Delivered";
        order.deliveredAt = new Date(Date.now());
    } else if(order.orderStatus === "Delivered") {
        return next(new ErrorHandler(
            "Order already delivered",
            400
        ))
    }

    await order.save();

    res.status(200).json({
        success: true,
        message: "order status updated."
    })
})
