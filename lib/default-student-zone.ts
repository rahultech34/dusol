import { StudentZoneItem } from "./types";
import { getStudentZoneCandidateSlugs } from "./url-mappings";

const ADMISSION_HTML = `<h2>DU SOL Admission 2026: Last Date, Eligibility, Fees and How to Apply</h2>
<p>Want a Delhi University degree without attending regular classes? DU SOL Admission is your gateway. The School of Open Learning, University of Delhi, offers undergraduate, postgraduate, diploma, and certificate programmes in open and distance learning mode. This guide explains DU SOL Admission 2026, including the last date, eligibility, fees, and the steps to apply.</p>

<div class="overflow-x-auto my-6">
  <table class="w-full border-collapse border border-slate-200 text-left text-sm">
    <thead>
      <tr class="bg-purple-50 text-[#652a7c]">
        <th class="p-3 border border-slate-200 font-bold">Key Information</th>
        <th class="p-3 border border-slate-200 font-bold">Details</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="p-3 border border-slate-200 font-semibold">University</td>
        <td class="p-3 border border-slate-200">School of Open Learning, University of Delhi (DU SOL)</td>
      </tr>
      <tr class="bg-slate-50/50">
        <td class="p-3 border border-slate-200 font-semibold">Admission Year / Session</td>
        <td class="p-3 border border-slate-200">2026 (January &amp; July Intakes)</td>
      </tr>
      <tr>
        <td class="p-3 border border-slate-200 font-semibold">Last Date to Apply</td>
        <td class="p-3 border border-slate-200"><strong class="text-rose-600 font-bold">31 October 2026</strong> (Subject to university extension)</td>
      </tr>
      <tr class="bg-slate-50/50">
        <td class="p-3 border border-slate-200 font-semibold">Programmes Offered</td>
        <td class="p-3 border border-slate-200">UG (BA, B.Com, BMS, BLIS) &amp; PG (MA, M.Com, MBA, MLIS)</td>
      </tr>
      <tr>
        <td class="p-3 border border-slate-200 font-semibold">Application Mode</td>
        <td class="p-3 border border-slate-200">100% Online via the official portal</td>
      </tr>
      <tr class="bg-slate-50/50">
        <td class="p-3 border border-slate-200 font-semibold">Undergraduate Fee Range</td>
        <td class="p-3 border border-slate-200">₹7,000 – ₹12,000</td>
      </tr>
      <tr>
        <td class="p-3 border border-slate-200 font-semibold">Postgraduate Fee Range</td>
        <td class="p-3 border border-slate-200">₹10,000 – ₹55,000 (MBA at top of range)</td>
      </tr>
      <tr class="bg-slate-50/50">
        <td class="p-3 border border-slate-200 font-semibold">Eligibility</td>
        <td class="p-3 border border-slate-200">10+2 for UG | Bachelor's Degree for PG</td>
      </tr>
      <tr>
        <td class="p-3 border border-slate-200 font-semibold">Official Website</td>
        <td class="p-3 border border-slate-200"><span>official university portal</span></td>
      </tr>
    </tbody>
  </table>
</div>

<h3>Final Date for DU SOL Admission 2026</h3>
<p>According to the listing, the last date for all programmes is <strong>31 October 2026</strong>. This is just a few days away, so better not wait for the last moment and keep your documents ready to complete your application as early as possible. The university conducts an intake of courses twice, in the January and July sessions, and applications are submitted online via <span>official university portal</span>. However, the last date can be extended or changed, so always check on the official website.</p>

<h3>Reasons to Pick DU SOL:</h3>
<p>The School of Open Learning caters to students and working professionals who require flexibility. Several students opt for DU SOL Admission due to the flexibility it provides along with the prestige of the name. Here is why:</p>
<ul class="list-disc pl-6 space-y-2 my-3">
  <li><strong>Trusted name:</strong> The degree comes from the University of Delhi.</li>
  <li><strong>Flexible learning:</strong> Learn at a time that fits in with your work or family commitments.</li>
  <li><strong>Affordable fees:</strong> Course costs are modest compared with many private institutions.</li>
  <li><strong>Wide choice:</strong> Programmes are available across arts, commerce, management, and library science.</li>
  <li><strong>Regular intake:</strong> Applications open twice a year.</li>
</ul>

<h3>Programmes Covered Under DU SOL Admission</h3>
<p>Candidates who apply through DU SOL Admission are offered various UG and PG courses.</p>
<p>At the undergrad level there are the options of BA (General and Honours), BCom (General and Honours), BMS and BLIS. At postgrads there are options of MA in Hindi, Sanskrit, History, Political Science, etc., besides MCom, MBA, MLIS. Each programme page of the university website provides details of the duration, medium, eligibility and fee structure of that programme so, make sure to check before selection.</p>

<h3>DU SOL Admission Eligibility</h3>
<p>The eligibility criteria for different programmes will be different. For UG courses, aspirants need to have passed class 12th and for PG courses, graduates can apply. Undergraduate selection is usually merit-based, while postgraduate selection may require CUET-PG scores. Aspirants should read the eligibility criteria on the programme page before they pay any fee.</p>

<h3>DU SOL Admission Fees</h3>
<p>The fees are different for each programme. Undergraduate courses usually fall between ₹7,000–₹12,000, while postgraduate programmes are between ₹10,000 and ₹55,000. The MBA majors will be at the top of that range. These fees are subject to change from one session to another and should be paid exclusively to the university via its website.</p>

<h3>How to Apply for DU SOL Admission 2026</h3>
<ol class="list-decimal pl-6 space-y-2 my-3">
  <li>Go to the official website of DU SOL and click on DU SOL Registration for the new registration.</li>
  <li>Provide all necessary information on the application form.</li>
  <li>Choose your programme and attach the documents.</li>
  <li>Go over the form thoroughly and submit it.</li>
  <li>Check your email for confirmation and next steps.</li>
</ol>

<h3>Items Required for DU SOL Admission</h3>
<ul class="list-disc pl-6 space-y-2 my-3">
  <li>Class 10 marksheet &amp; certificate (for Date of Birth verification)</li>
  <li>Class 12 marksheet &amp; passing certificate (for UG admissions)</li>
  <li>Graduation marksheets &amp; degree certificate (for PG &amp; MBA admissions)</li>
  <li>Valid government photo identity proof (Aadhaar Card / Voter ID / Passport)</li>
  <li>Recent passport-size colour photograph and scanned signature</li>
  <li>Category / Caste Certificate (SC / ST / OBC / EWS / PwD, if applicable)</li>
</ul>

<h3>Support and Study Centres</h3>
<p>During DU SOL Admission, help is available from the Student Service Center at <code>ssc@du.ac.in</code> or 011-29572513 / 011-29572514, and the Student Registration Division at <code>csrc@du.ac.in</code> or 011-29571301 / 011-29571528.</p>`;

