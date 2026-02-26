import { ROLES, roleToDashboardPath } from '~/utils/roles'

export const useAuth = () => {
  const token = useCookie('bmi_token')
  const role = useCookie('bmi_role')
  const uid = useCookie('bmi_uid')
  const user = useState('auth.user', () => ({
    role: role.value || null,
    uid: uid.value || null
  }))

  const api = useApi()

  const isAuthenticated = computed(() => Boolean(token.value))

  const setSession = (data) => {
    token.value = data.token
    role.value = data.role
    uid.value = data.uid
    user.value = { role: data.role, uid: data.uid }
  }

  const clearSession = () => {
    token.value = null
    role.value = null
    uid.value = null
    user.value = { role: null, uid: null }
  }

  const login = async ({ email, password }) => {
    const data = await api.post('/auth/login', { email, password })
    setSession(data)
    return data
  }

  const register = async (payload) => {
    return await api.post('/auth/register', payload)
  }

  const logout = async () => {
    clearSession()
  }

  const redirectToDashboard = async () => {
    await navigateTo(roleToDashboardPath(role.value || ROLES.TECHNICIEN))
  }

  return {
    token,
    role,
    uid,
    user,
    isAuthenticated,
    login,
    register,
    logout,
    redirectToDashboard
  }
}
