import { Briefcase, ShoppingCart, Laptop, User, HeartPulse, CheckSquare } from 'lucide-react';
import type { TaskCategory } from '@/lib/types';
import type { LucideProps } from 'lucide-react';

interface TaskIconProps extends LucideProps {
    category: TaskCategory;
}

export const TaskIcon = ({ category, ...props }: TaskIconProps) => {
  const iconMap: Record<TaskCategory, React.ElementType> = {
    meeting: Briefcase,
    errand: ShoppingCart,
    work: Laptop,
    personal: User,
    health: HeartPulse,
  };
  const Icon = iconMap[category] || CheckSquare;
  return <Icon {...props} />;
};
