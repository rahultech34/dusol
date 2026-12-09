export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "admin" | "superadmin" | "counselor" | "editor";
  password?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BlogSection {
  id: string | number;
  content: string;
  spacing: number;
  innerSpacing: number;
}

export interface BlogContentImage {
  id?: string;
  url: string;
  alt?: string;
}

export interface BlogYouTubeVideo {
  id?: string;
  url: string;
  title?: string;
}

export interface BlogUploadedVideo {
  id?: string;
  url: string;
  alt: string;
  name?: string;
  mimeType?: string;
}

export interface BlogFAQ {
  question: string;
  answer: string;
}

export interface BlogUrlRedirect {
  from: string;
  to: string;
}

export interface Blog {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  sections?: BlogSection[];
  featuredImage: string;
  coverImage?: string;
  coverImageAlt?: string;
  headerBgImage?: string;
  headerBgAlt?: string;
  headerFgImage?: string;
  headerFgAlt?: string;
  contentImages?: BlogContentImage[];
  youtubeVideos?: BlogYouTubeVideo[];
  uploadedVideos?: BlogUploadedVideo[];
  faqs?: BlogFAQ[];
  customFormHtml?: string;
  googleFormUrl?: string;
  author: string;
  category: string;
  readTime?: string;
  tags: string[];
  status: "draft" | "published" | "scheduled";
  displayOrder?: number;
  scheduledDate?: string;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  canonicalUrl?: string;
  redirectType?: "none" | "301" | "302";
  redirectUrl?: string;
  urlRedirects?: BlogUrlRedirect[];
  ogImage?: string;
  schemaMarkup?: string;
}

export type NewsArticle = Blog;

export interface ProgramCurriculumSemester {
  semesterOrYear: string;
  subjects: string[];
}

export interface ProgramFeeItem {
  title: string;
  amount: string;
  note?: string;
}

export interface ProgramFAQ {
  question: string;
  answer: string;
}

export interface Program {
  id: string;
  name: string;
  slug: string;
  type: "ug" | "pg" | "mba";
  degree: string;
  duration: string;
  overview: string;
  description: string;
  content?: string;
  faqs?: ProgramFAQ[];
  eligibility: string;
  admissionProcess: string;
  curriculum: ProgramCurriculumSemester[];
  fees: ProgramFeeItem[];
  careerOpportunities: string[];
  featuredImage: string;
  status: "draft" | "published";
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudentZoneItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  content: string;
  featuredImage?: string;
  externalLink?: string;
  downloadUrl?: string;
  quickSteps?: string[];
  status: "draft" | "published";
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  count?: number;
}

export interface MediaItem {
  id: string;
  name: string;
  fileName?: string;
  url: string;
  size: number;
  type: string;
  mimeType?: string;
  createdAt: string;
  uploadedAt?: string;
  storage?: string;
}

export interface SiteSettings {
  portalName: string;
  helplineNumber: string;
  supportEmail: string;
  campusAddress: string;
  academicSession: string;
  admissionsOpen: boolean;
  socialLinks?: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    youtube?: string;
    linkedin?: string;
  };
  updatedAt: string;
}

export interface Lead {
  id: string;
  name: string;
  mobile: string;
  email: string;
  city?: string;
  state?: string;
  course?: string;
  programme?: string;
  prog_id?: string;
  university_name?: string;
  university_code?: string;
  source_name?: string;
  source_id?: string;
  form_source?: string;
  supplier_id?: string;
  page_url?: string;
  data_from?: string;
  selected_challenges?: string;
  crm_status?: "synced" | "pending" | "failed";
  crm_lead_id?: string;
  crm_response?: string;
  status?: "new" | "contacted" | "in-progress" | "enrolled" | "closed";
  notes?: string;
  created_at?: unknown;
  created_at_iso?: string;
}

export interface DashboardStats {
  totalBlogs: number;
  publishedBlogs: number;
  draftBlogs: number;
  totalNews: number;
  publishedNews: number;
  draftNews: number;
  totalUGPrograms: number;
  publishedUGPrograms: number;
  totalPGPrograms: number;
  publishedPGPrograms: number;
  totalMBASpecializations: number;
  publishedMBASpecializations: number;
  totalStudentZoneItems: number;
  publishedStudentZoneItems: number;
  totalMedia: number;
  totalLeads?: number;
  todayLeads?: number;
  contactedLeads?: number;
  enrolledLeads?: number;
  recentLeads?: Lead[];
  recentActivity: {
    id: string;
    title: string;
    type: "blog" | "news" | "ug" | "pg" | "mba" | "student-zone";
    status: string;
    updatedAt: string;
    href: string;
  }[];
}
