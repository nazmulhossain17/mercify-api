import express from "express";
import memberRouter from "./routes/member/member.route";
import referalRouter from "./routes/referal/referal.route";
import uploadRouter from "./routes/uploadRoute";
import cors from "cors";
import cookieParser from "cookie-parser";
import membershipRouter from "./routes/member/membership.route";
import savingsRouter from "./routes/savings/savings.route";
import donationRouter from "./routes/donation/donation.route";
import loanRouter from "./routes/loanApplication/loanApplication.route";
import paymentRouter from "./routes/payment/payment.route";
import dashboardRouter from "./routes/dashboard/dashboard.route";
import projectRouter from "./routes/project/project.route";
import AdminFeerouter from "./routes/adminfee/adminfee.routes";
import scheduleRouter from "./routes/schedule/schedule.route";
import contactRouter from "./routes/contact/contact.routes";
import TransactionRouter from "./routes/transactionRoute";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    // origin: "https://mercify-ca171.web.app",
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(cookieParser());

app.use("/member", memberRouter);
app.use("/membership-form", membershipRouter);
app.use("/referal", referalRouter);
app.use("/api/savings", savingsRouter);
app.use("/api/donation", donationRouter);
app.use("/api/loan", loanRouter);
app.use("/api/payment", paymentRouter);
app.use("/api/projects", projectRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/upload", uploadRouter);
app.use("/api/adminfee", AdminFeerouter);
app.use("/api/schedule-payment", scheduleRouter)
app.use("/api/contact-admin", contactRouter)
app.use("/api/all-transactions", TransactionRouter)

app.get("/", (req, res) => {
  res.send("Hello World!");
});

export default app;
