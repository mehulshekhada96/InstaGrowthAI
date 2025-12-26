'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import toast from 'react-hot-toast'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

interface Account {
  _id: string
  username: string
  niche: string
  isActive: boolean
  isPaused: boolean
  pauseReason?: string
  igAccountId?: string
  actionsToday: number
  actionsThisHour: number
}

export default function AccountsPage() {
  const router = useRouter()
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [showConnectModal, setShowConnectModal] = useState(false)
  const [oauthUrl, setOauthUrl] = useState('')

  useEffect(() => {
    fetchAccounts()
    
    // Check for OAuth callback results from URL params
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const connected = params.get('connected')
      const username = params.get('username')
      const error = params.get('error')
      
      if (connected === 'true' && username) {
        toast.success(`Instagram account @${username} connected successfully!`)
        // Clean up URL
        router.replace('/dashboard/accounts')
        fetchAccounts() // Refresh accounts list
      } else if (error) {
        toast.error(`Connection failed: ${decodeURIComponent(error)}`)
        // Clean up URL
        router.replace('/dashboard/accounts')
      }
    }
  }, [router])

  const fetchAccounts = async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }

    try {
      const response = await axios.get(`${API_URL}/api/accounts`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (response.data.success) {
        setAccounts(response.data.accounts)
      }
    } catch (error) {
      toast.error('Failed to fetch accounts')
    } finally {
      setLoading(false)
    }
  }

  const handleConnect = async () => {
    const token = localStorage.getItem('token')
    try {
      const response = await axios.get(`${API_URL}/api/instagram-auth/oauth-url`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (response.data.success) {
        setOauthUrl(response.data.authUrl)
        window.location.href = response.data.authUrl
      }
    } catch (error) {
      toast.error('Failed to get OAuth URL')
    }
  }

  const handleResume = async (accountId: string) => {
    const token = localStorage.getItem('token')
    try {
      await axios.post(`${API_URL}/api/compliance/resume/${accountId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('Account resumed')
      fetchAccounts()
    } catch (error) {
      toast.error('Failed to resume account')
    }
  }

  const handlePause = async (accountId: string) => {
    const token = localStorage.getItem('token')
    try {
      await axios.post(`${API_URL}/api/compliance/pause/${accountId}`, {
        reason: 'Manually paused'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('Account paused')
      fetchAccounts()
    } catch (error) {
      toast.error('Failed to pause account')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="p-6 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Instagram Accounts</h1>
          <p className="text-gray-600">Manage your connected Instagram accounts</p>
        </div>
        <button
          onClick={handleConnect}
          className="mt-4 sm:mt-0 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
        >
          + Connect Account
        </button>
      </div>

      {/* Empty State */}
      {accounts.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-soft p-12 text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">📱</span>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Instagram accounts connected</h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Connect your Instagram Business Account to start automating your content and growing your audience.
          </p>
          <button
            onClick={handleConnect}
            className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
          >
            Connect Your First Account
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {accounts.map(account => (
            <div key={account._id} className="bg-white rounded-xl shadow-soft hover:shadow-medium transition-all duration-200 card-hover overflow-hidden">
              {/* Account Header */}
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg ${
                      account.isPaused ? 'bg-gray-400' :
                      account.isActive ? 'bg-gradient-to-br from-purple-500 to-pink-500' :
                      'bg-gray-300'
                    }`}>
                      {account.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">@{account.username}</h3>
                      <p className="text-sm text-gray-500">{account.niche}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    account.isPaused 
                      ? 'bg-yellow-100 text-yellow-800' 
                      : account.isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                  }`}>
                    {account.isPaused ? 'Paused' : account.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                {account.isPaused && account.pauseReason && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                    <p className="text-sm text-yellow-800">⚠️ {account.pauseReason}</p>
                  </div>
                )}
              </div>

              {/* Stats */}
              <div className="p-6">
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 mb-1">Actions Today</p>
                    <p className="text-xl font-bold text-gray-900">{account.actionsToday}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 mb-1">This Hour</p>
                    <p className="text-xl font-bold text-gray-900">{account.actionsThisHour}</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex space-x-2">
                  {account.isPaused ? (
                    <button
                      onClick={() => handleResume(account._id)}
                      className="flex-1 px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Resume
                    </button>
                  ) : (
                    <button
                      onClick={() => handlePause(account._id)}
                      className="flex-1 px-4 py-2 bg-yellow-600 text-white font-medium rounded-lg hover:bg-yellow-700 transition-colors"
                    >
                      Pause
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
