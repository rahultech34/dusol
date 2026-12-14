async function testEndpoints() {
  const baseUrl = "http://localhost:3000";

  console.log("Testing endpoints on", baseUrl);

  // 1. Test Public Student Zone Page
  try {
    const res = await fetch(`${baseUrl}/student-zone`);
    console.log(`[Public] /student-zone -> Status: ${res.status}`);
  } catch (e: unknown) {
    console.log(`[Public] /student-zone -> Error: ${e instanceof Error ? e.message : String(e)}`);
  }

  // 2. Test Public Student Zone Detail Page
  try {
    const res = await fetch(`${baseUrl}/student-zone/admission`);
    console.log(`[Public] /student-zone/admission -> Status: ${res.status}`);
  } catch (e: unknown) {
    console.log(`[Public] /student-zone/admission -> Error: ${e instanceof Error ? e.message : String(e)}`);
  }

  // 3. Test Public Courses Page for MBA Specialization
  try {
    const res = await fetch(`${baseUrl}/courses/mba-information-technology`);
    console.log(`[Public] /courses/mba-information-technology -> Status: ${res.status}`);
  } catch (e: unknown) {
    console.log(`[Public] /courses/mba-information-technology -> Error: ${e instanceof Error ? e.message : String(e)}`);
  }

  // 4. Test Admin Login and authenticated API endpoints
  const adminEmail = process.env.ADMIN_EMAIL || "admin@dusol.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "";
  if (!adminPassword) {
    console.log("[Auth] Skipping admin login check (set ADMIN_EMAIL and ADMIN_PASSWORD env vars to test).");
    return;
  }

  try {
    const adminEmail = process.env.TEST_ADMIN_EMAIL || "";
    const adminPassword = process.env.TEST_ADMIN_PASSWORD || "";
    if (!adminEmail || !adminPassword) {
      throw new Error("Set TEST_ADMIN_EMAIL and TEST_ADMIN_PASSWORD environment variables.");
    }
    const loginRes = await fetch(`${baseUrl}/api/admin/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: adminEmail, password: adminPassword }),
    });
    console.log(`[Auth] /api/admin/auth/login -> Status: ${loginRes.status}`);
    const cookie = loginRes.headers.get("set-cookie") || "";

    if (loginRes.ok) {
      // Test MBA Specializations API
      const mbaRes = await fetch(`${baseUrl}/api/admin/programs?type=mba`, {
        headers: { Cookie: cookie },
      });
      const mbaData = await mbaRes.json();
      console.log(`[Admin API] /api/admin/programs?type=mba -> Status: ${mbaRes.status}, Count: ${mbaData.programs?.length}`);

      // Test Student Zone API
      const szRes = await fetch(`${baseUrl}/api/admin/student-zone`, {
        headers: { Cookie: cookie },
      });
      const szData = await szRes.json();
      console.log(`[Admin API] /api/admin/student-zone -> Status: ${szRes.status}, Count: ${szData.items?.length}`);

      // Test Admin MBA page
      const adminMbaPage = await fetch(`${baseUrl}/admin/mba-specializations`, {
        headers: { Cookie: cookie },
      });
      console.log(`[Admin Page] /admin/mba-specializations -> Status: ${adminMbaPage.status}`);

      // Test Admin Student Zone page
      const adminSzPage = await fetch(`${baseUrl}/admin/student-zone`, {
        headers: { Cookie: cookie },
      });
      console.log(`[Admin Page] /admin/student-zone -> Status: ${adminSzPage.status}`);

      // Test Admin Dashboard page
      const adminDashboard = await fetch(`${baseUrl}/admin/dashboard`, {
        headers: { Cookie: cookie },
      });
      console.log(`[Admin Page] /admin/dashboard -> Status: ${adminDashboard.status}`);
    }
  } catch (e: unknown) {
    console.log(`[Auth/Admin] Error: ${e instanceof Error ? e.message : String(e)}`);
  }
}

testEndpoints();