const COURSES_FEES_HTML = `<h2>DUSOL Courses Fees List 2026: UG and PG Fees, Registration Charges</h2>
<p>Planning a Delhi University degree on a budget? Knowing the DUSOL Courses Fees before you apply helps you plan your finances with confidence. The School of Open Learning offers affordable undergraduate and postgraduate programmes for students who cannot attend regular college. This guide explains the DUSOL Courses Fees List for the 2026 session, including course fees, registration charges, and payment tips.</p>

<h3>UG DUSOL Courses Fees 2026</h3>
<div class="overflow-x-auto my-6">
  <table class="w-full border-collapse border border-slate-200 text-left text-sm">
    <thead>
      <tr class="bg-purple-50 text-[#652a7c]">
        <th class="p-3 border border-slate-200 font-bold">Course</th>
        <th class="p-3 border border-slate-200 font-bold">Duration</th>
        <th class="p-3 border border-slate-200 font-bold">Fee (per year)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="p-3 border border-slate-200 font-semibold">BA Programme</td>
        <td class="p-3 border border-slate-200">3 Years</td>
        <td class="p-3 border border-slate-200 font-bold text-[#652a7c]">₹10,120</td>
      </tr>
      <tr class="bg-slate-50/50">
        <td class="p-3 border border-slate-200 font-semibold">BA (Hons) English / Political Science / Economics</td>
        <td class="p-3 border border-slate-200">3 Years</td>
        <td class="p-3 border border-slate-200 font-bold text-[#652a7c]">₹10,620</td>
      </tr>
      <tr>
        <td class="p-3 border border-slate-200 font-semibold">BCom Programme</td>
        <td class="p-3 border border-slate-200">3 Years</td>
        <td class="p-3 border border-slate-200 font-bold text-[#652a7c]">₹10,000</td>
      </tr>
      <tr class="bg-slate-50/50">
        <td class="p-3 border border-slate-200 font-semibold">BCom (Hons)</td>
        <td class="p-3 border border-slate-200">3 Years</td>
        <td class="p-3 border border-slate-200 font-bold text-[#652a7c]">₹10,620</td>
      </tr>
      <tr>
        <td class="p-3 border border-slate-200 font-semibold">BBA (FIA) &amp; BMS</td>
        <td class="p-3 border border-slate-200">3 Years</td>
        <td class="p-3 border border-slate-200 font-bold text-[#652a7c]">₹21,120</td>
      </tr>
    </tbody>
  </table>
</div>

<h3>PG DUSOL Courses Fees 2026</h3>
<div class="overflow-x-auto my-6">
  <table class="w-full border-collapse border border-slate-200 text-left text-sm">
    <thead>
      <tr class="bg-purple-50 text-[#652a7c]">
        <th class="p-3 border border-slate-200 font-bold">Course</th>
        <th class="p-3 border border-slate-200 font-bold">Duration</th>
        <th class="p-3 border border-slate-200 font-bold">Fee (per year)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="p-3 border border-slate-200 font-semibold">MA Hindi / History / Political Science</td>
        <td class="p-3 border border-slate-200">2 Years</td>
        <td class="p-3 border border-slate-200 font-bold text-[#652a7c]">₹9,070</td>
      </tr>
      <tr class="bg-slate-50/50">
        <td class="p-3 border border-slate-200 font-semibold">MCom</td>
        <td class="p-3 border border-slate-200">2 Years</td>
        <td class="p-3 border border-slate-200 font-bold text-[#652a7c]">₹9,970</td>
      </tr>
      <tr>
        <td class="p-3 border border-slate-200 font-semibold">MBA (All Specializations)</td>
        <td class="p-3 border border-slate-200">2 Years</td>
        <td class="p-3 border border-slate-200 font-bold text-[#652a7c]">₹52,570</td>
      </tr>
    </tbody>
  </table>
</div>

<h3>Registration Fees</h3>
<p>General / OBC / EWS: <strong>₹500</strong> | SC / ST: <strong>₹300</strong>. Always verify the latest session fee structure directly on the official university portal before making payment.</p>`;

