'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import toast from 'react-hot-toast'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

interface Revenue {
  affiliate: number
  clients: number
  total: number
}

interface AffiliateLink {
  _id: string
  url: string
  platform: string
  clicks: number
  conversions: number
  revenue: number
}

interface Client {
  _id: string
  name: string
  email: string
  subscriptionPlan: string
  monthlyFee: number
}

export default function RevenuePage() {
  const router = useRouter()
  const [revenue, setRevenue] = useState<Revenue>({ affiliate: 0, clients: 0, total: 0 })
  const [affiliates, setAffiliates] = useState<AffiliateLink[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [showAffiliateModal, setShowAffiliateModal] = useState(false)
  const [showClientModal, setShowClientModal] = useState(false)
  const [affiliateForm, setAffiliateForm] = useState({
    accountId: '',
    url: '',
    platform: 'amazon',
    affiliateId: ''
  })
  const [clientForm, setClientForm] = useState({
    name: '',
    email: '',
    subscriptionPlan: 'basic',
    monthlyFee: 0
  })
  const [accounts, setAccounts] = useState<any[]>([])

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
      const [revenueRes, affiliatesRes, clientsRes, accountsRes] = await Promise.all([
        axios.get(`${API_URL}/api/monetization/revenue`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_URL}/api/monetization/affiliates`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_URL}/api/monetization/clients`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_URL}/api/accounts`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ])

      if (revenueRes.data.success) {
        setRevenue(revenueRes.data.revenue)
      }
      if (affiliatesRes.data.success) {
        setAffiliates(affiliatesRes.data.links)
      }
      if (clientsRes.data.success) {
        setClients(clientsRes.data.clients)
      }
      if (accountsRes.data.success) {
        setAccounts(accountsRes.data.accounts)
      }
    } catch (error) {
      toast.error('Failed to fetch data')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateAffiliate = async (e: React.FormEvent) => {
    e.preventDefault()
    const token = localStorage.getItem('token')

    try {
      await axios.post(`${API_URL}/api/monetization/affiliates`, affiliateForm, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('Affiliate link created')
      setShowAffiliateModal(false)
      setAffiliateForm({ accountId: '', url: '', platform: 'amazon', affiliateId: '' })
      fetchData()
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create affiliate link')
    }
  }

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault()
    const token = localStorage.getItem('token')

    try {
      await axios.post(`${API_URL}/api/monetization/clients`, clientForm, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('Client created')
      setShowClientModal(false)
      setClientForm({ name: '', email: '', subscriptionPlan: 'basic', monthlyFee: 0 })
      fetchData()
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create client')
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Revenue & Monetization</h1>
          <p className="text-gray-600">Track your earnings and manage monetization</p>
        </div>
        <div className="flex space-x-3 mt-4 sm:mt-0">
          <button
            onClick={() => setShowAffiliateModal(true)}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
          >
            + Add Affiliate
          </button>
          <button
            onClick={() => setShowClientModal(true)}
            className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
          >
            + Add Client
          </button>
        </div>
      </div>

      {/* Revenue Cards */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium opacity-90">Affiliate Revenue</span>
            <span className="text-2xl">💰</span>
          </div>
          <p className="text-3xl font-bold">${revenue.affiliate.toFixed(2)}</p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium opacity-90">Client Revenue</span>
            <span className="text-2xl">👥</span>
          </div>
          <p className="text-3xl font-bold">${revenue.clients.toFixed(2)}</p>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium opacity-90">Total Revenue</span>
            <span className="text-2xl">📊</span>
          </div>
          <p className="text-3xl font-bold">${revenue.total.toFixed(2)}</p>
        </div>
      </div>

      {/* Affiliate Links */}
      <div className="bg-white rounded-xl shadow-soft p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Affiliate Links</h2>
        {affiliates.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">No affiliate links yet</p>
            <button
              onClick={() => setShowAffiliateModal(true)}
              className="px-4 py-2 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-colors"
            >
              Add Affiliate Link
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left p-3 text-sm font-medium text-gray-700">URL</th>
                  <th className="text-left p-3 text-sm font-medium text-gray-700">Platform</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-700">Clicks</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-700">Conversions</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-700">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {affiliates.map(link => (
                  <tr key={link._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="p-3 text-sm text-gray-900 truncate max-w-xs">{link.url}</td>
                    <td className="p-3 text-sm text-gray-700">{link.platform}</td>
                    <td className="p-3 text-sm text-gray-900 text-right">{link.clicks}</td>
                    <td className="p-3 text-sm text-gray-900 text-right">{link.conversions}</td>
                    <td className="p-3 text-sm font-semibold text-green-600 text-right">${link.revenue.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Clients */}
      <div className="bg-white rounded-xl shadow-soft p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Clients</h2>
        {clients.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">No clients yet</p>
            <button
              onClick={() => setShowClientModal(true)}
              className="px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors"
            >
              Add Client
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {clients.map(client => (
              <div key={client._id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 text-lg">{client.name}</h3>
                    <p className="text-sm text-gray-500 mt-1">{client.email}</p>
                    <span className="inline-block mt-2 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-medium">
                      {client.subscriptionPlan}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-600">${client.monthlyFee.toFixed(2)}</p>
                    <p className="text-xs text-gray-500">per month</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      {showAffiliateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-xl">
            <h2 className="text-2xl font-bold mb-6">Add Affiliate Link</h2>
            <form onSubmit={handleCreateAffiliate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Account</label>
                <select
                  required
                  value={affiliateForm.accountId}
                  onChange={(e) => setAffiliateForm({ ...affiliateForm, accountId: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                >
                  <option value="">Select account</option>
                  {accounts.map(acc => (
                    <option key={acc._id} value={acc._id}>@{acc.username}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">URL</label>
                <input
                  required
                  type="url"
                  value={affiliateForm.url}
                  onChange={(e) => setAffiliateForm({ ...affiliateForm, url: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Platform</label>
                <select
                  value={affiliateForm.platform}
                  onChange={(e) => setAffiliateForm({ ...affiliateForm, platform: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                >
                  <option value="amazon">Amazon</option>
                  <option value="shopify">Shopify</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              <div className="flex space-x-4">
                <button type="submit" className="flex-1 px-6 py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700">
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => setShowAffiliateModal(false)}
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showClientModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-xl">
            <h2 className="text-2xl font-bold mb-6">Add Client</h2>
            <form onSubmit={handleCreateClient} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Name</label>
                <input
                  required
                  value={clientForm.name}
                  onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <input
                  required
                  type="email"
                  value={clientForm.email}
                  onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Plan</label>
                <select
                  value={clientForm.subscriptionPlan}
                  onChange={(e) => setClientForm({ ...clientForm, subscriptionPlan: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                >
                  <option value="basic">Basic</option>
                  <option value="premium">Premium</option>
                  <option value="enterprise">Enterprise</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Monthly Fee ($)</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  value={clientForm.monthlyFee}
                  onChange={(e) => setClientForm({ ...clientForm, monthlyFee: parseFloat(e.target.value) })}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
              </div>
              <div className="flex space-x-4">
                <button type="submit" className="flex-1 px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700">
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => setShowClientModal(false)}
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
