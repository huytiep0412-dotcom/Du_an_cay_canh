import { createContext, useState, useContext, useEffect } from 'react'

const AuthContext = createContext()

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null)
  const [loading, setLoading] = useState(true)
  
  // Kiểm tra Session khi khởi tạo ứng dụng (Thay localStorage bằng sessionStorage)
  useEffect(() => {
    // Dọn dẹp localStorage cũ nếu còn tồn tại (để chuyển hẳn sang sessionStorage)
    localStorage.removeItem('currentUser')
    localStorage.removeItem('token')

    const storedUser = sessionStorage.getItem('currentUser')
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser))
      } catch (err) {
        console.error('Lỗi khi parse user từ sessionStorage:', err)
        sessionStorage.removeItem('currentUser')
      }
    }
    setLoading(false)
  }, [])

  const login = (user) => {
    setCurrentUser(user)
    sessionStorage.setItem('currentUser', JSON.stringify(user))
    if (user.token) {
      sessionStorage.setItem('token', user.token)
    }
  }

  const logout = () => {
    setCurrentUser(null)
    sessionStorage.removeItem('currentUser')
    sessionStorage.removeItem('token')
  }

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}
