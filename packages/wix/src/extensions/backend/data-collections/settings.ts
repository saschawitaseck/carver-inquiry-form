import type { DataCollection } from '@wix/custom-extensions';

export const collectionIdSuffix = 'settings';

export default {
  idSuffix: collectionIdSuffix,
  displayName: 'Inquiry settings',
  displayField: 'notifyEmail',
  fields: [
    { type: 'TEXT', displayName: 'Notification email', key: 'notifyEmail' },
    { type: 'BOOLEAN', displayName: 'Forward to Carver', key: 'carverEnabled' },
    { type: 'TEXT', displayName: 'Webhook URL', key: 'webhookUrl' },
    { type: 'TEXT', displayName: 'Webhook secret', key: 'webhookSecret' },
  ],
  dataPermissions: {
    itemInsert: 'PRIVILEGED',
    itemRead: 'PRIVILEGED',
    itemRemove: 'PRIVILEGED',
    itemUpdate: 'PRIVILEGED',
  },
  indexes: [],
  initialData: [],
} satisfies DataCollection;
