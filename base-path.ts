const pagesBasePath = process.env.ROLE_DEALER_BASE_PATH ?? '/role-dealer'

export const productionBasePath = `${pagesBasePath.replace(/\/+$/, '')}/`
