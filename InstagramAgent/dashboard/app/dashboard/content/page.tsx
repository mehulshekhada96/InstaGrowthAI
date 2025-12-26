'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import toast from 'react-hot-toast'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

interface Content {
  _id: string
  caption: string
  type: string
  status: string
  scheduledFor: string
  postedAt?: string
  imageUrl?: string
  accountId?: string
  accountUsername?: string
  hashtags: string[]
  aiGenerated: boolean
}

export default function ContentPage() {
  const router = useRouter()
  const [content, setContent] = useState<Content[]>([])
  const [instagramPosts, setInstagramPosts] = useState<any[]>([]) // Posts from Instagram
  const [accounts, setAccounts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingInstagramPosts, setLoadingInstagramPosts] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedAccountFilter, setSelectedAccountFilter] = useState<string>('') // Filter by account
  const [viewMode, setViewMode] = useState<'scheduled' | 'instagram'>('scheduled') // View mode toggle
  const [formData, setFormData] = useState({
    accountId: '',
    type: 'post',
    caption: '',
    imageUrl: '',
    videoUrl: '',
    hashtags: '',
    scheduledFor: '',
    useAI: false,
    postImmediately: false
  })
  const [posting, setPosting] = useState<string | null>(null)
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null) // Track which video is playing

  useEffect(() => {
    fetchData()
  }, [selectedAccountFilter]) // Refetch when account filter changes

  const fetchInstagramPosts = async (accountId: string) => {
    const token = localStorage.getItem('token')
    if (!token || !accountId) return

    setLoadingInstagramPosts(true)
    try {
      const response = await axios.get(`${API_URL}/api/accounts/${accountId}/posts?limit=50`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      if (response.data.success) {
        setInstagramPosts(response.data.posts)
      }
    } catch (error: any) {
      console.error('Error fetching Instagram posts:', error)
      toast.error(error.response?.data?.error || 'Failed to fetch Instagram posts')
      setInstagramPosts([])
    } finally {
      setLoadingInstagramPosts(false)
    }
  }

  useEffect(() => {
    if (viewMode === 'instagram' && selectedAccountFilter) {
      fetchInstagramPosts(selectedAccountFilter)
    } else if (viewMode === 'instagram' && !selectedAccountFilter && accounts.length > 0) {
      // If no account selected but in Instagram view, fetch for first account
      fetchInstagramPosts(accounts[0]._id)
    }
  }, [viewMode, selectedAccountFilter])

  const fetchData = async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }

    try {
      // Build posts URL with account filter if selected
      const postsUrl = selectedAccountFilter 
        ? `${API_URL}/api/posts?accountId=${selectedAccountFilter}`
        : `${API_URL}/api/posts`
      
      const [postsRes, accountsRes] = await Promise.all([
        axios.get(postsUrl, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_URL}/api/accounts`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ])

      if (postsRes.data.success) {
        // Transform posts data to match Content interface
        const posts = postsRes.data.posts.map((post: any) => ({
          _id: post.id,
          caption: post.caption,
          type: post.type,
          status: post.status,
          scheduledFor: post.scheduledFor,
          postedAt: post.postedAt,
          imageUrl: post.imageUrl,
          accountId: post.accountId,
          accountUsername: post.accountUsername,
          hashtags: post.hashtags || [],
          aiGenerated: false
        }))
        setContent(posts)
      }
      if (accountsRes.data.success) {
        setAccounts(accountsRes.data.accounts)
      }
    } catch (error) {
      // Fallback to content endpoint if posts endpoint fails
      try {
        const contentRes = await axios.get(`${API_URL}/api/content`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        if (contentRes.data.success) {
          setContent(contentRes.data.content)
        }
      } catch (fallbackError) {
        toast.error('Failed to fetch data')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    const token = localStorage.getItem('token')

    try {
      const hashtagsArray = formData.hashtags.split(',').map(h => h.trim()).filter(h => h)
      
      // If posting immediately, use /api/posts endpoint
      if (formData.postImmediately) {
        const postData: any = {
          accountId: formData.accountId,
          type: formData.type,
          caption: formData.caption,
          hashtags: hashtagsArray,
          postImmediately: true
        }
        
        if (formData.type === 'post') {
          postData.imageUrl = formData.imageUrl
        } else if (formData.type === 'reel') {
          postData.videoUrl = formData.videoUrl
        }
        
        const response = await axios.post(`${API_URL}/api/posts`, postData, {
          headers: { Authorization: `Bearer ${token}` }
        })
        
        toast.success('Post queued! It will be published shortly...')
        setPosting(response.data.content.id)
        
        // Poll for status updates
        pollPostStatus(response.data.content.id)
      } else {
        // Regular content creation
        await axios.post(`${API_URL}/api/content`, {
          ...formData,
          hashtags: hashtagsArray,
          scheduledFor: formData.scheduledFor || new Date().toISOString()
        }, {
          headers: { Authorization: `Bearer ${token}` }
        })
        toast.success('Content created successfully')
      }
      
      setShowCreateModal(false)
      setFormData({
        accountId: '',
        type: 'post',
        caption: '',
        imageUrl: '',
        videoUrl: '',
        hashtags: '',
        scheduledFor: '',
        useAI: false,
        postImmediately: false
      })
      fetchData()
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create content')
    }
  }

  const pollPostStatus = async (contentId: string) => {
    const token = localStorage.getItem('token')
    let attempts = 0
    const maxAttempts = 360 // 6 minutes (for reels that take longer to process)
    
    const interval = setInterval(async () => {
      attempts++
      try {
        const response = await axios.get(`${API_URL}/api/posts/${contentId}/status`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        
        if (response.data.success) {
          const status = response.data.status
          
          // Update the content state immediately to reflect status changes
          setContent(prevContent => 
            prevContent.map(item => 
              item._id === contentId 
                ? { ...item, status, postedAt: response.data.postedAt }
                : item
            )
          )
          
          if (status === 'posted') {
            toast.success('Post published successfully! 🎉')
            setPosting(null)
            clearInterval(interval)
            fetchData() // Refresh to get latest data
          } else if (status === 'failed') {
            toast.error('Post failed. Check logs for details.')
            setPosting(null)
            clearInterval(interval)
            fetchData() // Refresh to get latest data
          }
        }
      } catch (error) {
        // Ignore errors during polling
      }
      
      if (attempts >= maxAttempts) {
        setPosting(null)
        clearInterval(interval)
        toast('Status check timeout. Refresh to see latest status.', { icon: '⏱️' })
      }
    }, 1000)
  }

  const handlePostNow = async (contentId: string) => {
    const token = localStorage.getItem('token')
    if (!confirm('Post this content immediately to Instagram?')) return
    
    try {
      setPosting(contentId)
      const contentItem = content.find(c => c._id === contentId)
      if (!contentItem) {
        toast.error('Content not found')
        setPosting(null)
        return
      }
      
      const hashtagsArray = Array.isArray(contentItem.hashtags) ? contentItem.hashtags : []
      
      const postData: any = {
        accountId: contentItem.accountId || '',
        type: contentItem.type,
        caption: contentItem.caption,
        hashtags: hashtagsArray,
        postImmediately: true
      }
      
      if (contentItem.type === 'post') {
        postData.imageUrl = contentItem.imageUrl
      } else if (contentItem.type === 'reel') {
        postData.videoUrl = contentItem.imageUrl // Assuming videoUrl is stored in imageUrl
      }
      
      const response = await axios.post(`${API_URL}/api/posts`, postData, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      toast.success('Post queued! It will be published shortly...')
      pollPostStatus(response.data.content.id)
      fetchData()
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to post')
      setPosting(null)
    }
  }

  const handleSchedule = async (contentId: string) => {
    const token = localStorage.getItem('token')
    try {
      await axios.post(`${API_URL}/api/scheduler/schedule`, {
        contentId
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('Content scheduled')
      fetchData()
    } catch (error) {
      toast.error('Failed to schedule content')
    }
  }

  const handleDelete = async (contentId: string) => {
    const token = localStorage.getItem('token')
    if (!confirm('Are you sure you want to delete this content?')) return

    try {
      await axios.delete(`${API_URL}/api/content/${contentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('Content deleted')
      fetchData()
    } catch (error) {
      toast.error('Failed to delete content')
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Content Library</h1>
          <p className="text-gray-600">
            {viewMode === 'scheduled' 
              ? 'Create and manage your Instagram content' 
              : 'View posts from Instagram'}
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          {/* View Mode Toggle */}
          <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setViewMode('scheduled')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                viewMode === 'scheduled'
                  ? 'bg-white text-purple-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Scheduled Posts
            </button>
            <button
              onClick={() => setViewMode('instagram')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                viewMode === 'instagram'
                  ? 'bg-white text-purple-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Instagram Posts
            </button>
          </div>
          
          {/* Account Filter */}
          <div className="w-full sm:w-auto">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {viewMode === 'instagram' ? 'Select Account' : 'Filter by Account'}
            </label>
            <select
              value={selectedAccountFilter}
              onChange={(e) => {
                setSelectedAccountFilter(e.target.value)
                if (viewMode === 'instagram' && e.target.value) {
                  fetchInstagramPosts(e.target.value)
                }
              }}
              className="w-full sm:w-48 px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              disabled={viewMode === 'instagram' && accounts.length === 0}
            >
              <option value="">
                {viewMode === 'instagram' ? 'Select account...' : 'All Accounts'}
              </option>
              {accounts.map(acc => (
                <option key={acc._id} value={acc._id}>@{acc.username}</option>
              ))}
            </select>
          </div>
          
          {viewMode === 'scheduled' && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
            >
              + Create Content
            </button>
          )}
          
          {viewMode === 'instagram' && selectedAccountFilter && (
            <button
              onClick={() => fetchInstagramPosts(selectedAccountFilter)}
              disabled={loadingInstagramPosts}
              className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50"
            >
              {loadingInstagramPosts ? 'Loading...' : '🔄 Refresh'}
            </button>
          )}
        </div>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Create New Content</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Account</label>
                <select
                  required
                  value={formData.accountId}
                  onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                >
                  <option value="">Select account</option>
                  {accounts.map(acc => (
                    <option key={acc._id} value={acc._id}>@{acc.username}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Content Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                >
                  <option value="post">Post</option>
                  <option value="reel">Reel</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Caption</label>
                <textarea
                  required
                  value={formData.caption}
                  onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  rows={4}
                  placeholder="Write your caption here..."
                />
              </div>

              {formData.type === 'reel' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Video URL</label>
                  <input
                    required
                    type="url"
                    value={formData.videoUrl}
                    onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="https://example.com/video.mp4"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Image URL</label>
                  <input
                    required
                    type="url"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Hashtags (comma-separated)</label>
                <input
                  type="text"
                  value={formData.hashtags}
                  onChange={(e) => setFormData({ ...formData, hashtags: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  placeholder="#hashtag1, #hashtag2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Schedule For</label>
                <input
                  type="datetime-local"
                  value={formData.scheduledFor}
                  onChange={(e) => setFormData({ ...formData, scheduledFor: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  disabled={formData.postImmediately}
                />
                <p className="mt-1 text-xs text-gray-500">
                  {formData.postImmediately ? 'Post will be published immediately' : 'Leave empty to schedule for later'}
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.postImmediately}
                    onChange={(e) => setFormData({ ...formData, postImmediately: e.target.checked, scheduledFor: '' })}
                    className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                  />
                  <label className="ml-2 text-sm font-medium text-gray-700">🚀 Post Now (publish immediately)</label>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.useAI}
                    onChange={(e) => setFormData({ ...formData, useAI: e.target.checked })}
                    className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                  />
                  <label className="ml-2 text-sm text-gray-700">Generate with AI</label>
                </div>
              </div>

              <div className="flex space-x-4">
                <button
                  type="submit"
                  className={`flex-1 px-6 py-3 text-white font-semibold rounded-lg hover:shadow-lg transition-all ${
                    formData.postImmediately
                      ? 'bg-gradient-to-r from-green-600 to-emerald-600'
                      : 'bg-gradient-to-r from-purple-600 to-pink-600'
                  }`}
                >
                  {formData.postImmediately ? '🚀 Post Now' : 'Create Content'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Content Grid */}
      {viewMode === 'instagram' ? (
        // Instagram Posts View
        loadingInstagramPosts ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : instagramPosts.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-soft p-12 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-4xl">📷</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Instagram posts found</h3>
            <p className="text-gray-600 mb-6">
              {selectedAccountFilter 
                ? 'Select an account to view posts from Instagram' 
                : 'This account has no posts on Instagram yet'}
            </p>
            {selectedAccountFilter && (
              <button
                onClick={() => fetchInstagramPosts(selectedAccountFilter)}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
              >
                🔄 Refresh Posts
              </button>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {instagramPosts.map((post: any) => {
              const isVideo = post.mediaType === 'VIDEO' || post.mediaType === 'REELS';
              const displayUrl = isVideo ? (post.thumbnailUrl || post.mediaUrl) : post.mediaUrl;
              const isPlaying = playingVideoId === post.id;
              
              return (
                <div key={post.id} className="bg-white rounded-xl shadow-soft hover:shadow-medium transition-all duration-200 card-hover overflow-hidden">
                  {displayUrl && (
                    <div className="aspect-square bg-gray-100 relative overflow-hidden group">
                      {isVideo ? (
                        <>
                          {isPlaying ? (
                            // Video player when playing
                            <video
                              src={post.mediaUrl}
                              controls
                              autoPlay
                              className="w-full h-full object-cover"
                              onEnded={() => setPlayingVideoId(null)}
                              onError={(e) => {
                                console.error('Video playback error:', e)
                                setPlayingVideoId(null)
                                toast.error('Failed to play video. Click to view on Instagram.')
                              }}
                            />
                          ) : (
                            // Thumbnail with play button
                            <>
                              <img
                                src={displayUrl}
                                alt="Instagram video thumbnail"
                                className="w-full h-full object-cover cursor-pointer"
                                onClick={() => setPlayingVideoId(post.id)}
                                onError={(e) => {
                                  (e.target as HTMLImageElement).style.display = 'none'
                                }}
                              />
                              {/* Play button overlay for videos */}
                              <div 
                                className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 group-hover:bg-opacity-40 transition-all cursor-pointer"
                                onClick={() => setPlayingVideoId(post.id)}
                              >
                                <div className="w-16 h-16 bg-white bg-opacity-90 rounded-full flex items-center justify-center hover:bg-opacity-100 transition-all">
                                  <svg className="w-8 h-8 text-purple-600 ml-1" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M8 5v14l11-7z"/>
                                  </svg>
                                </div>
                              </div>
                              {/* Video indicator badge */}
                              <div className="absolute top-2 right-2 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-xs font-medium">
                                {post.mediaType === 'REELS' ? '🎬 REEL' : '▶️ VIDEO'}
                              </div>
                            </>
                          )}
                        </>
                      ) : (
                        <img
                          src={displayUrl}
                          alt="Instagram post"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none'
                          }}
                        />
                      )}
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2 flex-wrap gap-2">
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                          Posted
                        </span>
                        <span className="text-xs text-gray-500">{post.mediaType || 'POST'}</span>
                        {post.accountUsername && (
                          <span className="px-2 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs font-medium">
                            @{post.accountUsername}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-gray-900 mb-3 line-clamp-3">{post.caption || 'No caption'}</p>
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                      <div className="flex gap-4">
                        <span>❤️ {post.likeCount || 0}</span>
                        <span>💬 {post.commentsCount || 0}</span>
                      </div>
                      {post.timestamp && (
                        <span>{new Date(post.timestamp).toLocaleDateString()}</span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      {isVideo && isPlaying && (
                        <button
                          onClick={() => setPlayingVideoId(null)}
                          className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 text-center font-semibold rounded-lg hover:bg-gray-300 transition-all"
                        >
                          Stop
                        </button>
                      )}
                      {post.permalink && (
                        <a
                          href={post.permalink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`${isVideo && isPlaying ? 'flex-1' : 'w-full'} px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-center font-semibold rounded-lg hover:shadow-lg transition-all`}
                        >
                          {isVideo ? '▶️ Watch on Instagram' : 'View on Instagram →'}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )
      ) : content.length === 0 ? (
        // Scheduled Posts View - Empty
        <div className="bg-white rounded-2xl shadow-soft p-12 text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">📝</span>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No content yet</h3>
          <p className="text-gray-600 mb-6">Create your first post to get started!</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
          >
            Create Content
          </button>
        </div>
      ) : (
        // Scheduled Posts View - With Content
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {content.map(item => (
            <div key={item._id} className="bg-white rounded-xl shadow-soft hover:shadow-medium transition-all duration-200 card-hover overflow-hidden">
              {item.imageUrl && (
                <div className="aspect-square bg-gray-100 relative overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt="Post preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none'
                    }}
                  />
                </div>
              )}
              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2 flex-wrap gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      item.status === 'posted' ? 'bg-green-100 text-green-800' :
                      item.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                      item.status === 'failed' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {item.status}
                    </span>
                    <span className="text-xs text-gray-500">{item.type}</span>
                    {item.accountUsername && (
                      <span className="px-2 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs font-medium">
                        @{item.accountUsername}
                      </span>
                    )}
                    {item.aiGenerated && (
                      <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-medium">
                        AI
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-gray-900 mb-3 line-clamp-3">{item.caption}</p>
                {item.hashtags.length > 0 && (
                  <p className="text-sm text-blue-600 mb-3">{item.hashtags.slice(0, 3).join(' ')}</p>
                )}
                <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                  <span>{new Date(item.scheduledFor).toLocaleDateString()}</span>
                  {item.postedAt && (
                    <span>Posted: {new Date(item.postedAt).toLocaleDateString()}</span>
                  )}
                </div>
                <div className="flex space-x-2">
                  {item.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handlePostNow(item._id)}
                        disabled={posting === item._id}
                        className={`flex-1 px-4 py-2 text-white font-medium rounded-lg transition-colors ${
                          posting === item._id
                            ? 'bg-green-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700'
                        }`}
                      >
                        {posting === item._id ? 'Posting...' : '🚀 Post Now'}
                      </button>
                      <button
                        onClick={() => handleSchedule(item._id)}
                        className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Schedule
                      </button>
                    </>
                  )}
                  {item.status === 'scheduled' && (
                    <div className="flex-1 px-4 py-2 bg-blue-100 text-blue-800 font-medium rounded-lg text-center text-sm">
                      Scheduled
                    </div>
                  )}
                  {item.status === 'posted' && (
                    <div className="flex-1 px-4 py-2 bg-green-100 text-green-800 font-medium rounded-lg text-center text-sm">
                      ✓ Posted
                    </div>
                  )}
                  {item.status === 'failed' && (
                    <button
                      onClick={() => handlePostNow(item._id)}
                      disabled={posting === item._id}
                      className={`flex-1 px-4 py-2 text-white font-medium rounded-lg transition-colors ${
                        posting === item._id
                          ? 'bg-green-400 cursor-not-allowed'
                          : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700'
                      }`}
                    >
                      {posting === item._id ? 'Retrying...' : '🔄 Retry'}
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
