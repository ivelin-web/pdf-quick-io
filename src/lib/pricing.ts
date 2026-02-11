export type PlanType = 'free' | 'basic' | 'pro';

export interface PlanLimits {
  maxFiles: number;
  maxFileSizeMB: number;
  hasWatermark: boolean;
  compressionQuality: 'low' | 'medium' | 'high';
  hasAdvancedCompression: boolean;
  hasOCR: boolean;
  hasPriorityProcessing: boolean;
}

export interface Plan {
  id: PlanType;
  name: string;
  price: number;
  description: string;
  limits: PlanLimits;
  features: string[];
}

export const PLANS: Record<PlanType, Plan> = {
  free: {
    id: 'free',
    name: 'Free',
    price: 0,
    description: 'Perfect for trying out our tools',
    limits: {
      maxFiles: 1,
      maxFileSizeMB: 5,
      hasWatermark: true,
      compressionQuality: 'medium',
      hasAdvancedCompression: false,
      hasOCR: false,
      hasPriorityProcessing: false,
    },
    features: [
      '1 file up to 5MB',
      'All PDF tools',
      'Basic compression',
      'With watermark'
    ]
  },
  basic: {
    id: 'basic',
    name: 'Basic',
    price: 4.99,
    description: 'Remove watermarks and process larger files',
    limits: {
      maxFiles: 5,
      maxFileSizeMB: 25,
      hasWatermark: false,
      compressionQuality: 'high',
      hasAdvancedCompression: true,
      hasOCR: false,
      hasPriorityProcessing: false,
    },
    features: [
      'Up to 5 files, 25MB each',
      'All PDF tools',
      'Premium compression',
      'No watermark'
    ]
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    price: 9.99,
    description: 'Full access with OCR and priority processing',
    limits: {
      maxFiles: 10,
      maxFileSizeMB: 50,
      hasWatermark: false,
      compressionQuality: 'high',
      hasAdvancedCompression: true,
      hasOCR: true,
      hasPriorityProcessing: true,
    },
    features: [
      'Up to 10 files, 50MB each',
      'All PDF tools',
      'Premium compression',
      'No watermark',
      'OCR (PDF to Word)',
      'Priority processing'
    ]
  }
};

export interface UserPlan {
  type: PlanType;
  purchasedAt?: string;
  stripePaymentId?: string;
}

export class PlanManager {
  private static readonly STORAGE_KEY = 'pdf_quick_user_plan';

  static getUserPlan(): UserPlan {
    if (typeof window === 'undefined') {
      return { type: 'free' };
    }

    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error reading user plan from localStorage:', error);
    }

    return { type: 'free' };
  }

  static setUserPlan(plan: UserPlan): void {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(plan));
    } catch (error) {
      console.error('Error saving user plan to localStorage:', error);
    }
  }

  static upgradePlan(planType: PlanType, paymentId?: string): void {
    const plan: UserPlan = {
      type: planType,
      purchasedAt: new Date().toISOString(),
      stripePaymentId: paymentId
    };
    
    this.setUserPlan(plan);
  }

  static getCurrentLimits(): PlanLimits {
    const userPlan = this.getUserPlan();
    return PLANS[userPlan.type].limits;
  }

  static canUpgrade(currentPlan: PlanType, targetPlan: PlanType): boolean {
    const planOrder: PlanType[] = ['free', 'basic', 'pro'];
    const currentIndex = planOrder.indexOf(currentPlan);
    const targetIndex = planOrder.indexOf(targetPlan);
    
    return targetIndex > currentIndex;
  }

  static getUpgradeOptions(currentPlan: PlanType): Plan[] {
    return Object.values(PLANS).filter(plan => 
      this.canUpgrade(currentPlan, plan.id)
    );
  }
}