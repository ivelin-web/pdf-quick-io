"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlanManager, PLANS, type PlanType } from "@/lib/pricing";
import { Crown, FileText, Zap, CheckCircle, ArrowRight } from "lucide-react";

interface PlanStatusProps {
  onUpgradeClick?: (planType: PlanType) => void;
}

export function PlanStatus({ onUpgradeClick }: PlanStatusProps) {
  const [userPlan, setUserPlan] = useState(PlanManager.getUserPlan());
  const [limits, setLimits] = useState(PlanManager.getCurrentLimits());

  useEffect(() => {
    const plan = PlanManager.getUserPlan();
    setUserPlan(plan);
    setLimits(PlanManager.getCurrentLimits());
  }, []);

  const currentPlan = PLANS[userPlan.type];
  const upgradeOptions = PlanManager.getUpgradeOptions(userPlan.type);

  return (
    <div className="space-y-6">
      {/* Current Plan Status */}
      <Card className={`${userPlan.type === 'free' ? 'border-muted' : userPlan.type === 'basic' ? 'border-blue-200 bg-blue-50/50' : 'border-purple-200 bg-purple-50/50'}`}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {userPlan.type === 'free' ? (
                <FileText className="h-5 w-5 text-muted-foreground" />
              ) : userPlan.type === 'basic' ? (
                <Zap className="h-5 w-5 text-blue-600" />
              ) : (
                <Crown className="h-5 w-5 text-purple-600" />
              )}
              <CardTitle className="text-lg">{currentPlan.name} Plan</CardTitle>
            </div>
            <Badge 
              variant={userPlan.type === 'free' ? 'secondary' : 'default'}
              className={userPlan.type === 'basic' ? 'bg-blue-100 text-blue-800' : userPlan.type === 'pro' ? 'bg-purple-100 text-purple-800' : ''}
            >
              {userPlan.type === 'free' ? 'Free' : `$${currentPlan.price}`}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{currentPlan.description}</p>
          
          {/* Current Plan Features */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Files per session:</span>
                <span className="font-medium">{limits.maxFiles}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>Max file size:</span>
                <span className="font-medium">{limits.maxFileSizeMB}MB</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>Watermark:</span>
                <span className={`font-medium ${limits.hasWatermark ? 'text-orange-600' : 'text-green-600'}`}>
                  {limits.hasWatermark ? 'Yes' : 'None'}
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Compression:</span>
                <span className="font-medium capitalize">{limits.compressionQuality}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>OCR (PDF to Word):</span>
                <span className={`font-medium ${limits.hasOCR ? 'text-green-600' : 'text-gray-400'}`}>
                  {limits.hasOCR ? 'Yes' : 'No'}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>Priority processing:</span>
                <span className={`font-medium ${limits.hasPriorityProcessing ? 'text-green-600' : 'text-gray-400'}`}>
                  {limits.hasPriorityProcessing ? 'Yes' : 'No'}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upgrade Options */}
      {upgradeOptions.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Upgrade Your Plan</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {upgradeOptions.map((plan) => (
              <Card key={plan.id} className="relative hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onUpgradeClick?.(plan.id)}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {plan.id === 'basic' ? (
                        <Zap className="h-5 w-5 text-blue-600" />
                      ) : (
                        <Crown className="h-5 w-5 text-purple-600" />
                      )}
                      <CardTitle className="text-lg">{plan.name}</CardTitle>
                    </div>
                    <Badge variant="default" className={plan.id === 'basic' ? 'bg-blue-600' : 'bg-purple-600'}>
                      ${plan.price}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">{plan.description}</p>
                  
                  <div className="space-y-2">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>

                  <Button 
                    className="w-full mt-4" 
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpgradeClick?.(plan.id);
                    }}
                  >
                    Upgrade for ${plan.price}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Plan Benefits Summary */}
      {userPlan.type !== 'free' && (
        <Card className="bg-green-50 border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2 text-green-800">
              <CheckCircle className="h-5 w-5" />
              <span className="font-medium">
                You&apos;re enjoying {currentPlan.name} benefits! 
                {userPlan.purchasedAt && ` Purchased on ${new Date(userPlan.purchasedAt).toLocaleDateString()}`}
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}