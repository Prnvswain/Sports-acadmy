$pages = @{
  "app/(auth)/login/page.tsx" = @{ title = "Login"; desc = "Sign in to your academy" }
  "app/(auth)/register/page.tsx" = @{ title = "Register"; desc = "Create your academy account" }
  "app/(dashboard)/admin/dashboard/page.tsx" = @{ title = "Admin Dashboard"; desc = "Academy overview and analytics" }
  "app/(dashboard)/admin/sports/page.tsx" = @{ title = "Sports"; desc = "Manage sports offered by your academy" }
  "app/(dashboard)/admin/batches/page.tsx" = @{ title = "Batches"; desc = "Manage training batches" }
  "app/(dashboard)/admin/coaches/page.tsx" = @{ title = "Coaches"; desc = "Manage academy coaches" }
  "app/(dashboard)/admin/students/page.tsx" = @{ title = "Students"; desc = "Manage enrolled students" }
  "app/(dashboard)/admin/accounts/page.tsx" = @{ title = "Accounts & Fees"; desc = "Fee management and receipts" }
  "app/(dashboard)/admin/attendance/page.tsx" = @{ title = "Attendance"; desc = "View attendance records" }
  "app/(dashboard)/admin/performance/page.tsx" = @{ title = "Performance"; desc = "Performance tracking and scores" }
  "app/(dashboard)/admin/reports/page.tsx" = @{ title = "Reports"; desc = "Export reports in PDF, Excel, and CSV" }
  "app/(dashboard)/admin/notifications/page.tsx" = @{ title = "Notifications"; desc = "Academy notifications" }
  "app/(dashboard)/admin/settings/page.tsx" = @{ title = "Settings"; desc = "Academy profile and configuration" }
  "app/(dashboard)/coach/dashboard/page.tsx" = @{ title = "Coach Dashboard"; desc = "Your coaching overview" }
  "app/(dashboard)/coach/attendance/page.tsx" = @{ title = "Attendance"; desc = "Mark your and student attendance" }
  "app/(dashboard)/coach/students/page.tsx" = @{ title = "My Students"; desc = "View assigned students" }
  "app/(dashboard)/coach/performance/page.tsx" = @{ title = "Performance"; desc = "Submit student performance scores" }
  "app/(super)/dashboard/page.tsx" = @{ title = "Platform Dashboard"; desc = "Platform-wide analytics" }
  "app/(super)/academies/page.tsx" = @{ title = "Academies"; desc = "Manage all academies" }
  "app/(super)/subscriptions/page.tsx" = @{ title = "Subscriptions"; desc = "Manage academy subscriptions" }
}

foreach ($entry in $pages.GetEnumerator()) {
  $path = $entry.Key
  $title = $entry.Value.title
  $desc = $entry.Value.desc
  $content = @"
import { PagePlaceholder } from "@/components/shared/page-placeholder";

export default function Page() {
  return <PagePlaceholder title="$title" description="$desc" />;
}
"@
  Set-Content -Path $path -Value $content -Encoding UTF8
}

Write-Host "Generated $($pages.Count) pages"
