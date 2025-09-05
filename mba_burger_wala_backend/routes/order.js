import express from "express";
import { isAdmin, isAuthenticated } from "../middlewares/auth.js";
import { createOrder, createOnlineOrder, getAdminOrders, getMyOrders, getOrderDetails, processOrder, paymentVerification } from "../controllers/order.js";

const router = express.Router();

// router.post("/createorder", createOrder)
router.post("/createorder", isAuthenticated, createOrder)

// router.post("/createorderonline", createOnlineOrder)
router.post("/createorderonline", isAuthenticated, createOnlineOrder);

router.post("/verifyonlinepayment", isAuthenticated, paymentVerification);

router.get("/orders", isAuthenticated, getMyOrders);

router.get("/order/:id", isAuthenticated, getOrderDetails);

// For ADMIN
router.get("/admin/orders", isAuthenticated, isAdmin,getAdminOrders);

router.get("/admin/processorder/:id", isAuthenticated, isAdmin, processOrder);

export default router;