import { UserCheck } from 'lucide-react';
import ComingSoon from '@/components/academy/ComingSoon';

export default function AcademyPendingStudentsPage() {
  return (
    <ComingSoon
      icon={UserCheck}
      title="Pending Students"
      description="Approve students waiting to join your academy."
      accent="linear-gradient(135deg, #E8956E, #F59E0B)"
    />
  );
}
