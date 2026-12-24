import { useState } from "react";
import { useParams, useNavigate, Link, Navigate } from "react-router-dom";
import { toast } from "sonner";
import { Loader2, ShieldCheck, Lock, ChevronLeft, BadgeCheck } from "lucide-react";
import { courseBySlug } from "@/data/seed";
import { CourseThumb } from "@/components/course/CourseThumb";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import { enroll, isEnrolled } from "@/lib/learningStore";
import { applicationFor, STATUS } from "@/lib/applicationStore";
import { REQUIRE_APPLICATION } from "@/data/programs";
import { createOrder, openCheckout, verifyPayment, paymentsConfigured } from "@/lib/adapters/payments";
import { formatMoney } from "@/lib/format";
import { NotFound } from "@/features/misc/NotFound";

export function Checkout() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const course = courseBySlug(slug);
  const [processing, setProcessing] = useState(false);

  if (!course) return <NotFound />;
  // Admission is by application: route into the flow (approved applicants
  // enrol on the application's simulated enrolment step).
  if (REQUIRE_APPLICATION) {
    const app = applicationFor(user?.uid, course.id);
    const to = isEnrolled(user?.uid, course.id) ? `/learn/${course.slug}`
      : app?.status === STATUS.APPROVED ? `/application/${app.id}/enrol` : `/apply/${course.slug}`;
    return <Navigate to={to} replace />;
  }
  const total = course.price; // server prices this authoritatively; tax-inclusive

  async function handlePay() {
    setProcessing(true);
    try {
      if (paymentsConfigured) {
        // Live Razorpay flow - server prices, creates the order, and confirms
        // capture via signature + payments.fetch before enrolment.
        const order = await createOrder({ kind: "course", itemId: course.id });
        const resp = await openCheckout({ order, user, description: course.title });
        const result = await verifyPayment({
          orderId: resp.razorpay_order_id,
          paymentId: resp.razorpay_payment_id,
          signature: resp.razorpay_signature,
        });
        if (result.status === "paid") {
          enroll(user?.uid, course.id);
          toast.success("Payment successful", { description: "You're enrolled." });
          navigate(`/learn/${course.slug}`);
        } else if (result.status === "pending") {
          toast("Payment processing", { description: "We'll confirm your enrolment shortly." });
          navigate("/dashboard/courses");
        } else {
          toast.error("Payment failed", { description: "Please try again." });
        }
      } else {
        // Dev fallback (functions not deployed / no key) - simulate.
        await new Promise((r) => setTimeout(r, 800));
        enroll(user?.uid, course.id);
        toast.success("Enrolment complete", { description: "Simulated checkout (no gateway configured)." });
        navigate(`/learn/${course.slug}`);
      }
    } catch (err) {
      toast.error("Checkout failed", { description: err?.message || "Please try again." });
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Button asChild variant="ghost" size="sm" className="mb-4 text-muted-foreground">
        <Link to={`/courses/${course.slug}`}><ChevronLeft className="size-4" /> Back to course</Link>
      </Button>
      <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Checkout</h1>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardContent className="flex gap-4 p-4">
            <div className="w-40 shrink-0 overflow-hidden rounded-md"><CourseThumb course={course} compact /></div>
            <div className="min-w-0">
              <h2 className="font-medium leading-snug">{course.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{course.instructor.name}</p>
              <div className="mt-2 flex items-center gap-2">
                <Badge variant="secondary">{course.level}</Badge>
                <Badge variant="gold">Certificate</Badge>
              </div>
              <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                <li className="flex items-center gap-2"><BadgeCheck className="size-4 text-success" /> Lifetime access to all lectures</li>
                <li className="flex items-center gap-2"><BadgeCheck className="size-4 text-success" /> Final exam &amp; verifiable certificate</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <aside>
          <Card className="lg:sticky lg:top-6">
            <CardContent className="p-5">
              <h3 className="font-semibold">Order summary</h3>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between"><dt className="text-muted-foreground">Course price</dt><dd className="tabular-nums">{formatMoney(course.price)}</dd></div>
                <Separator className="my-2" />
                <div className="flex items-center justify-between"><dt className="text-base font-semibold">Total</dt><dd className="text-base font-semibold tabular-nums">{formatMoney(total)}</dd></div>
                <p className="text-xs text-muted-foreground">Inclusive of applicable taxes.</p>
              </dl>

              <Button className="mt-5 w-full" size="lg" onClick={handlePay} disabled={processing}>
                {processing ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />}
                Pay {formatMoney(total)}
              </Button>

              {!paymentsConfigured && (
                <p className="mt-2 rounded-md bg-warning-soft px-2.5 py-1.5 text-center text-xs text-warning">
                  Dev mode - simulated checkout (set VITE_RAZORPAY_KEY_ID + deploy functions for live)
                </p>
              )}
              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="size-4 text-success" /> Secure payment via Razorpay
              </div>
              <p className="mt-3 text-center text-xs text-muted-foreground">
                By purchasing you agree to our <Link to="/terms" className="underline">Terms</Link> and <Link to="/refund-policy" className="underline">Refund Policy</Link>.
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