const HALL_TICKET_HTML = `<h2>DU SOL Hall Ticket: How to Download, Details and Important Instructions</h2>
<p>The first thing you need before entering the exam hall is your <strong>DU SOL Hall Ticket</strong>. The School of Open Learning, University of Delhi releases the admit card 7 to 10 days before semester and annual examinations begin.</p>

<h3>How to Download DU SOL Hall Ticket</h3>
<ol class="list-decimal pl-6 space-y-2 my-3">
  <li>Visit the official SOL website of the University of Delhi (<span>official university portal</span>).</li>
  <li>Open the examination or admit card / hall ticket section on the homepage or student dashboard.</li>
  <li>Log in with your SOL Roll Number, Student Name, and Date of Birth.</li>
  <li>Select your course and active semester or academic year.</li>
  <li>Check all subject codes, exam dates, and centre details carefully.</li>
  <li>Download the PDF and take at least two clear printouts.</li>
</ol>
<p>For direct access, portal links, and latest circulars, visit the <a href="/dusol-hall-ticket" class="text-[#652a7c] font-bold underline">DU SOL Hall Ticket Portal Guide</a>.</p>

<h3>Documents to Carry on Exam Day</h3>
<ul class="list-disc pl-6 space-y-2 my-3">
  <li><strong>Printed copy of your hall ticket:</strong> A clean physical printout.</li>
  <li><strong>Valid photo ID card:</strong> Your official DU SOL student ID card, Aadhaar Card, Voter ID, or Passport.</li>
  <li><strong>Basic stationery:</strong> Permitted blue/black pens and exam essentials.</li>
</ul>`;

