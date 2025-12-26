'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import toast from 'react-hot-toast'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function AnalyticsPage() {
  const router = useRouter()
  const [accounts, setAccounts] = useState<any[]>([])
  const [selectedAccount, setSelectedAccount] = useState<string>('')
  const [analytics, setAnalytics] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAccounts()
  }, [])

  useEffect(() => {
    if (selectedAccount) {
      fetchAnalytics()
    }
  }, [selectedAccount])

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
      if (response.data.success && response.data.accounts.length > 0) {
        setAccounts(response.data.accounts)
        setSelectedAccount(response.data.accounts[0]._id)
      }
    } catch (error) {
      toast.error('Failed to fetch accounts')
    } finally {
      setLoading(false)
    }
  }

  const fetchAnalytics = async () => {
    const token = localStorage.getItem('token')
    if (!selectedAccount) return

    try {
      const response = await axios.get(`${API_URL}/api/analytics/account/${selectedAccount}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (response.data.success) {
        setAnalytics(response.data)
      }
    } catch (error) {
      toast.error('Failed to fetch analytics')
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
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics & Insights</h1>
        <p className="text-gray-600">Track your Instagram performance metrics</p>
      </div>

      {/* Account Selector */}
      {accounts.length > 0 && (
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Account</label>
          <select
            value={selectedAccount}
            onChange={(e) => setSelectedAccount(e.target.value)}
            className="px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 max-w-md"
          >
            {accounts.map(acc => (
              <option key={acc._id} value={acc._id}>@{acc.username}</option>
            ))}
          </select>
        </div>
      )}

      {/* Analytics Cards */}
      {analytics && analytics.totals ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl p-6 text-white shadow-lg">
            <div className="text-sm font-medium opacity-90 mb-2">Reach</div>
            <div className="text-3xl font-bold">{analytics.totals.reach.toLocaleString()}</div>
          </div>
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl p-6 text-white shadow-lg">
            <div className="text-sm font-medium opacity-90 mb-2">Impressions</div>
            <div className="text-3xl font-bold">{analytics.totals.impressions.toLocaleString()}</div>
          </div>
          <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl p-6 text-white shadow-lg">
            <div className="text-sm font-medium opacity-90 mb-2">Click-Through Rate</div>
            <div className="text-3xl font-bold">{analytics.totals.ctr}%</div>
          </div>
          <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-xl p-6 text-white shadow-lg">
            <div className="text-sm font-medium opacity-90 mb-2">Total Clicks</div>
            <div className="text-3xl font-bold">{analytics.totals.clicks.toLocaleString()}</div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-soft p-12 text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">📊</span>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No analytics data yet</h3>
          <p className="text-gray-600">Connect an account and start posting to see analytics</p>
        </div>
      )}
    </div>
  )
}

