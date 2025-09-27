import DashboardPage from "@/components/dashboard-page"
import AuthGuard from "@/components/auth-guard"

export default function StudentDashboard() {
  return (
    <AuthGuard requiredUserType="student">
      <main>
        <DashboardPage />
      </main>
    </AuthGuard>
  )
}