const STUDY_MATERIAL_HTML = `<h2>DU SOL Study Material: Where to Find It and How to Use It Well</h2>
<p>If you're studying through the School of Open Learning, your books are your classroom. <strong>DU SOL Study Material</strong> is authored by University of Delhi faculty and organized by course, semester, and paper code.</p>

<h3>How to Download DU SOL Study Material</h3>
<ol class="list-decimal pl-6 space-y-2 my-3">
  <li>Visit the official SOL website of the University of Delhi (<span>official university portal</span>).</li>
  <li>Open the <strong>Study Material</strong> or <strong>e-Content (CBCS / UGCF)</strong> section on the homepage.</li>
  <li>Choose your degree programme (Undergraduate or Postgraduate) and select your course.</li>
  <li>Select your specific semester or academic year and the desired paper/subject.</li>
  <li>Download the chapter-wise or full-book PDF and save it securely on your device.</li>
</ol>
<p>For direct access, syllabus catalogues, and download links, visit the <a href="/du-sol-distance-study-material" class="text-[#652a7c] font-bold underline">DU SOL Study Material Portal Guide</a>.</p>

<h3>Types of DU SOL Resources</h3>
<ul class="list-disc pl-6 space-y-2 my-3">
  <li><strong>E-Books &amp; PDF Lessons:</strong> Free unit-wise PDFs in English and Hindi medium.</li>
  <li><strong>Video Lectures &amp; Recordings:</strong> Recorded sessions and audio explanations by DU faculty.</li>
  <li><strong>Previous Year Question Papers:</strong> Past exam papers to understand question patterns.</li>
  <li><strong>Personal Contact Programme (PCP):</strong> Weekend academic counselling classes at regional centres.</li>
</ul>`;

const RESULT_HTML = `<h2>DU SOL Result: How to Check, Download and Understand Your Marks</h2>
<p>Once semester exams conclude, every student awaits the <strong>DU SOL Result</strong>. Results are declared course-wise and semester-wise by the Examination Wing of the University of Delhi.</p>

<h3>How to Check DU SOL Result Online</h3>
<ol class="list-decimal pl-6 space-y-2 my-3">
  <li>Visit the official SOL result portal (<span>official university portal</span> or <a href="https://durslt.du.ac.in" target="_blank" rel="noopener noreferrer" class="text-[#652a7c] font-bold underline">durslt.du.ac.in</a>).</li>
  <li>Select your College Name as <em>"School of Open Learning"</em>.</li>
  <li>Enter your Examination Roll Number, Session, and Date of Birth as recorded on your admit card.</li>
  <li>Solve the Captcha code and click <strong>Print Score Card</strong>.</li>
  <li>Download and print your digital statement of marks.</li>
</ol>
<p>For quick access and direct server links, visit the <a href="/dusol-result" class="text-[#652a7c] font-bold underline">DU SOL Result &amp; Marksheet Portal</a>.</p>

<h3>Understanding Result Abbreviations</h3>
<ul class="list-disc pl-6 space-y-2 my-3">
  <li><strong>Passed / Declared:</strong> Cleared all papers in the semester.</li>
  <li><strong>ER (Essential Repeat):</strong> Reappear required in the specific paper during the next matching semester cycle.</li>
  <li><strong>AB / RA / WH:</strong> Absent, Result Awaited, or Withheld pending verification.</li>
</ul>`;

const LIBRARY_HTML = `<h2>DU SOL Library: Access, Services and How Students Can Use It</h2>
<p>The <strong>DU SOL Library</strong> supports undergraduate and postgraduate learners with textbooks, reference collections, periodicals, and digital e-resources accessible via the <strong>DU SOL Library Portal</strong>.</p>

<h3>How to Access DU SOL Library Portal</h3>
<ol class="list-decimal pl-6 space-y-2 my-3">
  <li>Visit the official SOL website (<span>official university portal</span>) or navigate to the dedicated library section.</li>
  <li>Locate the <strong>Library Portal / E-Resources / Web OPAC</strong> link.</li>
  <li>Sign in using your official SOL Roll Number, barcode, and registered date of birth.</li>
  <li>Search the catalogue by Title, Author, Keyword, ISBN, or Subject Paper Code.</li>
  <li>Browse shelf availability or open digital journals and e-books from home.</li>
</ol>
<p>For direct access, portal instructions, and digital library guides, visit the <a href="/dusol-library" class="text-[#652a7c] font-bold underline">DU SOL Library Portal Guide</a>.</p>`;

