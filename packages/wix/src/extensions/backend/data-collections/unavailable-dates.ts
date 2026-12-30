import type { DataCollection } from '@wix/custom-extensions';

export const collectionIdSuffix = 'unavailable-dates';

export default {
  idSuffix: collectionIdSuffix,
  displayName: 'Unavailable dates',
  displayField: 'date',
  fields: [
    { type: 'TEXT', displayName: 'Date', key: 'date' },
    { type: 'TEXT', displayName: 'Label', key: 'label' },
  ],
  dataPermissions: {
    itemInsert: 'PRIVILEGED',
    itemRead: 'PRIVILEGED',
    itemRemove: 'PRIVILEGED',
    itemUpdate: 'PRIVILEGED',
  },
  indexes: [],
  initialData: [{ date: '2027-04-20', label: 'Unavailable' }],
} satisfies DataCollection;
