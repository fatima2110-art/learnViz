import { KeyRound } from 'lucide-react';
import ComingSoon from '@/components/academy/ComingSoon';

export default function SecretKeysPage() {
  return (
    <ComingSoon
      icon={KeyRound}
      title="Secret Keys"
      description="Generate and revoke the 16-character keys students use to sign in."
      accent="linear-gradient(135deg, #7B5EA7, #A78BFA)"
    />
  );
}
