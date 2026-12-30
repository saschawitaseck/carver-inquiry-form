import { extensions } from '@wix/custom-extensions';

export default extensions.dashboardPage({
  id: '3d8b1c64-2e0f-4a77-9c15-8f6a2d4b7e10',
  title: 'Inquiries',
  routePath: 'inquiries',
  component: './extensions/dashboard/pages/inquiries/inquiries.tsx',
  metaData: {
    searchable: true,
    title: 'Inquiries',
    description: 'Review inquiries, mark unavailable dates, and optionally connect Carver.',
  },
});
