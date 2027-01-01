export interface NavLinkItem {
  label: string;
  href: string;
}

export interface DirectoryEntry {
  path: string;
  purpose: string;
}

export interface ReadinessItem {
  title: string;
  description: string;
}

export interface SiteConfig {
  name: string;
  description: string;
  navLinks: NavLinkItem[];
  stackLabel: string[];
  directories: DirectoryEntry[];
  readinessItems: ReadinessItem[];
}
