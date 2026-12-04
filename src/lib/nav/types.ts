export type NavItem = {
  label: string
  url: string
  // Up to two nesting levels: secondary (header dropdown) + tertiary (side-nav
  // only). The header/footer render one level; the section side-nav renders two.
  children?: NavItem[]
  // 2026.09.18: listed only in the section side-nav (and breadcrumbs), never in
  // the header dropdown, mobile menu or footer — e.g. individual staff bio pages
  // under About. A parent whose children are all sideNavOnly renders as a plain
  // link in the header.
  sideNavOnly?: boolean
}

export type NavJson = {
  primary: NavItem[]
  cta?: { label: string; url: string }
}
