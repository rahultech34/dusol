export interface CourseItem {
  id: string;
  name: string;
  href: string;
}

export interface NavCategory {
  title: string;
  href: string;
  hasDropdown: boolean;
  type?: "bachelor" | "master" | "mba" | "student";
}

export const BACHELOR_PROGRAMS: CourseItem[] = [
  { id: "ba", name: "Distance BA from DU SOL", href: "/distance-ba-from-dusol" },
  { id: "bba", name: "Distance BBA from DU SOL", href: "/distance-bba-from-dusol" },
  { id: "bms", name: "Distance BMS from DU SOL", href: "/distance-bms-from-dusol" },
  { id: "bcom", name: "Distance BCom from DU SOL", href: "/distance-bcom-from-dusol" },
  { id: "blis", name: "Distance BLIS from DU SOL", href: "/distance-blis-from-dusol" },
  { id: "btech", name: "Online BTech from DU SOL", href: "/online-btech-from-dusol" },
];

export const MASTER_PROGRAMS: CourseItem[] = [
  { id: "ma", name: "Distance MA from DU SOL", href: "/distance-ma-from-dusol" },
  { id: "mba", name: "Distance MBA from DU SOL", href: "/distance-mba-from-dusol" },
  { id: "mcom", name: "Distance MCOM from DU SOL", href: "/distance-mcom-from-dusol" },
  { id: "mlis", name: "Distance MLIS from DU SOL", href: "/distance-mlis-from-dusol" },
  { id: "mjmc", name: "Online MJMC from DU SOL", href: "/online-mjmc-from-dusol" },
];

export const MBA_SPECIALIZATIONS: CourseItem[] = [
  { id: "mba-it", name: "MBA in Information Technology", href: "/mba/dusol-mba-in-information-technology" },
  { id: "mba-ba", name: "MBA in Business Analytics", href: "/mba/dusol-mba-in-business-analytics" },
  { id: "mba-ham", name: "MBA in Hospital Administration Management", href: "/mba/dusol-mba-in-hospital-administration-management" },
  { id: "mba-itm", name: "MBA in International Trade Management", href: "/mba/dusol-mba-in-international-trade-management" },
  { id: "mba-rm", name: "MBA in Rural Management", href: "/mba/dusol-mba-in-rural-management" },
  { id: "mba-ret", name: "MBA in Retail Management", href: "/mba/dusol-mba-in-retail-management" },
  { id: "mba-bm", name: "MBA in Business Management", href: "/mba/dusol-mba-in-business-management" },
  { id: "mba-pm", name: "MBA in Project Management", href: "/mba/dusol-mba-in-project-management" },
  { id: "mba-mm", name: "MBA in Marketing Management", href: "/mba/dusol-mba-in-marketing-management" },
];

export const STUDENT_ZONE_ITEMS: CourseItem[] = [
  { id: "sz-adm", name: "DU SOL Admission 2026-27", href: "/dusol-admission" },
  { id: "sz-fees", name: "DU SOL Courses & Fees", href: "/dusol-courses-fees" },
  { id: "sz-hall", name: "DU SOL Hall Ticket", href: "/dusol-hall-ticket" },
  { id: "sz-study", name: "DU SOL Study Material", href: "/du-sol-distance-study-material" },
  { id: "sz-result", name: "DU SOL Result", href: "/dusol-result" },
  { id: "sz-library", name: "DU SOL Library Portal", href: "/dusol-library" },
  { id: "sz-assign", name: "DU SOL Assignment Status", href: "/du-sol-assignment-status" },
  { id: "sz-alt-uni", name: "DU SOL Alternative Universities", href: "/alternative-universities" },
];

export const NAV_LINKS: NavCategory[] = [
  { title: "Bachelor Programs", href: "/ug-programs", hasDropdown: true, type: "bachelor" },
  { title: "Master Programs", href: "/pg-programs", hasDropdown: true, type: "master" },
  { title: "MBA Specialization", href: "/mba", hasDropdown: true, type: "mba" },
  { title: "Student Zone", href: "/student-zone", hasDropdown: true, type: "student" },
  { title: "News", href: "/news", hasDropdown: false },
  { title: "Blogs", href: "/blogs", hasDropdown: false },
];
