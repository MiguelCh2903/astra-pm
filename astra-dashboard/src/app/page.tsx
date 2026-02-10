import { DashboardShell } from "@/components/layout/dashboard-shell";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { TodaysTasks } from "@/components/dashboard/todays-tasks";
import { TodaysMeetings } from "@/components/dashboard/todays-meetings";
import { ActiveTimer } from "@/components/dashboard/active-timer";
import { WeeklyCalendar } from "@/components/dashboard/weekly-calendar";
import { ActivityChart } from "@/components/dashboard/activity-chart";
import { ProjectsDonut } from "@/components/dashboard/projects-donut";
import { RemindersList } from "@/components/dashboard/reminders-list";

export default function DashboardPage() {
  return (
    <DashboardShell
      rightPanel={
        <>
          <ActivityChart />
          <ProjectsDonut />
          <RemindersList />
        </>
      }
    >
      <StatsCards />

      <div className="mt-4 grid grid-cols-3 gap-4 h-[220px]">
        <ActiveTimer />
        <TodaysTasks />
        <TodaysMeetings />
      </div>

      <div className="mt-6">
        <WeeklyCalendar />
      </div>
    </DashboardShell>
  );
}
