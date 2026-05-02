import { createContext, useContext, useReducer, useEffect } from 'react'
import authService from '../services/authService'

// 1. Creamos el contexto — es el "canal" por donde fluye la info de auth
const AuthContext = createContext(null)

// 2. El reducer maneja los cambios de estado de autenticación
// useReducer es como useState pero para estados más complejos
// recibe el estado actual y una acción, devuelve el nuevo estado
const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
      }
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      }
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }
    default:
      return state
  }
}

// Estado inicial
const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,  // true al inicio para verificar si hay sesión guardada
}

// 3. El Provider envuelve toda la app y provee el estado de auth
export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState)

  // Al montar la app, verificamos si hay una sesión guardada en localStorage
  useEffect(() => {
    const token = localStorage.getItem('token')
    const user = localStorage.getItem('user')

    if (token && user) {
      dispatch({
        type: 'LOGIN',
        payload: {
          token,
          user: JSON.parse(user),
        },
      })
    } else {
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }, [])

  const login = async (username, password) => {
    dispatch({ type: 'SET_LOADING', payload: true })
    try {
      const data = await authService.login(username, password)

      // Guardamos en localStorage para persistir la sesión
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify({
        username: data.username,
        email: data.email,
        role: data.role,
        expiresAt: data.expiresAt,
      }))

      dispatch({
        type: 'LOGIN',
        payload: {
          token: data.token,
          user: {
            username: data.username,
            email: data.email,
            role: data.role,
            expiresAt: data.expiresAt,
          },
        },
      })

      return { success: true }
    } catch (error) {
      dispatch({ type: 'SET_LOADING', payload: false })
      const message = error.response?.data?.message || 'Login failed'
      return { success: false, message }
    }
  }

  const register = async (username, email, password) => {
  dispatch({ type: 'SET_LOADING', payload: true })
  try {
    const data = await authService.register(username, email, password)

    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify({
      username: data.username,
      email: data.email,
      role: data.role,
      expiresAt: data.expiresAt,
    }))

    dispatch({
      type: 'LOGIN',
      payload: {
        token: data.token,
        user: {
          username: data.username,
          email: data.email,
          role: data.role,
          expiresAt: data.expiresAt,
        },
      },
    })
    return { success: true }
  } catch (error) {
    dispatch({ type: 'SET_LOADING', payload: false })
    throw error
  }
}

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    dispatch({ type: 'LOGOUT' })
  }

  // Helpers
  const isAdmin = state.user?.role === 'Admin'

  const value = {
    ...state,
    login,
    logout,
    register,
    isAdmin,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// 4. Hook personalizado para consumir el contexto fácilmente
// En lugar de escribir useContext(AuthContext) en cada componente,
// escribimos useAuth() — más limpio y con validación incluida
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}