import { useState, useEffect } from 'react'
import { PiGraduationCap, PiStar, PiStarFill, PiTrash } from 'react-icons/pi'
import Page from '../components/Page'
import CategoryIcon from '../components/CategoryIcon'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { CATEGORIES, categoryName } from '../utils/categories'
import { formatPrice } from '../utils/format'

export default function Admin() {
  const { token } = useAuth()
  const [tab, setTab] = useState('stats')
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [listings, setListings] = useState([])
  const [universities, setUniversities] = useState([])
  const [allUnisForDropdown, setAllUnisForDropdown] = useState([])
  const [editingListing, setEditingListing] = useState(null)
  const [editingUser, setEditingUser] = useState(null)
  const [editingUni, setEditingUni] = useState(null)
  const [newUni, setNewUni] = useState({ name: '', city: '', country: '' })
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [searching, setSearching] = useState(false)

  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    const fetchAllUnis = async () => {
      try {
        const res = await api.get('/universities')
        setAllUnisForDropdown(res.data)
      } catch (err) {
        console.error(err)
      }
    }
    fetchAllUnis()
  }, [])

  useEffect(() => {
    if (tab === 'stats') fetchStats()
    if (tab === 'users') fetchUsers()
    if (tab === 'listings') fetchListings()
    if (tab === 'universities') fetchUniversities()
    if (tab === 'messages') fetchMessages()
  }, [tab])

  useEffect(() => {
    if (searchQuery.trim().length < 2) { setSearchResults(null); return }
    const timeout = setTimeout(async () => {
      setSearching(true)
      try {
        const res = await api.get('/admin/search', { headers, params: { q: searchQuery } })
        setSearchResults(res.data)
      } catch (err) {
        console.error(err)
      } finally {
        setSearching(false)
      }
    }, 400)
    return () => clearTimeout(timeout)
  }, [searchQuery])

  const fetchStats = async () => {
    try {
      const res = await api.get('/admin/stats', { headers })
      setStats(res.data)
    } catch (err) { console.error(err) }
  }

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const res = await api.get('/admin/users', { headers })
      setUsers(res.data)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const fetchListings = async () => {
    setLoading(true)
    try {
      const res = await api.get('/admin/listings', { headers })
      setListings(res.data)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const fetchUniversities = async () => {
    setLoading(true)
    try {
      const res = await api.get('/admin/universities', { headers })
      setUniversities(res.data)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const fetchMessages = async () => {
    setLoading(true)
    try {
      const res = await api.get('/messages', { headers })
      setMessages(res.data)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user and all their listings?')) return
    try {
      await api.delete(`/admin/users/${id}`, { headers })
      setUsers(users.filter(u => u._id !== id))
    } catch (err) { console.error(err) }
  }

  const handleDeleteUnverified = async () => {
    if (!window.confirm('Delete all unverified accounts?')) return
    try {
      const res = await api.delete('/admin/users/unverified', { headers })
      alert(res.data.message)
      fetchUsers()
    } catch (err) {
      alert('Error deleting unverified users')
    }
  }

  const handleToggleAdmin = async (id) => {
    try {
      const res = await api.put(`/admin/users/${id}/toggle-admin`, {}, { headers })
      setUsers(users.map(u => u._id === id ? { ...u, isAdmin: res.data.isAdmin } : u))
    } catch (err) { console.error(err) }
  }

  const handleEditUserSave = async () => {
    try {
      const payload = { ...editingUser, university: editingUser.university?._id || editingUser.university || null }
      const res = await api.put(`/admin/users/${editingUser._id}`, payload, { headers })
      setUsers(users.map(u => u._id === editingUser._id ? res.data : u))
      setEditingUser(null)
    } catch (err) { console.error(err) }
  }

  const handleDeleteListing = async (id) => {
    if (!window.confirm('Delete this listing?')) return
    try {
      await api.delete(`/admin/listings/${id}`, { headers })
      setListings(listings.filter(l => l._id !== id))
    } catch (err) { console.error(err) }
  }

  const handleEditListingSave = async () => {
    try {
      await api.put(`/admin/listings/${editingListing._id}`, editingListing, { headers })
      setListings(listings.map(l => l._id === editingListing._id ? editingListing : l))
      setEditingListing(null)
    } catch (err) { console.error(err) }
  }

  const handleToggleFeature = async (listing) => {
    try {
      const res = await api.put(`/admin/listings/${listing._id}/feature`, {}, { headers })
      setListings(listings.map(l => l._id === listing._id ? { ...l, isFeatured: res.data.isFeatured } : l))
    } catch (err) { console.error(err) }
  }

  const handleCreateUni = async () => {
    if (!newUni.name || !newUni.city || !newUni.country) return
    try {
      const res = await api.post('/universities', newUni, { headers })
      setUniversities([...universities, res.data])
      setAllUnisForDropdown([...allUnisForDropdown, res.data])
      setNewUni({ name: '', city: '', country: '' })
    } catch (err) { alert(err.response?.data?.message || 'Error creating university') }
  }

  const handleDeleteUni = async (id) => {
    if (!window.confirm('Delete this university?')) return
    try {
      await api.delete(`/universities/${id}`, { headers })
      setUniversities(universities.filter(u => u._id !== id))
      setAllUnisForDropdown(allUnisForDropdown.filter(u => u._id !== id))
    } catch (err) { console.error(err) }
  }

  const handleToggleUniActive = async (uni) => {
    try {
      const res = await api.put(`/universities/${uni._id}`, { ...uni, isActive: !uni.isActive }, { headers })
      setUniversities(universities.map(u => u._id === uni._id ? res.data : u))
    } catch (err) { console.error(err) }
  }

  const handleEditUniSave = async () => {
    try {
      const res = await api.put(`/universities/${editingUni._id}`, editingUni, { headers })
      setUniversities(universities.map(u => u._id === editingUni._id ? res.data : u))
      setAllUnisForDropdown(allUnisForDropdown.map(u => u._id === editingUni._id ? res.data : u))
      setEditingUni(null)
    } catch (err) { console.error(err) }
  }

  const handleMarkRead = async (id) => {
    try {
      const res = await api.put(`/messages/${id}/read`, {}, { headers })
      setMessages(messages.map(m => m._id === id ? res.data : m))
    } catch (err) { console.error(err) }
  }

  const handleMarkResolved = async (id) => {
    try {
      const res = await api.put(`/messages/${id}/resolve`, {}, { headers })
      setMessages(messages.map(m => m._id === id ? res.data : m))
    } catch (err) { console.error(err) }
  }

  const handleDeleteMessage = async (id) => {
    if (!window.confirm('Delete this message?')) return
    try {
      await api.delete(`/messages/${id}`, { headers })
      setMessages(messages.filter(m => m._id !== id))
    } catch (err) { console.error(err) }
  }

  return (
    <Page className="wrap pt-10">

      {/* Title and search */}
      <div className="flex flex-wrap items-center gap-x-10 gap-y-4 mb-6">
        <h1>Admin</h1>

        <div className="relative flex-1 max-w-lg max-sm:basis-full">
          <input
            type="text"
            aria-label="Search listings, users and universities"
            placeholder="Search listings, users, universities..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full border border-brand-100 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 placeholder:text-brand-500 pr-8"
          />
          {searching && (
            <div className="absolute right-3 top-2.5 w-4 h-4 border-2 border-brand-700 border-t-transparent rounded-full animate-spin" />
          )}

          {/* Search results dropdown */}
          {searchResults && searchQuery.length >= 2 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-brand-100 rounded-xl shadow-lg z-50 max-h-96 overflow-y-auto">
              {searchResults.listings?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-brand-500 px-4 pt-3 pb-1">Listings</p>
                  {searchResults.listings.map(listing => (
                    <button key={listing._id} onClick={() => { setTab('listings'); setSearchQuery(''); setSearchResults(null) }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-brand-50 text-left">
                      <div className="w-8 h-8 bg-brand-50 text-brand-700 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
                        {listing.images?.[0] ? <img src={listing.images[0]} alt="" className="w-full h-full object-cover" /> : <CategoryIcon category={listing.category} />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm text-brand-900 truncate">{listing.title}</p>
                        <p className="text-xs text-brand-500">{formatPrice(listing.price)} · {listing.seller?.name}</p>
                      </div>
                      {listing.sold && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full ml-auto flex-shrink-0">Sold</span>}
                    </button>
                  ))}
                </div>
              )}
              {searchResults.users?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-brand-500 px-4 pt-3 pb-1">Users</p>
                  {searchResults.users.map(user => (
                    <button key={user._id} onClick={() => { setTab('users'); setSearchQuery(''); setSearchResults(null) }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-brand-50 text-left">
                      <div className="w-8 h-8 bg-brand-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-brand-700 text-sm font-medium">{user.name?.[0]?.toUpperCase()}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm text-brand-900 truncate">{user.name}</p>
                        <p className="text-xs text-brand-500">{user.email}</p>
                      </div>
                      {user.isAdmin && <span className="text-xs bg-brand-100 text-brand-900 px-2 py-0.5 rounded-full ml-auto flex-shrink-0">Admin</span>}
                    </button>
                  ))}
                </div>
              )}
              {searchResults.universities?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-brand-500 px-4 pt-3 pb-1">Universities</p>
                  {searchResults.universities.map(uni => (
                    <button key={uni._id} onClick={() => { setTab('universities'); setSearchQuery(''); setSearchResults(null) }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-brand-50 text-left">
                      <div className="w-8 h-8 bg-brand-50 text-brand-700 rounded-full flex items-center justify-center flex-shrink-0">
                        <PiGraduationCap />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm text-brand-900 truncate">{uni.name}</p>
                        <p className="text-xs text-brand-500">{uni.city}, {uni.country}</p>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full ml-auto flex-shrink-0 ${uni.isActive ? 'bg-green-100 text-green-800' : 'bg-brand-50 text-brand-500'}`}>
                        {uni.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </button>
                  ))}
                </div>
              )}
              {searchResults.listings?.length === 0 && searchResults.users?.length === 0 && searchResults.universities?.length === 0 && (
                <p className="text-sm text-brand-500 text-center py-6">No results for "{searchQuery}"</p>
              )}
              <div className="h-2" />
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 flex-wrap">
        {['stats', 'listings', 'users', 'universities', 'messages'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition capitalize flex items-center gap-2 ${
              tab === t ? 'bg-brand-900 text-white' : 'bg-white border border-brand-100 text-brand-500 hover:border-brand-700'
            }`}
          >
            {t}
            {t === 'messages' && stats?.unreadMessages > 0 && (
              <span className="bg-red-700 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {stats.unreadMessages}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Stats */}
      {tab === 'stats' && stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { label: 'Total users', value: stats.totalUsers },
            { label: 'Verified users', value: stats.verifiedUsers },
            { label: 'Total listings', value: stats.totalListings },
            { label: 'Active listings', value: stats.activeListings },
            { label: 'Sold listings', value: stats.soldListings },
            { label: 'Unread messages', value: stats.unreadMessages || 0 },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl border border-brand-100 p-5">
              <p className="text-xs text-brand-500 mb-1">{s.label}</p>
              <p className="text-3xl font-semibold text-brand-900">{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Listings */}
      {tab === 'listings' && (
        <div>
          {loading ? (
            <p className="text-brand-500 text-center py-10">Loading...</p>
          ) : listings.length === 0 ? (
            <p className="text-brand-500 text-center py-10">No listings found.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {listings.map((listing) => (
                <div key={listing._id} className="bg-white rounded-xl border border-brand-100 p-4">
                  {editingListing?._id === listing._id ? (
                    <div className="flex flex-col gap-3">
                      <div className="grid grid-cols-2 gap-3">
                        <label className="block">
                          <span className="text-xs text-brand-500 mb-1 block">Title</span>
                          <input className="w-full border border-brand-100 rounded-lg px-3 py-2 text-sm"
                            value={editingListing.title} onChange={e => setEditingListing({ ...editingListing, title: e.target.value })} />
                        </label>
                        <label className="block">
                          <span className="text-xs text-brand-500 mb-1 block">Price (€)</span>
                          <input type="number" className="w-full border border-brand-100 rounded-lg px-3 py-2 text-sm"
                            value={editingListing.price} onChange={e => setEditingListing({ ...editingListing, price: e.target.value })} />
                        </label>
                      </div>
                      <label className="block">
                        <span className="text-xs text-brand-500 mb-1 block">Description</span>
                        <textarea className="w-full border border-brand-100 rounded-lg px-3 py-2 text-sm resize-none" rows={2}
                          value={editingListing.description} onChange={e => setEditingListing({ ...editingListing, description: e.target.value })} />
                      </label>
                      <div className="flex gap-3 items-center">
                        <label className="block">
                          <span className="text-xs text-brand-500 mb-1 block">Category</span>
                          <select className="border border-brand-100 rounded-lg px-3 py-2 text-sm bg-white"
                            value={editingListing.category} onChange={e => setEditingListing({ ...editingListing, category: e.target.value })}>
                            {CATEGORIES.map(c => <option key={c} value={c}>{categoryName(c)}</option>)}
                          </select>
                        </label>
                        <div className="flex items-end pb-2">
                          <label className="flex items-center gap-2 text-sm text-brand-500">
                            <input type="checkbox" checked={editingListing.sold}
                              onChange={e => setEditingListing({ ...editingListing, sold: e.target.checked })} />
                            Mark as sold
                          </label>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={handleEditListingSave} className="btn btn-ink btn-small">Save</button>
                        <button onClick={() => setEditingListing(null)} className="btn btn-line btn-small">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-4 max-sm:flex-wrap">
                      <div className="w-14 h-14 bg-brand-50 text-brand-700 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center">
                        {listing.images?.[0] ? <img src={listing.images[0]} alt="" className="w-full h-full object-cover" /> : <CategoryIcon category={listing.category} size={26} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="font-medium text-brand-900 truncate">{listing.title}</p>
                          {listing.sold && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full flex-shrink-0">Sold</span>}
                          {listing.isFeatured && <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full flex-shrink-0">Featured</span>}
                        </div>
                        <p className="text-sm text-brand-700 font-medium">{formatPrice(listing.price)}</p>
                        <p className="text-xs text-brand-500 break-words">
                          {categoryName(listing.category)} · {listing.seller?.name} · {listing.seller?.email}
                        </p>
                      </div>
                      <div className="flex gap-2 flex-shrink-0 max-sm:w-full">
                        <button onClick={() => handleToggleFeature(listing)} className="btn btn-line btn-small">
                          {listing.isFeatured ? <PiStarFill size={16} /> : <PiStar size={16} />}
                          {listing.isFeatured ? 'Unfeature' : 'Feature'}
                        </button>
                        <button onClick={() => setEditingListing(listing)} className="btn btn-line btn-small">Edit</button>
                        <button onClick={() => handleDeleteListing(listing._id)} className="btn btn-red btn-small">Delete</button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Users */}
      {tab === 'users' && (
        <div>
          {/* Bulk delete unverified */}
          <div className="flex justify-end mb-4">
            <button
              onClick={handleDeleteUnverified}
              className="btn btn-red btn-small"
            >
              <PiTrash size={17} /> Delete all unverified
            </button>
          </div>

          {loading ? (
            <p className="text-brand-500 text-center py-10">Loading...</p>
          ) : users.length === 0 ? (
            <p className="text-brand-500 text-center py-10">No users found.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {users.map((user) => (
                <div key={user._id} className="bg-white rounded-xl border border-brand-100 p-4">
                  {editingUser?._id === user._id ? (
                    <div className="flex flex-col gap-3">
                      <div className="grid grid-cols-2 gap-3">
                        <label className="block">
                          <span className="text-xs text-brand-500 mb-1 block">Name</span>
                          <input className="w-full border border-brand-100 rounded-lg px-3 py-2 text-sm"
                            value={editingUser.name} onChange={e => setEditingUser({ ...editingUser, name: e.target.value })} />
                        </label>
                        <label className="block">
                          <span className="text-xs text-brand-500 mb-1 block">Phone</span>
                          <input className="w-full border border-brand-100 rounded-lg px-3 py-2 text-sm"
                            value={editingUser.phone} onChange={e => setEditingUser({ ...editingUser, phone: e.target.value })} />
                        </label>
                        <label className="block">
                          <span className="text-xs text-brand-500 mb-1 block">Email</span>
                          <input className="w-full border border-brand-100 rounded-lg px-3 py-2 text-sm"
                            value={editingUser.email} onChange={e => setEditingUser({ ...editingUser, email: e.target.value })} />
                        </label>
                        <div className="flex items-end pb-2">
                          <label className="flex items-center gap-2 text-sm text-brand-500">
                            <input type="checkbox" checked={editingUser.isVerified}
                              onChange={e => setEditingUser({ ...editingUser, isVerified: e.target.checked })} />
                            Verified
                          </label>
                        </div>
                        <label className="col-span-2 block">
                          <span className="text-xs text-brand-500 mb-1 block">University</span>
                          <select className="w-full border border-brand-100 rounded-lg px-3 py-2 text-sm bg-white"
                            value={editingUser.university?._id || editingUser.university || ''}
                            onChange={e => setEditingUser({ ...editingUser, university: e.target.value })}>
                            <option value="">No university</option>
                            {allUnisForDropdown.map(u => (
                              <option key={u._id} value={u._id}>{u.name}, {u.city}, {u.country}</option>
                            ))}
                          </select>
                        </label>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={handleEditUserSave} className="btn btn-ink btn-small">Save</button>
                        <button onClick={() => setEditingUser(null)} className="btn btn-line btn-small">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-4 max-sm:flex-wrap">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="font-medium text-brand-900">{user.name}</p>
                          {user.isAdmin && <span className="text-xs bg-brand-100 text-brand-900 px-2 py-0.5 rounded-full">Admin</span>}
                          {!user.isVerified && <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full">Unverified</span>}
                        </div>
                        <p className="text-sm text-brand-500">{user.email}</p>
                        <p className="text-xs text-brand-500">{user.phone}</p>
                        {user.university && (
                          <p className="text-xs text-brand-500">{user.university.name}, {user.university.city}</p>
                        )}
                      </div>
                      <div className="flex gap-2 flex-shrink-0 max-sm:w-full">
                        <button onClick={() => setEditingUser(user)} className="btn btn-line btn-small">Edit</button>
                        <button onClick={() => handleToggleAdmin(user._id)} className="btn btn-line btn-small">
                          {user.isAdmin ? 'Remove admin' : 'Make admin'}
                        </button>
                        <button onClick={() => handleDeleteUser(user._id)} className="btn btn-red btn-small">Delete</button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Universities */}
      {tab === 'universities' && (
        <div>
          <div className="bg-white rounded-xl border border-brand-100 p-5 mb-6">
            <p className="text-sm font-medium text-brand-500 mb-3">Add new university</p>
            <div className="grid sm:grid-cols-3 gap-3 mb-3">
              <input aria-label="University name" placeholder="University name" value={newUni.name}
                onChange={e => setNewUni({ ...newUni, name: e.target.value })}
                className="border border-brand-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 placeholder:text-brand-500" />
              <input aria-label="City" placeholder="City" value={newUni.city}
                onChange={e => setNewUni({ ...newUni, city: e.target.value })}
                className="border border-brand-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 placeholder:text-brand-500" />
              <input aria-label="Country" placeholder="Country" value={newUni.country}
                onChange={e => setNewUni({ ...newUni, country: e.target.value })}
                className="border border-brand-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 placeholder:text-brand-500" />
            </div>
            <button onClick={handleCreateUni} className="btn btn-ink btn-small">
              Add university
            </button>
          </div>

          {loading ? (
            <p className="text-brand-500 text-center py-10">Loading...</p>
          ) : universities.length === 0 ? (
            <p className="text-brand-500 text-center py-10">No universities yet. Add one above.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {universities.map(uni => (
                <div key={uni._id} className="bg-white rounded-xl border border-brand-100 p-4">
                  {editingUni?._id === uni._id ? (
                    <div className="flex flex-col gap-3">
                      <div className="grid sm:grid-cols-3 gap-3">
                        <label className="block">
                          <span className="text-xs text-brand-500 mb-1 block">Name</span>
                          <input className="w-full border border-brand-100 rounded-lg px-3 py-2 text-sm"
                            value={editingUni.name} onChange={e => setEditingUni({ ...editingUni, name: e.target.value })} />
                        </label>
                        <label className="block">
                          <span className="text-xs text-brand-500 mb-1 block">City</span>
                          <input className="w-full border border-brand-100 rounded-lg px-3 py-2 text-sm"
                            value={editingUni.city} onChange={e => setEditingUni({ ...editingUni, city: e.target.value })} />
                        </label>
                        <label className="block">
                          <span className="text-xs text-brand-500 mb-1 block">Country</span>
                          <input className="w-full border border-brand-100 rounded-lg px-3 py-2 text-sm"
                            value={editingUni.country} onChange={e => setEditingUni({ ...editingUni, country: e.target.value })} />
                        </label>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={handleEditUniSave} className="btn btn-ink btn-small">Save</button>
                        <button onClick={() => setEditingUni(null)} className="btn btn-line btn-small">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-4 max-sm:flex-wrap">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="font-medium text-brand-900">{uni.name}</p>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${uni.isActive ? 'bg-green-100 text-green-800' : 'bg-brand-50 text-brand-500'}`}>
                            {uni.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        <p className="text-sm text-brand-500">{uni.city}, {uni.country}</p>
                      </div>
                      <div className="flex gap-2 flex-shrink-0 max-sm:w-full">
                        <button onClick={() => setEditingUni(uni)} className="btn btn-line btn-small">Edit</button>
                        <button onClick={() => handleToggleUniActive(uni)} className="btn btn-line btn-small">
                          {uni.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button onClick={() => handleDeleteUni(uni._id)} className="btn btn-red btn-small">Delete</button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Messages */}
      {tab === 'messages' && (
        <div>
          {loading ? (
            <p className="text-brand-500 text-center py-10">Loading...</p>
          ) : messages.length === 0 ? (
            <p className="text-brand-500 text-center py-10">No messages yet.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {messages.map(msg => (
                <div key={msg._id} className={`bg-white rounded-xl border p-4 ${!msg.isRead ? 'border-brand-400 bg-brand-50' : 'border-brand-100'}`}>
                  <div className="flex items-start justify-between gap-4 max-sm:flex-col">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <p className="font-medium text-brand-900">{msg.subject}</p>
                        {!msg.isRead && <span className="text-xs bg-brand-100 text-brand-900 px-2 py-0.5 rounded-full">New</span>}
                        {msg.isResolved && <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">Resolved</span>}
                      </div>
                      <p className="text-sm text-brand-500 mb-2 leading-relaxed">{msg.message}</p>
                      <p className="text-xs text-brand-500">
                        From <span className="font-medium">{msg.user?.name}</span> · {msg.user?.email} · {new Date(msg.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0 max-sm:w-full">
                      {!msg.isRead && (
                        <button onClick={() => handleMarkRead(msg._id)} className="btn btn-line btn-small">Mark read</button>
                      )}
                      {!msg.isResolved && (
                        <button onClick={() => handleMarkResolved(msg._id)} className="btn btn-line btn-small">Resolve</button>
                      )}
                      <button onClick={() => handleDeleteMessage(msg._id)} className="btn btn-red btn-small">Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Page>
  )
}