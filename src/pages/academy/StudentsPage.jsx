import { Users } from 'lucide-react';
import ComingSoon from '@/components/academy/ComingSoon';

export default function StudentsPage() {
  return (
    <ComingSoon
      icon={Users}
      title="Students"
      description="Browse and manage students enrolled in your academy."
      accent="linear-gradient(135deg, #0F766E, #14B8A6)"
    />
  );
}
