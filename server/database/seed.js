const bcrypt = require("bcrypt");

async function seedDatabase(db) {
  const existingUsers = await db.get("SELECT COUNT(*) as count FROM users");

  if (existingUsers.count > 0) {
    console.log("Seed skipped: users already exist");
    return;
  }

  const adminPassword = await bcrypt.hash("Admin123!", 10);
  const managerPassword = await bcrypt.hash("Manager123!", 10);
  const memberPassword = await bcrypt.hash("Member123!", 10);

  const adminResult = await db.run(
    `
    INSERT INTO users (name, email, password_hash, role)
    VALUES (?, ?, ?, ?)
    `,
    ["Admin User", "admin@test.com", adminPassword, "admin"]
  );

  const managerResult = await db.run(
    `
    INSERT INTO users (name, email, password_hash, role)
    VALUES (?, ?, ?, ?)
    `,
    ["Manager User", "manager@test.com", managerPassword, "manager"]
  );

  const memberResult = await db.run(
    `
    INSERT INTO users (name, email, password_hash, role)
    VALUES (?, ?, ?, ?)
    `,
    ["Member User", "member@test.com", memberPassword, "member"]
  );

  const project1 = await db.run(
    `
    INSERT INTO projects (name, description, due_date, status, created_by)
    VALUES (?, ?, ?, ?, ?)
    `,
    [
      "Website Redesign",
      "Refresh the company website UI",
      "2026-05-15",
      "active",
      adminResult.lastID,
    ]
  );

  const project2 = await db.run(
    `
    INSERT INTO projects (name, description, due_date, status, created_by)
    VALUES (?, ?, ?, ?, ?)
    `,
    [
      "Mobile App MVP",
      "Build first mobile prototype",
      "2026-06-01",
      "on hold",
      managerResult.lastID,
    ]
  );

  await db.run(
    `
    INSERT INTO tasks (
      project_id,
      name,
      description,
      due_date,
      status,
      priority,
      created_by,
      assigned_to
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      project1.lastID,
      "Create wireframes",
      "Initial homepage and dashboard wireframes",
      "2026-04-25",
      "active",
      "high",
      adminResult.lastID,
      managerResult.lastID,
    ]
  );

  await db.run(
    `
    INSERT INTO tasks (
      project_id,
      name,
      description,
      due_date,
      status,
      priority,
      created_by,
      assigned_to
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      project1.lastID,
      "Set up color palette",
      "Choose brand colors and typography",
      "2026-04-28",
      "on hold",
      "medium",
      adminResult.lastID,
      memberResult.lastID,
    ]
  );

  await db.run(
    `
    INSERT INTO tasks (
      project_id,
      name,
      description,
      due_date,
      status,
      priority,
      created_by,
      assigned_to
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      project2.lastID,
      "Build login API integration",
      "Connect frontend login to backend auth",
      "2026-05-02",
      "active",
      "high",
      managerResult.lastID,
      memberResult.lastID,
    ]
  );

  console.log("Seed data inserted successfully");
}

module.exports = { seedDatabase };