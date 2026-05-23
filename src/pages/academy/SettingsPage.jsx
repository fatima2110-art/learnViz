import { Settings } from 'lucide-react';
import ComingSoon from '@/components/academy/ComingSoon';

export default function SettingsPage() {
  return (
    <ComingSoon
      icon={Settings}
      title="Settings"
      description="Update your academy profile, branding, and contact details."
      accent="linear-gradient(135deg, #4A90C4, #60A5FA)"
    />
  );
}
