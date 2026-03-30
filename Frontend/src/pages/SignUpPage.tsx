import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch ,RootState} from '../store/Store.ts'
import { signup } from '../store/AuthSlice'
import Loading from '../components/Loadinig'

function SignUpPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const dispatch=useDispatch<AppDispatch>()
  const isSigningUp=useSelector((state:RootState)=>state.auth)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    dispatch(signup(formData as any))
    console.log('SignUp form submitted:', formData)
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
          <h1 className="text-5xl font-bold text-black mb-6 text-center">Sign Up</h1>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-bold text-black mb-2">
                Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border-2 border-black focus:outline-none focus:ring-0 bg-white"
                placeholder="Your full name"
                required
              />
            </div>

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

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-bold text-black mb-2">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border-2 border-black focus:outline-none focus:ring-0 bg-white"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSigningUp.isSigningUp}
              className="w-full flex justify-center items-center py-3 px-4 bg-black text-white font-bold border-2 border-black hover:bg-white hover:text-black transition-all duration-200 disabled:opacity-50"
            >
             {isSigningUp.isSigningUp ? <Loading /> : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-black">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-bold underline hover:no-underline transition-all duration-200"
              >
                Log In
              </Link>
            </p>
          </div>

          
        </div>
      </div>
    </div>
  )
}

export default SignUpPage