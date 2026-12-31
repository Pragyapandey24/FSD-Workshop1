import {
  Activity,
  Calculator,
  Database,
  GitCompareArrows,
  LayoutDashboard,
  Scale,
  Sparkles,
  type LucideProps,
} from "lucide-react";
import type { NavIconKey } from "@/config/navigation";

const ICON_MAP: Record<NavIconKey, React.ComponentType<LucideProps>> = {
  "layout-dashboard": LayoutDashboard,
  sparkles: Sparkles,
  calculator: Calculator,
  activity: Activity,
  database: Database,
  "git-compare-arrows": GitCompareArrows,
  scale: Scale,
};

interface NavIconProps extends LucideProps {
  name: NavIconKey;
}

export function NavIcon({ name, ...props }: NavIconProps) {
  const Icon = ICON_MAP[name];
  return <Icon {...props} />;
}
