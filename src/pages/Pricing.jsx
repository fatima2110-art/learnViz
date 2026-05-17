import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Card, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuthStore } from '@/store/authStore';
import { useLanguage } from '@/i18n/LanguageProvider';

function buildPlans(t) {
  return [
    {
      name: t('pricing.free'),
      price: 'PKR 0',
      cadence: t('pricing.freeCadence'),
      description: t('pricing.freeDesc'),
      features: [
        t('pricing.feature.firstThree'),
        t('pricing.feature.freeAnims'),
        t('pricing.feature.basicProgress'),
      ],
      cta: t('pricing.cta.getStarted'),
    },
    {
      name: t('pricing.monthly'),
      price: 'PKR 499',
      cadence: t('pricing.monthlyCadence'),
      description: t('pricing.monthlyDesc'),
      features: [
        t('pricing.feature.allTopics'),
        t('pricing.feature.allAnims'),
        t('pricing.feature.urdu'),
        t('pricing.feature.streaks'),
        t('pricing.feature.pdf'),
      ],
      badge: t('pricing.mostPopular'),
      cta: t('pricing.cta.startPremium'),
    },
    {
      name: t('pricing.yearly'),
      price: 'PKR 3,999',
      cadence: t('pricing.yearlyCadence'),
      description: t('pricing.yearlyDesc'),
      features: [
        t('pricing.feature.everythingMonthly'),
        t('pricing.feature.priority'),
        t('pricing.feature.savePKR'),
      ],
      cta: t('pricing.cta.goYearly'),
    },
  ];
}

export default function Pricing() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { t } = useLanguage();
  const plans = buildPlans(t);

  function handlePlanClick() {
    navigate(user ? '/dashboard' : '/login');
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="font-display text-5xl font-semibold tracking-tight text-ink">
          {t('pricing.title')}
        </h1>
        <p className="mt-4 text-lg text-ink-muted">
          {t('pricing.subtitle')}
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {plans.map((plan) => (
          <Card key={plan.name} className="flex flex-col">
            <div className="mb-4 flex items-center justify-between">
              <CardTitle>{plan.name}</CardTitle>
              {plan.badge && <Badge variant="premium">{plan.badge}</Badge>}
            </div>
            <p className="font-display text-4xl font-semibold tracking-tight text-ink">
              {plan.price}
              <span className="ml-2 text-base font-normal text-ink-muted">/ {plan.cadence}</span>
            </p>
            <CardDescription className="mt-3">{plan.description}</CardDescription>

            <CardContent className="mt-6 flex-1">
              <ul className="space-y-3 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-premium" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </CardContent>

            <CardFooter>
              <Button
                variant={plan.badge ? 'primary' : 'secondary'}
                className="w-full"
                onClick={handlePlanClick}
              >
                {plan.cta}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
