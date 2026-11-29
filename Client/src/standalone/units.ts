const UNITS = {
  api: {
    address: '/api',
    env: 'KICL_API_CLIENT_URL',
    url: 'https://dev.ki-cl.com/api',
  },
  'color-swatches': {
    address: '/color-swatches',
    env: 'KICL_COLOR_SWATCHES_URL',
    url: 'http://localhost:3601',
  },
  design: {
    address: '/design',
    env: 'KICL_DESIGN_URL',
    url: 'https://dev.ki-cl.com/design',
  },
  i18n: {
    address: '/i18n',
    env: 'KICL_I18N_URL',
    url: 'https://dev.ki-cl.com/i18n',
  },
} as const;

const DEV = {
  assets: 'https://dev.ki-cl.com',
  api: 'https://dev.ki-cl.com/api',
  siteKey: '0x4AAAAAAFC1PtVlhJLRH6zl',
} as const;

export { DEV, UNITS };
