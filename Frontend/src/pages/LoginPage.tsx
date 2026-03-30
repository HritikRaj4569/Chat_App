import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../store/Store'
import { login } from '../store/AuthSlice'
import Loading from '../components/Loadinig'

function LoginPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const dispatch = useDispatch<AppDispatch>()
  const isLoggingIn = useSelector((state: RootState) => state.auth)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    dispatch(login(formData as any))
    console.log('Login form submitted:', formData)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="h-[90vh] bg-white flex items-center justify-center p-4">
      
      <div className="w-[150vw] max-w-md">
        <div className="bg-neutral-50 border-2 border-black p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <h1 className="text-5xl font-bold text-black mb-6 text-center">Sign In</h1>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-bold text-black mb-2">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border-2 border-black focus:outline-none focus:ring-0 bg-white"
                placeholder="your@email.com"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-bold text-black mb-2">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border-2 border-black focus:outline-none focus:ring-0 bg-white"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoggingIn.isLoggingIn}
              className="w-full flex justify-center items-center py-3 px-4 bg-black text-white font-bold border-2 border-black hover:bg-white hover:text-black transition-all duration-200 disabled:opacity-50"
            >
              {isLoggingIn.isLoggingIn ? <Loading  /> : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-black">
              Don't have an account?{' '}
              <Link
                to="/signup"
                className="font-bold underline hover:no-underline transition-all duration-200"
              >
                Sign Up
              </Link>
            </p>
          </div>

          
        </div>
      </div>
    </div>
  )
}

export default LoginPage