// @ts-check
import { defineWixConfig } from '@wix/cli/config';
import customExtensions from '@wix/custom-extensions/flow';
import zeroConfig from '@wix/cli-zero-config-flow';

// Replace this placeholder after `npm create @wix/new app` registers the app.
// See SUBMISSION.md. The CLI writes the real app ID into this file.
const appId = '00000000-0000-4000-8000-000000000001';

export default defineWixConfig({
  flows: [
    customExtensions({
      appId,
      projectId: 'carver-inquiry-form-wix',
      namespace: '@carver/inquiry-form',
      codeIdentifier: 'carverInquiryForm',
    }),
    zeroConfig({ appId }),
  ],
});
