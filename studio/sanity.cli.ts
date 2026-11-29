import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'not-configured',
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  },
  deployment: {
    // Filled in automatically the first time you run `npx sanity deploy`
    // (or set SANITY_STUDIO_APP_ID). Leave undefined for a new project.
    appId: process.env.SANITY_STUDIO_APP_ID || undefined,
    autoUpdates: true,
  },
})
