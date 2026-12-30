import { app } from '@wix/custom-extensions';
import inquiryForm from './extensions/site/widgets/inquiry-form/inquiry-form.extension';
import inquiriesPage from './extensions/dashboard/pages/inquiries/inquiries.extension';
import dataCollections from './extensions/backend/data-collections/data-collections.extension';

export default app()
  .use(inquiryForm)
  .use(inquiriesPage)
  .use(dataCollections);
