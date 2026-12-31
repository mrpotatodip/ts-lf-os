import type { DashboardSectionName } from "../utils/dashboard-navs";
import { DashboardWorkspace } from "./dashboard-workspace";

type DashboardSectionProps = { section: DashboardSectionName };

export function DashboardSection({ section }: DashboardSectionProps) {
  return <DashboardWorkspace section={section} />;
}
