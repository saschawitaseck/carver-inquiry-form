import { extensions } from '@wix/custom-extensions';
import inquiries from './inquiries';
import unavailableDates from './unavailable-dates';
import settings from './settings';

export default extensions.dataCollections({
  id: '7c2f0a14-6d3b-4f1a-9c55-2b8e1d4a90c3',
  name: 'Inquiry form data',
  collections: [inquiries, unavailableDates, settings],
});
