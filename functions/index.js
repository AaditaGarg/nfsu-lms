/**
 * NFSU LMS — Cloud Functions entry point.
 *
 * The trusted backend: role management, verified payments + fulfilment, exam
 * grading, certificate issuance/revocation, and instructor payouts. All
 * money/grade/certificate state changes happen here (Admin SDK), never on the
 * client.
 */
const { setGlobalOptions } = require("firebase-functions");

setGlobalOptions({ maxInstances: 10, region: "us-central1" });

const { setUserRole } = require("./src/roles");
const { createOrder, verifyPayment, razorpayWebhook } = require("./src/commerce");
const { gradeAnswer, runCode } = require("./src/grading");
const { submitExam } = require("./src/exams");
const { revokeCertificate } = require("./src/certificates");
const { recordPayout } = require("./src/finance");
const { requestLoginCode, verifyLoginCode } = require("./src/loginCode");

// Callable (client → server)
exports.setUserRole = setUserRole;
exports.createOrder = createOrder;
exports.verifyPayment = verifyPayment;
exports.gradeAnswer = gradeAnswer;
exports.runCode = runCode;
exports.submitExam = submitExam;
exports.revokeCertificate = revokeCertificate;
exports.recordPayout = recordPayout;
exports.requestLoginCode = requestLoginCode;
exports.verifyLoginCode = verifyLoginCode;

// HTTP webhook (Razorpay → server)
exports.razorpayWebhook = razorpayWebhook;
