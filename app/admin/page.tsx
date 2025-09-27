import AdminDashboard from "@/components/admin-dashboard"
import AuthGuard from "@/components/auth-guard"

export default function AdminPage() {
  return (
    <AuthGuard requiredUserType="admin">
      <main>
        <AdminDashboard />
      </main>
    </AuthGuard>
  )
}
