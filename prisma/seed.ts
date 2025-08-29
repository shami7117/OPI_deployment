import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting seed...");

  // Create company with complete data
  const erac = await prisma.company.upsert({
    where: { slug: "erac" },
    update: {},
    create: { 
      slug: "erac", 
      name: "Erac Inc.",
      sector: "Technology",
      description: "Leading enterprise software solutions company specializing in ERP systems and digital transformation.",
      website: "https://erac.com",
      companySize: "MEDIUM",
      status: "ACTIVE"
    },
  });

  // Create sales person
  const salesPerson = await prisma.salesPerson.upsert({
    where: { companyId: erac.id },
    update: {},
    create: {
      firstName: "Sarah",
      lastName: "Johnson",
      email: "sarah.johnson@erac.com",
      phoneNumber: "+1-555-0123",
      companyId: erac.id
    }
  });

  // Create users with complete profile data
  const owner = await prisma.user.upsert({
    where: { email: "testahtshamshami1771@gmail.com" },
    update: {},
    create: { 
      email: "testahtshamshami1771@gmail.com", 
      name: "Ahmed Hashmi",
      firstName: "Ahmed",
      lastName: "Hashmi",
      jobTitle: "CEO & Founder",
      department: "Executive",
      phoneNumber: "+1-555-0001",
      role: "OWNER", 
      companyId: erac.id 
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: "manager@erac.test" },
    update: {},
    create: { 
      email: "manager@erac.test", 
      name: "Jane Smith",
      firstName: "Jane",
      lastName: "Smith",
      jobTitle: "Project Manager",
      department: "Operations",
      phoneNumber: "+1-555-0002",
      role: "MANAGER", 
      companyId: erac.id 
    },
  });

  const employee = await prisma.user.upsert({
    where: { email: "dev@erac.test" },
    update: {},
    create: { 
      email: "dev@erac.test", 
      name: "John Doe",
      firstName: "John",
      lastName: "Doe",
      jobTitle: "Software Developer",
      department: "Engineering",
      phoneNumber: "+1-555-0003",
      role: "EMPLOYEE", 
      companyId: erac.id 
    },
  });

  // Create additional employees for more realistic data
  const employee2 = await prisma.user.upsert({
    where: { email: "alice@erac.test" },
    update: {},
    create: { 
      email: "alice@erac.test", 
      name: "Alice Wilson",
      firstName: "Alice",
      lastName: "Wilson",
      jobTitle: "Business Analyst",
      department: "Finance",
      phoneNumber: "+1-555-0004",
      role: "EMPLOYEE", 
      companyId: erac.id 
    },
  });

  // Create project with complete data
  const proj = await prisma.project.create({
    data: { 
      name: "ERP Rollout", 
      description: "Complete implementation of new ERP system across all departments with focus on finance and operations modules.",
      startDate: new Date("2024-01-15"),
      endDate: new Date("2024-12-31"),
      budget: 250000.00,
      priority: "HIGH",
      status: "ACTIVE",
      companyId: erac.id, 
      managerId: manager.id 
    },
  });

  // Create secondary project
  const proj2 = await prisma.project.create({
    data: { 
      name: "Customer Portal", 
      description: "Development of customer-facing portal for self-service and support ticket management.",
      startDate: new Date("2024-03-01"),
      endDate: new Date("2024-09-30"),
      budget: 150000.00,
      priority: "MEDIUM",
      status: "ACTIVE",
      companyId: erac.id, 
      managerId: manager.id 
    },
  });

  // Create streams with complete data
  const financeStream = await prisma.stream.create({
    data: {
      name: "Finance Module",
      description: "Implementation of finance and accounting modules including AP, AR, and financial reporting.",
      startDate: new Date("2024-01-15"),
      endDate: new Date("2024-06-30"),
      emailFrequency: "WEEKLY",
      emailStartDate: new Date("2024-01-22"),
      emailEndDate: new Date("2024-06-30"),
      status: "ACTIVE",
      projectId: proj.id,
      companyId: erac.id,
      managerId: manager.id,
    },
  });

  const hrStream = await prisma.stream.create({
    data: {
      name: "HR Module",
      description: "Human resources management system including payroll, benefits, and employee records.",
      startDate: new Date("2024-04-01"),
      endDate: new Date("2024-10-31"),
      emailFrequency: "BI_WEEKLY",
      emailStartDate: new Date("2024-04-01"),
      emailEndDate: new Date("2024-10-31"),
      status: "ACTIVE",
      projectId: proj.id,
      companyId: erac.id,
      managerId: manager.id,
    },
  });

  const portalStream = await prisma.stream.create({
    data: {
      name: "Portal Frontend",
      description: "User interface and experience design for customer portal.",
      startDate: new Date("2024-03-01"),
      endDate: new Date("2024-07-31"),
      emailFrequency: "WEEKLY",
      emailStartDate: new Date("2024-03-01"),
      emailEndDate: new Date("2024-07-31"),
      status: "ACTIVE",
      projectId: proj2.id,
      companyId: erac.id,
      managerId: manager.id,
    },
  });

  // Create stream memberships
  await prisma.streamMember.create({
    data: { 
      streamId: financeStream.id, 
      userId: employee2.id, // Alice in Finance
      status: "ACTIVE"
    },
  });

  await prisma.streamMember.create({
    data: { 
      streamId: financeStream.id, 
      userId: employee.id, // John also in Finance
      status: "ACTIVE"
    },
  });

  await prisma.streamMember.create({
    data: { 
      streamId: hrStream.id, 
      userId: employee.id, // John in HR too
      status: "ACTIVE"
    },
  });

  await prisma.streamMember.create({
    data: { 
      streamId: portalStream.id, 
      userId: employee.id, // John in Portal
      status: "ACTIVE"
    },
  });

  // Create prompts
  const prompt1 = await prisma.prompt.create({
    data: {
      name: "Weekly Progress Update",
      content: "Please provide a detailed update on your weekly progress including:\n1. Tasks completed\n2. Current challenges\n3. Next week's priorities\n4. Any support needed",
      status: "ACTIVE",
      companyId: erac.id,
      projectId: proj.id,
      createdById: owner.id,
      lastUpdatedById: owner.id
    }
  });

  const prompt2 = await prisma.prompt.create({
    data: {
      name: "Monthly Team Retrospective",
      content: "Monthly retrospective questions:\n1. What went well this month?\n2. What could be improved?\n3. What should we start doing?\n4. What should we stop doing?\n5. Team collaboration feedback",
      status: "ACTIVE",
      companyId: erac.id,
      createdById: manager.id,
      lastUpdatedById: manager.id
    }
  });

  // Create user tags
  await prisma.userTag.createMany({
    data: [
      { name: "Frontend", userId: employee.id },
      { name: "React", userId: employee.id },
      { name: "TypeScript", userId: employee.id },
      { name: "Finance Expert", userId: employee2.id },
      { name: "SAP", userId: employee2.id },
      { name: "Business Analysis", userId: employee2.id },
    ]
  });

  // Create sample invite
  const invite = await prisma.invite.create({
    data: {
      email: "newemployee@erac.test",
      role: "EMPLOYEE",
      streamIds: [financeStream.id],
      token: "sample-invite-token-123",
      status: "PENDING",
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      companyId: erac.id,
      invitedById: owner.id,
      sentCount: 1
    }
  });

  console.log("✅ Seed completed successfully!");
  console.log(`📊 Created:
  - 1 Company (${erac.name})
  - 1 Sales Person (${salesPerson.firstName} ${salesPerson.lastName})
  - 4 Users (1 Owner, 1 Manager, 2 Employees)
  - 2 Projects (${proj.name}, ${proj2.name})
  - 3 Streams (${financeStream.name}, ${hrStream.name}, ${portalStream.name})
  - 4 Stream Memberships
  - 2 Prompts
  - 6 User Tags
  - 1 Pending Invite`);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });