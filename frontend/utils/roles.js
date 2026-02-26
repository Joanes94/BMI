export const ROLES = {
  ADMIN: 'ADMIN',
  GESTIONNAIRE: 'GESTIONNAIRE',
  TECHNICIEN: 'TECHNICIEN',
  CLIENT: 'CLIENT'
}

export const roleToDashboardPath = (role) => {
  switch (role) {
    case ROLES.ADMIN:
      return '/admin/dashboard'
    case ROLES.GESTIONNAIRE:
      return '/manager/dashboard'
    case ROLES.TECHNICIEN:
      return '/technician/dashboard'
    case ROLES.CLIENT:
      return '/shop'
    default:
      return '/login'
  }
}
