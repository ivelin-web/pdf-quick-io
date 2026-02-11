"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PLANS, type PlanType } from "@/lib/pricing";
import { createCheckoutSession, redirectToCheckout } from "@/lib/stripe";
import { Crown, Zap, CheckCircle, Loader2, X } from "lucide-react";

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPlan: PlanType;
  suggestedPlan?: PlanType;
}

export function UpgradeModal({ isOpen, onClose, currentPlan, suggestedPlan }: UpgradeModalProps) {
  const [loading, setLoading] = useState<PlanType | null>(null);
  const [error, setError] = useState<string | null>(null);

  const upgradeOptions = Object.values(PLANS).filter(plan => {
    const planOrder: PlanType[] = ['free', 'basic', 'pro'];
    const currentIndex = planOrder.indexOf(currentPlan);
    const planIndex = planOrder.indexOf(plan.id);
    return planIndex > currentIndex;
  });

  const handleUpgrade = async (planType: PlanType) => {
    if (planType === 'free') return; // Can't upgrade to free
    
    setLoading(planType);
    setError(null);

    try {
      const { sessionId } = await createCheckoutSession({
        planType: planType as 'basic' | 'pro',
        successUrl: `${window.location.origin}/success`,
        cancelUrl: window.location.href,
      });

      await redirectToCheckout(sessionId);
    } catch (err) {
      console.error('Upgrade error:', err);
      setError(err instanceof Error ? err.message : 'Failed to start checkout process');
      setLoading(null);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-2xl">Upgrade Your Plan</DialogTitle>
              <DialogDescription className="mt-2">
                Get more features and remove limitations with our premium plans
              </DialogDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        {error && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 mb-6">
            <p className="text-destructive text-sm">{error}</p>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setError(null)}
              className="mt-2"
            >
              Try Again
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {upgradeOptions.map((plan) => {
            const isLoading = loading === plan.id;
            const isSuggested = suggestedPlan === plan.id;
            
            return (
              <Card 
                key={plan.id} 
                className={`relative transition-all duration-200 ${
                  isSuggested 
                    ? 'ring-2 ring-primary shadow-lg scale-105' 
                    : 'hover:shadow-lg hover:scale-102'
                }`}
              >
                {isSuggested && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-primary text-primary-foreground px-3 py-1">
                      Recommended
                    </Badge>
                  </div>
                )}
                
                <CardHeader className="text-center pb-4">
                  <div className="flex items-center justify-center mb-4">
                    {plan.id === 'basic' ? (
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <Zap className="h-6 w-6 text-blue-600" />
                      </div>
                    ) : (
                      <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                        <Crown className="h-6 w-6 text-purple-600" />
                      </div>
                    )}
                  </div>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <div className="text-3xl font-bold mt-2">
                    ${plan.price}
                    <span className="text-sm font-normal text-muted-foreground ml-1">
                      one-time
                    </span>
                  </div>
                  <p className="text-muted-foreground text-sm mt-2">{plan.description}</p>
                </CardHeader>

                <CardContent className="space-y-6">
                  {/* Features */}
                  <div className="space-y-3">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {/* Detailed specs */}
                  <div className="bg-muted/30 p-4 rounded-lg space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Files per session:</span>
                      <span className="font-medium">{plan.limits.maxFiles}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Max file size:</span>
                      <span className="font-medium">{plan.limits.maxFileSizeMB}MB</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Compression:</span>
                      <span className="font-medium capitalize">{plan.limits.compressionQuality}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">OCR:</span>
                      <span className={`font-medium ${plan.limits.hasOCR ? 'text-green-600' : 'text-gray-400'}`}>
                        {plan.limits.hasOCR ? 'Included' : 'Not included'}
                      </span>
                    </div>
                  </div>

                  {/* CTA Button */}
                  <Button 
                    className="w-full" 
                    size="lg"
                    disabled={isLoading}
                    onClick={() => handleUpgrade(plan.id)}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      `Upgrade to ${plan.name} - $${plan.price}`
                    )}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="text-center mt-6 pt-6 border-t">
          <p className="text-sm text-muted-foreground">
            💳 Secure payment powered by Stripe • 🔒 Your files stay private • ⚡ Instant activation
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}