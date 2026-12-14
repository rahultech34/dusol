export interface CourseItem {
  id: string;
  name: string;
  href: string;
}

export interface NavCategory {
  title: string;
  href: string;
  hasDropdown: boolean;
  type?: "bachelor" | "master";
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

export const NAV_LINKS: NavCategory[] = [
  { title: "Bachelor Programs", href: "/ug-programs", hasDropdown: true, type: "bachelor" },
  { title: "Master Programs", href: "/pg-programs", hasDropdown: true, type: "master" },
  { title: "News", href: "/news", hasDropdown: false },
  { title: "Blogs", href: "/blogs", hasDropdown: false },
];
