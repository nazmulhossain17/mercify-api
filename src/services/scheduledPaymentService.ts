// import mongoose from "mongoose";
// import ScheduledPayment from "../model/payment/schedule.model";
// import { LoanApplication } from "../model/loanApplicaition/loan.model";

// export const startScheduledPaymentService = () => {
//   console.log("✅ Scheduled Payment Service started...");

//   // Run every 5 minutes (adjust as needed)
//   setInterval(async () => {
//     try {
//       const now = new Date();
//       const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
//       const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
//       const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

//       // Fetch today's payments that haven’t been rescheduled this month
//       const scheduledPayments = await ScheduledPayment.find({
//         scheduleDate: { $gte: startOfDay, $lte: endOfDay },
//         $or: [
//           { lastScheduledAt: { $lt: startOfMonth } },
//           { lastScheduledAt: { $exists: false } },
//         ],
//         status: "processing",
//       });

//       if (scheduledPayments?.length??0 > 0) {
//         console.log(`📅 Found ${scheduledPayments.length} payments due today.`);
//         // paymentType:"loan"| "monthly_savings"| "admin_fee";
//         const loanSchedulePayments = scheduledPayments.filter(sp=>sp.paymentType==='loan');
//         const monthly_savingsSchedulePayments = scheduledPayments.filter(sp=>sp.paymentType==='monthly_savings');
//         const admin_feeSchedulePayments = scheduledPayments.filter(sp=>sp.paymentType==='admin_fee');
        
//         const session = await mongoose.startSession();
//         session.startTransaction();
//         try {
//             if(loanSchedulePayments?.length){
//                 // 1. Create a new transaction record
//                 const newTx = await LoanApplication.create(
//                     [
//                     {
//                         memberId,
//                         applicationDate
//                     },
//                     ],
//                     { session }
//                 );
//             }
//         } catch (error) {
            
//         }
      
//       } else {
//         console.log("ℹ️ No payments due right now.");
//       }
//     } catch (error) {
//       console.error("❌ Error in Scheduled Payment Service:", error);
//     }
//   }, 5 * 60 * 1000); // every 5 minutes
// };
