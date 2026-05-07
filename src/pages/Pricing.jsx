import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Card, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Logo } from '@/components/Logo';

const plans = [
  {
    name: 'Free',
    price: 'PKR 0',
    cadence: 'forever',
    description: 'First 3 topics per chapter, all 6 subjects, basic progress tracking.',
    features: ['First 3 topics per chapter', 'Free animations', 'Basic progress tracking'],
    cta: 'Get started',
  },
  {
    name: 'Premium Monthly',
    price: 'PKR 499',
    cadence: 'per month',
    description: 'Unlock the full library with month-to-month flexibility.',
    features: [
      'All topics, every chapter',
      'All animations',
      'Urdu explanations',
      'Streaks &amp; full progress',
      'Downloadable PDF notes',
    ],
    badge: 'Most popular',
    cta: 'Start premium',
  },
  {
    name: 'Premium Yearly',
    price: 'PKR 3,999',
    cadence: 'per year',
    description: 'Save ~33% versus monthly. Best for board-exam prep.',
    features: [
      'Everything in Monthly',
      'Priority support',
      'Save PKR 1,989 vs monthly',
    ],
    cta: 'Go yearly',
  },
];

export default function Pricing() {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Logo />
        <Link to="/login">
          <Button variant="ghost" size="sm">Sign in</Button>
        </Link>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="font-display text-5xl font-semibold tracking-tight text-ink">
            Simple, fair pricing
          </h1>
          <p className="mt-4 text-lg text-ink-muted">
            Free for the first three topics of every chapter. Upgrade when you want everything.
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
                      <span dangerouslySetInnerHTML={{ __html: f }} />
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter>
                <Link to="/register" className="w-full">
                  <Button
                    variant={plan.badge ? 'primary' : 'secondary'}
                    className="w-full"
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
