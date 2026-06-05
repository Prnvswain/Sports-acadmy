$routes = @(
  @{ path = "app/api/sports/route.ts"; entity = "sports" },
  @{ path = "app/api/sports/[id]/route.ts"; entity = "sport"; hasId = $true },
  @{ path = "app/api/batches/route.ts"; entity = "batches" },
  @{ path = "app/api/batches/[id]/route.ts"; entity = "batch"; hasId = $true },
  @{ path = "app/api/coaches/route.ts"; entity = "coaches" },
  @{ path = "app/api/coaches/[id]/route.ts"; entity = "coach"; hasId = $true },
  @{ path = "app/api/coaches/import/route.ts"; entity = "coach-import" },
  @{ path = "app/api/students/route.ts"; entity = "students" },
  @{ path = "app/api/students/[id]/route.ts"; entity = "student"; hasId = $true },
  @{ path = "app/api/students/import/route.ts"; entity = "student-import" },
  @{ path = "app/api/students/template/route.ts"; entity = "student-template" },
  @{ path = "app/api/payments/route.ts"; entity = "payments" },
  @{ path = "app/api/payments/[id]/route.ts"; entity = "payment"; hasId = $true },
  @{ path = "app/api/payments/[id]/receipt/route.ts"; entity = "payment-receipt"; hasId = $true },
  @{ path = "app/api/attendance/coach/route.ts"; entity = "coach-attendance" },
  @{ path = "app/api/attendance/batch/[batchId]/route.ts"; entity = "batch-attendance" },
  @{ path = "app/api/performance/attributes/route.ts"; entity = "performance-attributes" },
  @{ path = "app/api/performance/attributes/[id]/route.ts"; entity = "performance-attribute"; hasId = $true },
  @{ path = "app/api/performance/scores/route.ts"; entity = "performance-scores" },
  @{ path = "app/api/notifications/route.ts"; entity = "notifications" },
  @{ path = "app/api/notifications/[id]/read/route.ts"; entity = "notification-read"; hasId = $true },
  @{ path = "app/api/reports/[type]/pdf/route.ts"; entity = "report-pdf" },
  @{ path = "app/api/reports/[type]/excel/route.ts"; entity = "report-excel" },
  @{ path = "app/api/reports/[type]/csv/route.ts"; entity = "report-csv" },
  @{ path = "app/api/settings/route.ts"; entity = "settings" },
  @{ path = "app/api/cron/notifications/route.ts"; entity = "cron-notifications" }
)

foreach ($route in $routes) {
  $entity = $route.entity
  if ($route.hasId) {
    $content = @"
import { errorResponse, ErrorCodes } from "@/lib/api/response";

export async function GET() {
  return errorResponse("Not implemented", ErrorCodes.INTERNAL_ERROR, 501);
}

export async function PUT() {
  return errorResponse("Not implemented", ErrorCodes.INTERNAL_ERROR, 501);
}

export async function PATCH() {
  return errorResponse("Not implemented", ErrorCodes.INTERNAL_ERROR, 501);
}

export async function DELETE() {
  return errorResponse("Not implemented", ErrorCodes.INTERNAL_ERROR, 501);
}
"@
  } else {
    $content = @"
import { errorResponse, ErrorCodes } from "@/lib/api/response";

export async function GET() {
  return errorResponse("Not implemented", ErrorCodes.INTERNAL_ERROR, 501);
}

export async function POST() {
  return errorResponse("Not implemented", ErrorCodes.INTERNAL_ERROR, 501);
}
"@
  }
  Set-Content -Path $route.path -Value $content -Encoding UTF8
}

Write-Host "Generated $($routes.Count) API routes"
