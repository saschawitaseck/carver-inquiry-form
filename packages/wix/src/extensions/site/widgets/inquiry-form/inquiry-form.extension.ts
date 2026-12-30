import { extensions } from '@wix/custom-extensions';

export default extensions.customElement({
  id: '1f6c2a90-4b77-4d2e-8a31-6c0e9b5d1742',
  name: 'Carver Inquiry Form',
  width: {
    defaultWidth: 480,
    allowStretch: true,
  },
  height: {
    defaultHeight: 720,
  },
  installation: {
    autoAdd: true,
  },
  behaviors: {
    dashboard: {
      dashboardPageComponentId: '3d8b1c64-2e0f-4a77-9c15-8f6a2d4b7e10',
    },
  },
  presets: [
    {
      id: '9a4e7c21-0d58-4f6b-b3a1-7e2c5d8f9014',
      name: 'Carver Inquiry Form',
      thumbnailUrl: '{{BASE_URL}}/inquiry-form-thumbnail.png',
    },
  ],
  tagName: 'carver-inquiry-form',
  element: './extensions/site/widgets/inquiry-form/inquiry-form.tsx',
  settings: './extensions/site/widgets/inquiry-form/inquiry-form.panel.tsx',
});
