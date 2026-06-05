import {
  AbilityBuilder,
  createMongoAbility,
  type MongoAbility,
} from "@casl/ability";
import type { UserRole } from "@/types/enums";

export type Actions = "manage" | "create" | "read" | "update" | "delete";
export type Subjects =
  | "Academy"
  | "Sport"
  | "Plan"
  | "Batch"
  | "Coach"
  | "Student"
  | "Payment"
  | "Attendance"
  | "Performance"
  | "Notification"
  | "Report"
  | "Settings"
  | "Subscription"
  | "all";

export type AppAbility = MongoAbility<[Actions, Subjects]>;

export function defineAbilityFor(role: UserRole): AppAbility {
  const { can, cannot, build } = new AbilityBuilder<AppAbility>(
    createMongoAbility,
  );

  switch (role) {
    case "SUPER_ADMIN":
      can("manage", "all");
      break;

    case "ACADEMY_ADMIN":
      can("manage", ["Sport", "Plan", "Batch", "Coach", "Student", "Payment"]);
      can("read", ["Attendance", "Performance"]);
      can("manage", ["Notification", "Report", "Settings"]);
      cannot("delete", "Attendance");
      cannot("delete", "Performance");
      break;

    case "COACH":
      can("read", ["Batch", "Student", "Notification"]);
      can("create", ["Attendance", "Performance"]);
      can("update", ["Attendance", "Performance"]);
      can("read", ["Attendance", "Performance"]);
      break;
  }

  return build();
}

export function canPerform(
  role: UserRole,
  action: Actions,
  subject: Subjects,
): boolean {
  const ability = defineAbilityFor(role);
  return ability.can(action, subject);
}
