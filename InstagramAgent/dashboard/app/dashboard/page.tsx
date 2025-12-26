'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import Link from 'next/link'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

interface Account {
  _id: string
  username: string
  niche: string
  isActive: boolean
  isPaused: boolean
}

interface Content {
  _id: string
  caption: string
  type: string
  status: string
  scheduledFor: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [accounts, setAccounts] = useState<Account[]>([])
  const [content, setContent] = useState<Content[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }

    try {
      const [accountsRes, contentRes] = await Promise.all([
        axios.get(`${API_URL}/api/accounts`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_URL}/api/content`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ])

      if (accountsRes.data.success) {
        setAccounts(accountsRes.data.accounts)
      }
      if (contentRes.data.success) {
        setContent(contentRes.data.content)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  const stats = [
    {
      name: 'Total Accounts',
      value: accounts.length,
      icon: '👤',
      color: 'from-blue-500 to-cyan-500',
      href: '/dashboard/accounts'
    },
    {
      name: 'Total Posts',
      value: content.length,
      icon: '📝',
      color: 'from-purple-500 to-pink-500',
      href: '/dashboard/content'
    },
    {
      name: 'Scheduled',
      value: content.filter(c => c.status === 'scheduled').length,
      icon: '📅',
      color: 'from-green-500 to-emerald-500',
      href: '/dashboard/content?status=scheduled'
    },
    {
      name: 'Active Accounts',
      value: accounts.filter(a => a.isActive && !a.isPaused).length,
      icon: '✅',
      color: 'from-orange-500 to-red-500',
      href: '/dashboard/accounts'
    }
  ]

  return (
    <div className="p-6 md:p-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back! 👋</h1>
        <p className="text-gray-600">Here's what's happening with your Instagram accounts today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <Link
            key={stat.name}
            href={stat.href}
            className="bg-white rounded-xl p-6 shadow-soft hover:shadow-medium transition-all duration-200 card-hover group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-lg flex items-center justify-center text-2xl shadow-lg group-hover:scale-110 transition-transform`}>
                {stat.icon}
              </div>
              <svg className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
            <h3 className="text-sm font-medium text-gray-600 mb-1">{stat.name}</h3>
            <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link
              href="/dashboard/content?action=create"
              className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg hover:from-purple-100 hover:to-pink-100 transition-all group"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white">
                  ➕
                </div>
                <span className="font-medium text-gray-900">Create New Post</span>
              </div>
              <svg className="w-5 h-5 text-gray-400 group-hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
            <Link
              href="/dashboard/accounts?action=connect"
              className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg hover:from-blue-100 hover:to-cyan-100 transition-all group"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center text-white">
                  🔗
                </div>
                <span className="font-medium text-gray-900">Connect Instagram Account</span>
              </div>
              <svg className="w-5 h-5 text-gray-400 group-hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {content.length === 0 ? (
              <p className="text-gray-500 text-sm">No recent activity. Create your first post!</p>
            ) : (
              content.slice(0, 3).map((item) => (
                <div key={item._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{item.caption.substring(0, 40)}...</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(item.scheduledFor).toLocaleDateString()} • {item.status}
                    </p>
                  </div>
                  <span className={`ml-3 px-2 py-1 text-xs font-medium rounded-full ${
                    item.status === 'posted' ? 'bg-green-100 text-green-800' :
                    item.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {item.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Accounts & Content Preview */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Your Accounts</h2>
            <Link href="/dashboard/accounts" className="text-sm text-purple-600 hover:text-purple-700 font-medium">
              View All →
            </Link>
          </div>
          {accounts.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">👤</span>
              </div>
              <p className="text-gray-500 mb-4">No accounts connected yet</p>
              <Link
                href="/dashboard/accounts?action=connect"
                className="inline-block px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium rounded-lg hover:shadow-lg transition-all"
              >
                Connect Account
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {accounts.slice(0, 5).map((account) => (
                <div key={account._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${
                      account.isPaused ? 'bg-gray-400' :
                      account.isActive ? 'bg-gradient-to-br from-purple-500 to-pink-500' :
                      'bg-gray-300'
                    }`}>
                      {account.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">@{account.username}</p>
                      <p className="text-sm text-gray-500">{account.niche}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    account.isPaused ? 'bg-yellow-100 text-yellow-800' :
                    account.isActive ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {account.isPaused ? 'Paused' : account.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl p-6 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Posts</h2>
            <Link href="/dashboard/content" className="text-sm text-purple-600 hover:text-purple-700 font-medium">
              View All →
            </Link>
          </div>
          {content.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📝</span>
              </div>
              <p className="text-gray-500 mb-4">No posts yet</p>
              <Link
                href="/dashboard/content?action=create"
                className="inline-block px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium rounded-lg hover:shadow-lg transition-all"
              >
                Create Post
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {content.slice(0, 5).map((item) => (
                <div key={item._id} className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <p className="text-sm text-gray-900 mb-2 line-clamp-2">{item.caption}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      {new Date(item.scheduledFor).toLocaleDateString()}
                    </span>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      item.status === 'posted' ? 'bg-green-100 text-green-800' :
                      item.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                      item.status === 'failed' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
