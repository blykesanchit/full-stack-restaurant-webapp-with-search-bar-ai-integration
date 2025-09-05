import {User} from "../models/User.js"
import {Order} from "../models/Order.js"
import {asyncTryCatchErrorHandler} from "../middlewares/errorMiddleware.js"

export const getMyProfile = (req, res, next) => {
    res.status(200).json({
        success: true,
        user: req.user,
    })
}

// logging out with passport is very easy
export const logout = (req, res, next) => {
    // logout func removed the passport user infor from session
    req.logout(() => {
        req.session.destroy((err)=> {
            if(err) return next(err);

            res.clearCookie("passport_gauth_server_side_session")

            res.status(200).json({
                success: true,
                message: "Logged out",
            })
        })
    })
}

export const getAllUsersForAdmin = asyncTryCatchErrorHandler(async (req, res, next) => {
    const users = await User.find({});
    
    res.status(200).json({
        success: true,
        users: users,
    });
})

export const getAdminStats = asyncTryCatchErrorHandler(async (req, res, next) => {
    const usersCount = await User.countDocuments();
    const orders = await Order.find({});

    const preparingOrders = orders.filter(
        (order) => order.orderStatus === "Preparing"
    )
    const shippedOrders = orders.filter(
        (order) => order.orderStatus === "Shipped"
    )
    const deliveredOrders = orders.filter(
        (order) => order.orderStatus === "Delivered"
    )

    let totalIncome = 0;

    orders.forEach((order) => {
        totalIncome += order.totalPrice;
    })

    res.status(200).json({
        success: true,
        usersCount,
        ordersCount: {
            total: orders.length,
            preparingOrders,
            shippedOrders,
            deliveredOrders
        },
        totalIncome: totalIncome,
    })
})