# Organization logo settings

This update builds on the image-upload frontend package.

## What changed

- The workspace sidebar now displays `organization.logo_url`; if no logo exists, it falls back to organization initials.
- The organization provider now owns mutable organization state and exposes `useUpdateOrganization()` so a successful upload/removal updates the sidebar immediately without a page reload.
- The workspace Settings page now includes an Organization Logo section with preview, upload, replace, and remove actions.
- Upload and removal use the authenticated Next.js `/api/organization/logo` proxy. Backend authorization remains authoritative; only owners/admins are shown controls.

## Files changed/added

- `components/layouts/dashboard/organization-provider.tsx`
- `components/layouts/app-shell/AppShell.tsx`
- `components/layouts/dashboard/OrganizationLogoSettings.tsx` (new)
- `app/(app)/[organizationSlug]/settings/page.tsx`

## Integration

Use this package as the updated frontend version of `liinke-frontend-image-upload.zip`, or copy the four changed/added files into that package. Keep the image-upload API route and onboarding API changes from the earlier image-upload package.

The upload proxy expects the backend endpoints `POST /me/logo` and `DELETE /me/logo`, and expects the proxy response to contain the updated organization in its `data` field.

## Verification status

The source changes and zip archive were inspected. A full Next.js build/lint was not run because dependencies are not installed in this environment. After merging, run `npm install`, `npm run lint`, and `npm run build`, then test upload/replace/remove using an owner or admin account and confirm the sidebar updates immediately.
