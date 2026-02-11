"use client";

import { useState } from "react";
import { HeroSection } from "@/components/hero-section";
import { ToolsGrid } from "@/components/tools-grid";
import { TrustBadges } from "@/components/trust-badges";
import { PlanStatus } from "@/components/plan-status";
import { UpgradeModal } from "@/components/upgrade-modal";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { PlanManager, type PlanType } from "@/lib/pricing";

export default function Home() {
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [suggestedPlan, setSuggestedPlan] = useState<PlanType | undefined>();

  const handleUpgradeClick = (planType: PlanType) => {
    setSuggestedPlan(planType);
    setShowUpgradeModal(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        <ToolsGrid />
        <TrustBadges />
        
        {/* Pricing Section */}
        <section id="pricing" className="py-24 bg-muted/30">
          <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                Simple, Transparent Pricing
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                Choose the plan that fits your needs. No subscriptions, no recurring fees.
              </p>
            </div>
            
            <PlanStatus onUpgradeClick={handleUpgradeClick} />
          </div>
        </section>
      </main>
      <Footer />
      
      {/* Upgrade Modal */}
      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => {
          setShowUpgradeModal(false);
          setSuggestedPlan(undefined);
        }}
        currentPlan={PlanManager.getUserPlan().type}
        suggestedPlan={suggestedPlan}
      />
    </div>
  );
}
