"use client";

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { PlanManager, PLANS, type PlanType } from '@/lib/pricing';

function SuccessContent() {
  const searchParams = useSearchParams();
  const [isProcessing, setIsProcessing] = useState(true);
  const [planType, setPlanType] = useState<PlanType | null>(null);

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    const plan = searchParams.get('plan') as PlanType;

    if (sessionId && plan && (plan === 'basic' || plan === 'pro')) {
      // Upgrade the user's plan
      PlanManager.upgradePlan(plan, sessionId);
      setPlanType(plan);
    }

    setIsProcessing(false);
  }, [searchParams]);

  if (isProcessing) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Processing your payment...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!planType) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Card className="border-destructive/50 bg-destructive/5">
            <CardHeader>
              <CardTitle className="text-destructive">Payment Error</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-destructive/80 mb-4">
                There was an issue processing your payment. Please try again or contact support.
              </p>
              <Link href="/process">
                <Button variant="outline">Return to App</Button>
              </Link>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  const plan = PLANS[planType];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-4xl font-bold mb-4">Payment Successful!</h1>
          <p className="text-xl text-muted-foreground">
            Welcome to PDFQuick.io {plan.name}! Your account has been upgraded.
          </p>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{plan.name} Plan Activated</span>
              <span className="text-2xl font-bold text-green-600">${plan.price}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold mb-3">Your new benefits:</h3>
              <div className="space-y-2">
                {plan.features.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-muted/30 p-4 rounded-lg">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Files per session:</span>
                  <span className="font-medium ml-2">{plan.limits.maxFiles}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Max file size:</span>
                  <span className="font-medium ml-2">{plan.limits.maxFileSizeMB}MB</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Watermark:</span>
                  <span className="font-medium ml-2 text-green-600">None</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Compression:</span>
                  <span className="font-medium ml-2 capitalize">{plan.limits.compressionQuality}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Link href="/process" className="flex-1">
                <Button className="w-full">
                  Start Processing PDFs
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/" className="flex-1">
                <Button variant="outline" className="w-full">
                  Return to Home
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <div className="text-center mt-8">
          <p className="text-sm text-muted-foreground">
            Questions? Contact us at support@pdfquick.io
          </p>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </main>
        <Footer />
      </div>
    }>
      <SuccessContent />
    </Suspense>
  );
}