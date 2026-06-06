import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../lib/auth/password";

const prisma = new PrismaClient();

const DEMO_PASSWORD = "Demo@12345";

function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function calcFinalFee(
  registrationFee: number,
  additionalCharges: number,
  discount: number,
  multiplier: number,
): number {
  return Math.max(
    0,
    (registrationFee + additionalCharges - discount) * multiplier,
  );
}

async function main() {
  console.log("🌱 Seeding SAMS database...\n");

  const passwordHash = await hashPassword(DEMO_PASSWORD);

  // Clear all data (respect FK order)
  await prisma.performanceScore.deleteMany();
  await prisma.performanceAttribute.deleteMany();
  await prisma.studentAttendance.deleteMany();
  await prisma.coachAttendance.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.batchStudent.deleteMany();
  await prisma.batchCoach.deleteMany();
  await prisma.batch.deleteMany();
  await prisma.student.deleteMany();
  await prisma.coach.deleteMany();
  await prisma.plan.deleteMany();
  await prisma.sport.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.academy.deleteMany();
  await prisma.subscriptionPlan.deleteMany();

  // ─── Platform: Subscription Plans ─────────────────────────────────────────
  const starterPlan = await prisma.subscriptionPlan.create({
    data: {
      name: "Starter",
      maxStudents: 100,
      maxCoaches: 5,
      price: 999,
      features: {
        modules: ["sports", "batches", "students", "attendance"],
        support: "email",
        reports: false,
      },
    },
  });

  const professionalPlan = await prisma.subscriptionPlan.create({
    data: {
      name: "Professional",
      maxStudents: 500,
      maxCoaches: 20,
      price: 2999,
      features: {
        modules: [
          "sports",
          "batches",
          "students",
          "attendance",
          "performance",
          "payments",
          "reports",
        ],
        support: "priority",
        reports: true,
      },
    },
  });

  const enterprisePlan = await prisma.subscriptionPlan.create({
    data: {
      name: "Enterprise",
      maxStudents: 5000,
      maxCoaches: 100,
      price: 9999,
      features: {
        modules: "all",
        support: "dedicated",
        reports: true,
        api: true,
        customBranding: true,
      },
    },
  });

  // ─── Auth: Super Admin ────────────────────────────────────────────────────
  await prisma.user.create({
    data: {
      email: "superadmin@sams.io",
      passwordHash,
      role: "SUPER_ADMIN",
      academyId: null,
    },
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // ─── Academy 1: Elite Sports Academy ─────────────────────────────────────
  const academy1 = await prisma.academy.create({
    data: {
      name: "Elite Sports Academy",
      slug: "elite-sports",
      logo: null,
      address: "42 Champions Lane, Bandra West, Mumbai, Maharashtra 400050",
      lat: 19.0596,
      lng: 72.8295,
      attendanceRadius: 100,
      status: "ACTIVE",
    },
  });

  await prisma.subscription.create({
    data: {
      academyId: academy1.id,
      planId: professionalPlan.id,
      startDate: today,
      endDate: addMonths(today, 12),
      status: "ACTIVE",
    },
  });

  await prisma.setting.createMany({
    data: [
      {
        academyId: academy1.id,
        key: "contact_email",
        value: "contact@elitesports.demo",
      },
      {
        academyId: academy1.id,
        key: "contact_phone",
        value: "+91 9876543210",
      },
      {
        academyId: academy1.id,
        key: "receipt_prefix",
        value: "ELT",
      },
      {
        academyId: academy1.id,
        key: "admin_name",
        value: "Raj Sharma",
      },
    ],
  });

  const admin1 = await prisma.user.create({
    data: {
      email: "admin@elitesports.demo",
      passwordHash,
      role: "ACADEMY_ADMIN",
      academyId: academy1.id,
    },
  });

  const coachUser1 = await prisma.user.create({
    data: {
      email: "coach.mike@elitesports.demo",
      passwordHash,
      role: "COACH",
      academyId: academy1.id,
    },
  });

  const coachUser2 = await prisma.user.create({
    data: {
      email: "coach.sara@elitesports.demo",
      passwordHash,
      role: "COACH",
      academyId: academy1.id,
    },
  });

  const coach1 = await prisma.coach.create({
    data: {
      academyId: academy1.id,
      userId: coachUser1.id,
      name: "Mike Johnson",
      phone: "+91 9988776655",
      address: "Mumbai, Maharashtra",
      joinDate: addMonths(today, -6),
    },
  });

  const coach2 = await prisma.coach.create({
    data: {
      academyId: academy1.id,
      userId: coachUser2.id,
      name: "Sara Williams",
      phone: "+91 9988776644",
      address: "Mumbai, Maharashtra",
      joinDate: addMonths(today, -4),
    },
  });

  const sport1 = await prisma.sport.create({
    data: {
      academyId: academy1.id,
      name: "Cricket",
      description: "Professional cricket training for all age groups",
      fee: 5000,
    },
  });

  const sport2 = await prisma.sport.create({
    data: {
      academyId: academy1.id,
      name: "Football",
      description: "Youth football development program",
      fee: 4500,
    },
  });

  const plan1 = await prisma.plan.create({
    data: {
      academyId: academy1.id,
      name: "Monthly",
      durationMonths: 1,
      multiplier: 1,
    },
  });

  const plan2 = await prisma.plan.create({
    data: {
      academyId: academy1.id,
      name: "Quarterly",
      durationMonths: 3,
      multiplier: 0.9,
    },
  });

  const batch1 = await prisma.batch.create({
    data: {
      academyId: academy1.id,
      sportId: sport1.id,
      name: "Cricket U-14 Morning",
      startTime: "06:00",
      endTime: "08:00",
      capacity: 25,
      status: "ACTIVE",
    },
  });

  const batch2 = await prisma.batch.create({
    data: {
      academyId: academy1.id,
      sportId: sport2.id,
      name: "Football U-16 Evening",
      startTime: "17:00",
      endTime: "19:00",
      capacity: 30,
      status: "ACTIVE",
    },
  });

  await prisma.batchCoach.createMany({
    data: [
      { academyId: academy1.id, batchId: batch1.id, coachId: coach1.id },
      { academyId: academy1.id, batchId: batch2.id, coachId: coach2.id },
    ],
  });

  const student1Fee = calcFinalFee(5000, 500, 0, Number(plan1.multiplier));
  const student2Fee = calcFinalFee(5000, 0, 500, Number(plan1.multiplier));
  const student3Fee = calcFinalFee(4500, 1000, 0, Number(plan2.multiplier));

  const student1 = await prisma.student.create({
    data: {
      academyId: academy1.id,
      name: "Arjun Mehta",
      dob: new Date("2012-03-15"),
      phone: "+91 9000000001",
      guardianName: "Vikram Mehta",
      guardianPhone: "+91 9000000011",
      address: "Andheri West, Mumbai",
      joinDate: addMonths(today, -2),
      sportId: sport1.id,
      planId: plan1.id,
      registrationFee: 5000,
      additionalCharges: 500,
      discount: 0,
      finalFee: student1Fee,
    },
  });

  const student2 = await prisma.student.create({
    data: {
      academyId: academy1.id,
      name: "Neha Gupta",
      dob: new Date("2011-07-22"),
      phone: "+91 9000000002",
      guardianName: "Anita Gupta",
      guardianPhone: "+91 9000000012",
      address: "Bandra West, Mumbai",
      joinDate: addMonths(today, -1),
      sportId: sport1.id,
      planId: plan1.id,
      registrationFee: 5000,
      additionalCharges: 0,
      discount: 500,
      finalFee: student2Fee,
    },
  });

  const student3 = await prisma.student.create({
    data: {
      academyId: academy1.id,
      name: "Rohan Singh",
      dob: new Date("2010-11-08"),
      phone: "+91 9000000003",
      guardianName: "Harpreet Singh",
      guardianPhone: "+91 9000000013",
      address: "Powai, Mumbai",
      joinDate: today,
      sportId: sport2.id,
      planId: plan2.id,
      registrationFee: 4500,
      additionalCharges: 1000,
      discount: 0,
      finalFee: student3Fee,
    },
  });

  await prisma.batchStudent.createMany({
    data: [
      { academyId: academy1.id, batchId: batch1.id, studentId: student1.id },
      { academyId: academy1.id, batchId: batch1.id, studentId: student2.id },
      { academyId: academy1.id, batchId: batch2.id, studentId: student3.id },
    ],
  });

  await prisma.payment.createMany({
    data: [
      {
        academyId: academy1.id,
        studentId: student1.id,
        amount: student1Fee,
        dueDate: addDays(today, 15),
        status: "PENDING",
        receiptNumber: "ELT-2026-00001",
      },
      {
        academyId: academy1.id,
        studentId: student2.id,
        amount: student2Fee,
        dueDate: addDays(today, -5),
        paidDate: today,
        method: "UPI",
        status: "PAID",
        receiptNumber: "ELT-2026-00002",
      },
      {
        academyId: academy1.id,
        studentId: student3.id,
        amount: student3Fee,
        dueDate: addDays(today, -10),
        status: "OVERDUE",
        receiptNumber: "ELT-2026-00003",
      },
    ],
  });

  await prisma.coachAttendance.create({
    data: {
      academyId: academy1.id,
      coachId: coach1.id,
      date: today,
      status: "PRESENT",
      lat: 19.0596,
      lng: 72.8295,
    },
  });

  await prisma.studentAttendance.createMany({
    data: [
      {
        academyId: academy1.id,
        batchId: batch1.id,
        studentId: student1.id,
        date: today,
        status: "PRESENT",
        markedById: coachUser1.id,
      },
      {
        academyId: academy1.id,
        batchId: batch1.id,
        studentId: student2.id,
        date: today,
        status: "LATE",
        markedById: coachUser1.id,
      },
    ],
  });

  const attr1 = await prisma.performanceAttribute.create({
    data: {
      academyId: academy1.id,
      name: "Batting Technique",
      description: "Batting form, footwork, and shot selection",
      requestedById: coachUser1.id,
      status: "APPROVED",
    },
  });

  await prisma.performanceAttribute.create({
    data: {
      academyId: academy1.id,
      name: "Bowling Accuracy",
      description: "Line, length, and consistency",
      requestedById: coachUser1.id,
      status: "PENDING",
    },
  });

  await prisma.performanceScore.create({
    data: {
      academyId: academy1.id,
      studentId: student1.id,
      attributeId: attr1.id,
      coachId: coach1.id,
      score: 8,
      note: "Excellent footwork, needs work on cover drive",
    },
  });

  await prisma.notification.createMany({
    data: [
      {
        academyId: academy1.id,
        userId: admin1.id,
        type: "PAYMENT_OVERDUE",
        title: "Overdue Payment",
        body: "Rohan Singh has an overdue payment of ₹5,310",
        isRead: false,
      },
      {
        academyId: academy1.id,
        userId: coachUser1.id,
        type: "ATTENDANCE",
        title: "Attendance Marked",
        body: "You marked attendance for Cricket U-14 Morning batch",
        isRead: true,
      },
    ],
  });

  // ─── Academy 2: Future Stars Academy ─────────────────────────────────────
  const academy2 = await prisma.academy.create({
    data: {
      name: "Future Stars Academy",
      slug: "future-stars",
      address: "15 Victory Road, Connaught Place, New Delhi 110001",
      lat: 28.6315,
      lng: 77.2167,
      attendanceRadius: 150,
      status: "ACTIVE",
    },
  });

  await prisma.subscription.create({
    data: {
      academyId: academy2.id,
      planId: starterPlan.id,
      startDate: today,
      endDate: addDays(today, 14),
      status: "TRIAL",
    },
  });

  await prisma.setting.createMany({
    data: [
      {
        academyId: academy2.id,
        key: "contact_email",
        value: "hello@futurestars.demo",
      },
      {
        academyId: academy2.id,
        key: "contact_phone",
        value: "+91 9123456789",
      },
      {
        academyId: academy2.id,
        key: "receipt_prefix",
        value: "FST",
      },
      {
        academyId: academy2.id,
        key: "admin_name",
        value: "Priya Patel",
      },
    ],
  });

  const admin2 = await prisma.user.create({
    data: {
      email: "admin@futurestars.demo",
      passwordHash,
      role: "ACADEMY_ADMIN",
      academyId: academy2.id,
    },
  });

  const coachUser3 = await prisma.user.create({
    data: {
      email: "coach.alex@futurestars.demo",
      passwordHash,
      role: "COACH",
      academyId: academy2.id,
    },
  });

  const coach3 = await prisma.coach.create({
    data: {
      academyId: academy2.id,
      userId: coachUser3.id,
      name: "Alex Kumar",
      phone: "+91 9988776633",
      joinDate: addMonths(today, -3),
    },
  });

  const sport3 = await prisma.sport.create({
    data: {
      academyId: academy2.id,
      name: "Tennis",
      description: "Tennis coaching for beginners to advanced",
      fee: 6000,
    },
  });

  const plan3 = await prisma.plan.create({
    data: {
      academyId: academy2.id,
      name: "Monthly",
      durationMonths: 1,
      multiplier: 1,
    },
  });

  const batch3 = await prisma.batch.create({
    data: {
      academyId: academy2.id,
      sportId: sport3.id,
      name: "Tennis Beginners",
      startTime: "07:00",
      endTime: "09:00",
      capacity: 15,
      status: "ACTIVE",
    },
  });

  await prisma.batchCoach.create({
    data: {
      academyId: academy2.id,
      batchId: batch3.id,
      coachId: coach3.id,
    },
  });

  const student4Fee = calcFinalFee(6000, 0, 0, 1);
  const student5Fee = calcFinalFee(6000, 200, 300, 1);

  const student4 = await prisma.student.create({
    data: {
      academyId: academy2.id,
      name: "Isha Reddy",
      dob: new Date("2013-01-30"),
      phone: "+91 9000000004",
      guardianName: "Lakshmi Reddy",
      guardianPhone: "+91 9000000014",
      joinDate: addMonths(today, -1),
      sportId: sport3.id,
      planId: plan3.id,
      registrationFee: 6000,
      finalFee: student4Fee,
    },
  });

  const student5 = await prisma.student.create({
    data: {
      academyId: academy2.id,
      name: "Dev Nair",
      dob: new Date("2012-09-12"),
      phone: "+91 9000000005",
      guardianName: "Suresh Nair",
      guardianPhone: "+91 9000000015",
      joinDate: today,
      sportId: sport3.id,
      planId: plan3.id,
      registrationFee: 6000,
      additionalCharges: 200,
      discount: 300,
      finalFee: student5Fee,
    },
  });

  await prisma.batchStudent.createMany({
    data: [
      { academyId: academy2.id, batchId: batch3.id, studentId: student4.id },
      { academyId: academy2.id, batchId: batch3.id, studentId: student5.id },
    ],
  });

  await prisma.performanceAttribute.create({
    data: {
      academyId: academy2.id,
      name: "Serve Power",
      description: "Serve speed and placement accuracy",
      requestedById: coachUser3.id,
      status: "APPROVED",
    },
  });

  await prisma.notification.create({
    data: {
      academyId: academy2.id,
      userId: admin2.id,
      type: "SUBSCRIPTION",
      title: "Trial Ending Soon",
      body: "Your trial subscription expires in 14 days. Upgrade to continue.",
      isRead: false,
    },
  });

  // ─── Audit log samples ────────────────────────────────────────────────────
  await prisma.auditLog.createMany({
    data: [
      {
        academyId: academy1.id,
        userId: admin1.id,
        action: "CREATE",
        entity: "Student",
        entityId: student1.id,
        newData: { name: student1.name },
        ip: "127.0.0.1",
      },
      {
        userId: admin1.id,
        action: "LOGIN",
        entity: "User",
        entityId: admin1.id,
        ip: "127.0.0.1",
      },
    ],
  });

  console.log("✅ Seed completed successfully!\n");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("Demo credentials (password for all):", DEMO_PASSWORD);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
  console.log("SUPER ADMIN:     superadmin@sams.io");
  console.log("ACADEMY 1 ADMIN: admin@elitesports.demo");
  console.log("ACADEMY 2 ADMIN: admin@futurestars.demo");
  console.log("COACH (Elite):   coach.mike@elitesports.demo");
  console.log("COACH (Elite):   coach.sara@elitesports.demo");
  console.log("COACH (Future):  coach.alex@futurestars.demo");
  console.log("\n📊 Created:");
  console.log(`   • ${3} subscription plans`);
  console.log(`   • ${2} academies with subscriptions`);
  console.log(`   • ${3} sports, ${3} fee plans, ${3} batches`);
  console.log(`   • ${3} coaches, ${5} students`);
  console.log(`   • Payments, attendance, performance & notifications`);
  console.log(`\n   Starter plan ID: ${starterPlan.id}`);
  console.log(`   Professional plan ID: ${professionalPlan.id}`);
  console.log(`   Enterprise plan ID: ${enterprisePlan.id}`);
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
