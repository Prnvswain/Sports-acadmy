import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../lib/auth/password";

const prisma = new PrismaClient();

const DEMO_PASSWORD = "Demo@12345";

async function main() {
  console.log("Seeding SAMS database...");

  const passwordHash = await hashPassword(DEMO_PASSWORD);

  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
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
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.academy.deleteMany();

  const superAdmin = await prisma.user.create({
    data: {
      email: "superadmin@sams.io",
      passwordHash,
      firstName: "Super",
      lastName: "Admin",
      role: "SUPER_ADMIN",
      academyId: null,
    },
  });

  const trialEndsAt = new Date();
  trialEndsAt.setDate(trialEndsAt.getDate() + 14);

  const academy1 = await prisma.academy.create({
    data: {
      name: "Elite Sports Academy",
      slug: "elite-sports",
      email: "contact@elitesports.demo",
      phone: "+91 9876543210",
      address: "42 Champions Lane",
      city: "Mumbai",
      state: "Maharashtra",
      country: "IN",
      latitude: 19.076,
      longitude: 72.8777,
      attendanceRadius: 100,
      subscriptionPlan: "PROFESSIONAL",
      subscriptionStatus: "ACTIVE",
      trialEndsAt,
      maxCoaches: 20,
      maxStudents: 500,
      maxBatches: 30,
    },
  });

  const academy2 = await prisma.academy.create({
    data: {
      name: "Future Stars Academy",
      slug: "future-stars",
      email: "hello@futurestars.demo",
      phone: "+91 9123456789",
      address: "15 Victory Road",
      city: "Delhi",
      state: "Delhi",
      country: "IN",
      latitude: 28.6139,
      longitude: 77.209,
      attendanceRadius: 150,
      subscriptionPlan: "STARTER",
      subscriptionStatus: "TRIAL",
      trialEndsAt,
      maxCoaches: 5,
      maxStudents: 100,
      maxBatches: 10,
    },
  });

  const admin1 = await prisma.user.create({
    data: {
      email: "admin@elitesports.demo",
      passwordHash,
      firstName: "Raj",
      lastName: "Sharma",
      role: "ACADEMY_ADMIN",
      academyId: academy1.id,
    },
  });

  const admin2 = await prisma.user.create({
    data: {
      email: "admin@futurestars.demo",
      passwordHash,
      firstName: "Priya",
      lastName: "Patel",
      role: "ACADEMY_ADMIN",
      academyId: academy2.id,
    },
  });

  const coachUser1 = await prisma.user.create({
    data: {
      email: "coach.mike@elitesports.demo",
      passwordHash,
      firstName: "Mike",
      lastName: "Johnson",
      role: "COACH",
      academyId: academy1.id,
    },
  });

  const coachUser2 = await prisma.user.create({
    data: {
      email: "coach.sara@elitesports.demo",
      passwordHash,
      firstName: "Sara",
      lastName: "Williams",
      role: "COACH",
      academyId: academy1.id,
    },
  });

  const coachUser3 = await prisma.user.create({
    data: {
      email: "coach.alex@futurestars.demo",
      passwordHash,
      firstName: "Alex",
      lastName: "Kumar",
      role: "COACH",
      academyId: academy2.id,
    },
  });

  const coach1 = await prisma.coach.create({
    data: {
      academyId: academy1.id,
      userId: coachUser1.id,
      firstName: "Mike",
      lastName: "Johnson",
      email: "coach.mike@elitesports.demo",
      phone: "+91 9988776655",
    },
  });

  const coach2 = await prisma.coach.create({
    data: {
      academyId: academy1.id,
      userId: coachUser2.id,
      firstName: "Sara",
      lastName: "Williams",
      email: "coach.sara@elitesports.demo",
      phone: "+91 9988776644",
    },
  });

  const coach3 = await prisma.coach.create({
    data: {
      academyId: academy2.id,
      userId: coachUser3.id,
      firstName: "Alex",
      lastName: "Kumar",
      email: "coach.alex@futurestars.demo",
      phone: "+91 9988776633",
    },
  });

  const sport1 = await prisma.sport.create({
    data: {
      academyId: academy1.id,
      name: "Cricket",
      description: "Professional cricket training program",
    },
  });

  const sport2 = await prisma.sport.create({
    data: {
      academyId: academy1.id,
      name: "Football",
      description: "Youth football development",
    },
  });

  const sport3 = await prisma.sport.create({
    data: {
      academyId: academy2.id,
      name: "Tennis",
      description: "Tennis coaching for all ages",
    },
  });

  const plan1 = await prisma.plan.create({
    data: {
      academyId: academy1.id,
      name: "Monthly Plan",
      description: "Monthly membership",
      amount: 3000,
      durationDays: 30,
    },
  });

  const plan2 = await prisma.plan.create({
    data: {
      academyId: academy1.id,
      name: "Quarterly Plan",
      description: "3-month membership with discount",
      amount: 8000,
      durationDays: 90,
    },
  });

  const plan3 = await prisma.plan.create({
    data: {
      academyId: academy2.id,
      name: "Monthly Plan",
      description: "Monthly tennis membership",
      amount: 2500,
      durationDays: 30,
    },
  });

  const batch1 = await prisma.batch.create({
    data: {
      academyId: academy1.id,
      sportId: sport1.id,
      name: "Cricket U-14 Morning",
      description: "Under-14 morning batch",
      startTime: "06:00",
      endTime: "08:00",
      maxCapacity: 25,
    },
  });

  const batch2 = await prisma.batch.create({
    data: {
      academyId: academy1.id,
      sportId: sport2.id,
      name: "Football U-16 Evening",
      description: "Under-16 evening batch",
      startTime: "17:00",
      endTime: "19:00",
      maxCapacity: 30,
    },
  });

  const batch3 = await prisma.batch.create({
    data: {
      academyId: academy2.id,
      sportId: sport3.id,
      name: "Tennis Beginners",
      description: "Beginner tennis batch",
      startTime: "07:00",
      endTime: "09:00",
      maxCapacity: 15,
    },
  });

  await prisma.batchCoach.createMany({
    data: [
      { academyId: academy1.id, batchId: batch1.id, coachId: coach1.id },
      { academyId: academy1.id, batchId: batch2.id, coachId: coach2.id },
      { academyId: academy2.id, batchId: batch3.id, coachId: coach3.id },
    ],
  });

  const students = await Promise.all([
    prisma.student.create({
      data: {
        academyId: academy1.id,
        planId: plan1.id,
        firstName: "Arjun",
        lastName: "Mehta",
        email: "arjun@student.demo",
        phone: "+91 9000000001",
        guardianName: "Vikram Mehta",
        guardianPhone: "+91 9000000011",
        dateOfBirth: new Date("2012-03-15"),
      },
    }),
    prisma.student.create({
      data: {
        academyId: academy1.id,
        planId: plan1.id,
        firstName: "Neha",
        lastName: "Gupta",
        email: "neha@student.demo",
        phone: "+91 9000000002",
        guardianName: "Anita Gupta",
        guardianPhone: "+91 9000000012",
        dateOfBirth: new Date("2011-07-22"),
      },
    }),
    prisma.student.create({
      data: {
        academyId: academy1.id,
        planId: plan2.id,
        firstName: "Rohan",
        lastName: "Singh",
        email: "rohan@student.demo",
        phone: "+91 9000000003",
        guardianName: "Harpreet Singh",
        guardianPhone: "+91 9000000013",
        dateOfBirth: new Date("2010-11-08"),
      },
    }),
    prisma.student.create({
      data: {
        academyId: academy2.id,
        planId: plan3.id,
        firstName: "Isha",
        lastName: "Reddy",
        email: "isha@student.demo",
        phone: "+91 9000000004",
        guardianName: "Lakshmi Reddy",
        guardianPhone: "+91 9000000014",
        dateOfBirth: new Date("2013-01-30"),
      },
    }),
    prisma.student.create({
      data: {
        academyId: academy2.id,
        planId: plan3.id,
        firstName: "Dev",
        lastName: "Nair",
        email: "dev@student.demo",
        phone: "+91 9000000005",
        guardianName: "Suresh Nair",
        guardianPhone: "+91 9000000015",
        dateOfBirth: new Date("2012-09-12"),
      },
    }),
  ]);

  await prisma.batchStudent.createMany({
    data: [
      {
        academyId: academy1.id,
        batchId: batch1.id,
        studentId: students[0]!.id,
      },
      {
        academyId: academy1.id,
        batchId: batch1.id,
        studentId: students[1]!.id,
      },
      {
        academyId: academy1.id,
        batchId: batch2.id,
        studentId: students[2]!.id,
      },
      {
        academyId: academy2.id,
        batchId: batch3.id,
        studentId: students[3]!.id,
      },
      {
        academyId: academy2.id,
        batchId: batch3.id,
        studentId: students[4]!.id,
      },
    ],
  });

  await prisma.performanceAttribute.createMany({
    data: [
      {
        academyId: academy1.id,
        name: "Batting Technique",
        description: "Batting form and shot selection",
        maxScore: 10,
        isApproved: true,
      },
      {
        academyId: academy1.id,
        name: "Bowling Accuracy",
        description: "Line and length consistency",
        maxScore: 10,
        isApproved: true,
      },
      {
        academyId: academy2.id,
        name: "Serve Power",
        description: "Serve speed and placement",
        maxScore: 10,
        isApproved: true,
      },
    ],
  });

  console.log("Seed completed successfully!");
  console.log("");
  console.log("Demo credentials (password for all):", DEMO_PASSWORD);
  console.log("");
  console.log("Super Admin:  superadmin@sams.io");
  console.log("Academy 1 Admin: admin@elitesports.demo");
  console.log("Academy 2 Admin: admin@futurestars.demo");
  console.log("Coach 1: coach.mike@elitesports.demo");
  console.log("Coach 2: coach.sara@elitesports.demo");
  console.log("Coach 3: coach.alex@futurestars.demo");
  console.log("");
  console.log(`Created: 2 academies, ${students.length} students, 3 coaches`);
  console.log(`Super admin ID: ${superAdmin.id}`);
  console.log(`Admin 1 ID: ${admin1.id}, Admin 2 ID: ${admin2.id}`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