const ASSIGNMENT_STATUS_HTML = `<h2>DU SOL Assignment &amp; Internal Assessment Status Guide</h2>
<p>Under the NEP 2020 UGCF curriculum, Internal Assessments (IA) and Continuous Assessments (CA) contribute 25% to 30% of your semester marks. All MCQ assessments and assignment submissions are hosted on the official DU SOL LMS / Pragyan portal.</p>

<h3>How to Check DU SOL Assignment Status</h3>
<ol class="list-decimal pl-6 space-y-2 my-3">
  <li>Log in to the official DU SOL LMS / Pragyan assessment portal using your SOL Roll Number and Barcode.</li>
  <li>Open the <strong>Internal Assessment / Assignment Submission</strong> dashboard.</li>
  <li>Verify each paper's submission status, score summary, and completion timestamp.</li>
  <li>Download or save screenshots of your submission confirmation receipts for records.</li>
</ol>

<h3>Important Guidelines</h3>
<ul class="list-disc pl-6 space-y-2 my-3">
  <li>Complete all scheduled MCQ internal assessments before the published deadline for your semester.</li>
  <li>Ensure a stable internet connection and updated browser before starting any timed MCQ assessment.</li>
  <li>Missing internal assessment can lead to an Essential Repeat (ER) in continuous evaluation, impacting final CGPA.</li>
</ul>`;

const ALTERNATIVE_UNIVERSITIES_HTML = `<h2>Top Alternatives to DU SOL for Distance &amp; Online Learning</h2>
<p>If you are looking for 100% online degrees with live faculty classes, proctored online examinations from home, or diverse specialized programs, several other accredited universities offer high-value degrees recognized by the UGC-DEB and AICTE.</p>
<h3>Top Recommended Universities:</h3>
<ul class="list-disc pl-6 space-y-2 my-3">
  <li><strong>IGNOU (Indira Gandhi National Open University):</strong> Central university offering hundreds of diplomas, degrees, and certificate programs across India.</li>
  <li><strong>Jamia Millia Islamia (CDOE):</strong> Prominent central university in Delhi offering accredited distance BA, B.Com, and MA courses.</li>
  <li><strong>Chandigarh University Online:</strong> NAAC A+ accredited online degrees with virtual classrooms and job placement drives.</li>
  <li><strong>Amity University Online:</strong> Premier private university with global recognition and extensive MBA specializations.</li>
  <li><strong>Manipal University Online:</strong> High-ranking university known for BCA, MCA, BBA, and MBA programs with modern learning portals.</li>
</ul>`;

