// Stable ids so schema.org nodes on any page can point to the same business and site.
export function businessId(site: URL | undefined): string {
  return `${site?.origin ?? ''}/#business`;
}

export function websiteId(site: URL | undefined): string {
  return `${site?.origin ?? ''}/#website`;
}