export const DEFAULT_STUDENT_ZONE_ITEMS: StudentZoneItem[] = [
  {
    id: "admission",
    title: "DU SOL Admission 2026: Last Date, Eligibility, Fees and How to Apply",
    slug: "dusol-admission",
    category: "Admissions 2026",
    summary:
      "Check DU SOL Admission 2026 details: last date, eligibility, fees and how to apply online for UG and PG programmes at Delhi University SOL.",
    content: ADMISSION_HTML,
    featuredImage: "",
    externalLink: "",
    downloadUrl: "",
    quickSteps: [
      "Go to the official website of DU SOL and click on DU SOL Registration for the new registration.",
      "Provide all necessary information on the application form.",
      "Choose your programme and attach the required documents.",
      "Review the form thoroughly and submit it online.",
      "Check your email for confirmation and next steps.",
    ],
    status: "published",
    seoTitle: "DU SOL Admission 2026: Last Date, Eligibility & Fees",
    seoDescription:
      "Check DU SOL Admission 2026 details: last date, eligibility, fees and how to apply online for UG and PG programmes at Delhi University SOL.",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-10-22T00:00:00.000Z",
  },
  {
    id: "courses-fees",
    title: "DUSOL Courses Fees List 2026: UG and PG Fees, Registration Charges",
    slug: "dusol-courses-fees",
    category: "Course Fees",
    summary:
      "Check the DUSOL Courses Fees List 2026: UG and PG course fees, registration charges and payment tips for Delhi University School of Open Learning.",
    content: COURSES_FEES_HTML,
    featuredImage: "",
    externalLink: "",
    downloadUrl: "",
    quickSteps: [
      "Compare the DUSOL Courses Fees List of two or three programmes before choosing.",
      "Check the official portal for active session registration charges.",
      "Log in to the student portal and review category-wise fee details before payment.",
      "Pay the fee directly through the official university payment gateway.",
      "Download and save the official fee receipt and payment acknowledgment.",
    ],
    status: "published",
    seoTitle: "DUSOL Courses Fees List 2026: UG & PG Fees",
    seoDescription:
      "Check the DUSOL Courses Fees List 2026: UG and PG course fees, registration charges and payment tips for Delhi University School of Open Learning.",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-10-22T00:00:00.000Z",
  },
  {
    id: "hall-ticket",
    title: "DU SOL Hall Ticket: How to Download, Details and Important Instructions",
    slug: "dusol-hall-ticket",
    category: "Hall Ticket",
    summary:
      "Learn how to download the DU SOL Hall Ticket, check details, fix errors and prepare for exam day with this simple Delhi University SOL Hall Ticket guide.",
    content: HALL_TICKET_HTML,
    featuredImage: "",
    externalLink: "",
    downloadUrl: "",
    quickSteps: [
      "Visit the official SOL website and navigate to the Examination / Hall Ticket portal.",
      "Enter your DU SOL Roll Number, Date of Birth, and registered Student Name.",
      "Select your degree course and semester or annual examination cycle.",
      "Carefully check your subject list, examination dates, and allocated exam centre.",
      "Download the PDF admit card and take at least 2 clear printouts for exam day.",
    ],
    status: "published",
    seoTitle: "DU SOL Hall Ticket: Download Steps and Details",
    seoDescription:
      "Learn how to download the DU SOL Hall Ticket, check details, fix errors and prepare for exam day with this simple Delhi University SOL Hall Ticket guide.",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-10-22T00:00:00.000Z",
  },
  {
    id: "study-material",
    title: "DU SOL Study Material: Where to Find It and How to Use It Well",
    slug: "du-sol-distance-study-material",
    category: "Study Material",
    summary:
      "Find and download DU SOL Study Material, explore DU SOL Resources and learn simple ways to prepare for your School of Open Learning exams.",
    content: STUDY_MATERIAL_HTML,
    featuredImage: "",
    externalLink: "",
    downloadUrl: "",
    quickSteps: [
      "Visit the official SOL website and click on the Study Material / e-Content section.",
      "Select your degree level (Undergraduate or Postgraduate) and pick your course.",
      "Choose your semester / academic year and corresponding paper code.",
      "Download unit-wise or full book PDFs to your computer or mobile device.",
      "Review sample exercises and past exam papers for complete syllabus readiness.",
    ],
    status: "published",
    seoTitle: "DU SOL Study Material: Download and Study Guide",
    seoDescription:
      "Find and download DU SOL Study Material, explore DU SOL Resources and learn simple ways to prepare for your School of Open Learning exams.",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-10-22T00:00:00.000Z",
  },
  {
    id: "result",
    title: "DU SOL Result: How to Check, Download and Understand Your Marks",
    slug: "dusol-result",
    category: "Examination Result",
    summary:
      "Check your DU SOL Result online, understand DU SOL Result Status and learn what to do next with this simple School of Open Learning result guide.",
    content: RESULT_HTML,
    featuredImage: "",
    externalLink: "",
    downloadUrl: "",
    quickSteps: [
      "Open the official DU SOL result portal (durslt.du.ac.in).",
      "Select 'School of Open Learning' as your college name.",
      "Enter your Examination Roll Number and Date of Birth exactly as on your admit card.",
      "Solve the security captcha and click 'Print Score Card'.",
      "Save your digital scorecard PDF and check your SGPA / CGPA grades.",
    ],
    status: "published",
    seoTitle: "DU SOL Result: Check Online, Status and Marksheet",
    seoDescription:
      "Check your DU SOL Result online, understand DU SOL Result Status and learn what to do next with this simple School of Open Learning result guide.",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-10-22T00:00:00.000Z",
  },
  {
    id: "library-portal",
    title: "DU SOL Library: Access, Services and How Students Can Use It",
    slug: "dusol-library",
    category: "Library Services",
    summary:
      "Explore DU SOL Library services, learn how to use the DU SOL Library Portal and make the most of books and digital resources as an SOL student.",
    content: LIBRARY_HTML,
    featuredImage: "",
    externalLink: "",
    downloadUrl: "",
    quickSteps: [
      "Visit the official SOL website and navigate to the Library / E-Resources portal.",
      "Carry your active DU SOL Student ID Card and fee receipt for reading room access.",
      "Search the online Web OPAC catalogue by subject, author, title, or paper code.",
      "Access digital e-books, research journals, and previous question papers online.",
      "Follow library code of conduct and return borrowed volumes on time.",
    ],
    status: "published",
    seoTitle: "DU SOL Library: Services, Portal and Access Guide",
    seoDescription:
      "Explore DU SOL Library services, learn how to use the DU SOL Library Portal and make the most of books and digital resources as an SOL student.",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-10-22T00:00:00.000Z",
  },
  {
    id: "assignment-status",
    title: "DU SOL Assignment & Internal Assessment Status",
    slug: "du-sol-assignment-status",
    category: "Assignments & Practical",
    summary:
      "Track DU SOL assignment status, internal assessment MCQ portal guidelines, submission deadlines, and score verification steps.",
    content: ASSIGNMENT_STATUS_HTML,
    featuredImage: "",
    externalLink: "",
    downloadUrl: "",
    quickSteps: [
      "Log in to the DU SOL LMS / Pragyan portal with your student credentials.",
      "Go to the 'Continuous Assessment / Assignment Submission' tab.",
      "Check your uploaded assignment scores, submission receipts, and feedback.",
    ],
    status: "published",
    seoTitle: "DU SOL Assignment Status & Internal Assessment Guide",
    seoDescription:
      "Check DU SOL assignment status, internal assessment guidelines, Pragyan LMS login steps, and continuous evaluation marks online.",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-10-22T00:00:00.000Z",
  },
  {
    id: "alternative-universities",
    title: "DUSOL Alternative Distance & Online Universities",
    slug: "alternative-universities",
    category: "General Guidance",
    summary:
      "Explore top UGC-DEB recognized distance and online universities like IGNOU, Jamia Millia Islamia, Amity, and Manipal as alternatives to DU SOL.",
    content: ALTERNATIVE_UNIVERSITIES_HTML,
    featuredImage: "",
    externalLink: "",
    downloadUrl: "",
    quickSteps: [
      "Compare UGC-DEB recognized alternative central and state universities.",
      "Review fee structures, online examination mode, and placement support.",
      "Speak with an academic counselor for personalized admission comparison.",
    ],
    status: "published",
    seoTitle: "DU SOL Alternative Distance & Online Universities 2026",
    seoDescription:
      "Compare UGC-DEB approved alternatives to DU SOL including IGNOU, JMI CDOE, Chandigarh University Online, Amity Online, and Manipal Online.",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-10-22T00:00:00.000Z",
  },
];

export function getDefaultStudentZoneItems(): StudentZoneItem[] {
  return DEFAULT_STUDENT_ZONE_ITEMS;
}

export function getDefaultStudentZoneItemBySlug(slug: string): StudentZoneItem | null {
  if (!slug) return null;
  const candidates = getStudentZoneCandidateSlugs(slug);
  return (
    DEFAULT_STUDENT_ZONE_ITEMS.find(
      (item) =>
        candidates.includes(item.slug.toLowerCase()) ||
        candidates.includes(item.id.toLowerCase())
    ) || null
  );
}
