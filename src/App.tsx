import { useState, useEffect } from 'react';
import { Button } from './components/ui/button';
import { FilterBar } from './components/FilterBar';
import { ListingCard } from './components/ListingCard';
import { PostForm } from './components/PostForm';
import { AuthModal } from './components/AuthModal';
import { ProfileModal } from './components/ProfileModal';
import { getListings, deleteListing, BodimListing } from './utils/localStorage';
import { Plus, Home, Moon, Sun, LogIn } from 'lucide-react';
import { useTheme } from './contexts/ThemeContext';
import { useAuth } from './contexts/AuthContext';

function App() {
  const { toggleTheme, isDark } = useTheme();
  const { user, isAuthenticated } = useAuth();

  const [listings, setListings] = useState<BodimListing[]>([]);
  const [filteredListings, setFilteredListings] = useState<BodimListing[]>([]);
  const [showPostForm, setShowPostForm] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    const loaded = getListings();
    setListings(loaded);
    setFilteredListings(loaded);
  }, []);

  const handleFilterChange = (filters: { location: string; minPrice: number; maxPrice: number }) => {
    const filtered = listings.filter((listing) => {
      const matchesLocation = !filters.location ||
        listing.location.toLowerCase().includes(filters.location.toLowerCase());
      const matchesMinPrice = listing.price >= filters.minPrice;
      const matchesMaxPrice = listing.price <= filters.maxPrice;

      return matchesLocation && matchesMinPrice && matchesMaxPrice;
    });
    setFilteredListings(filtered);
  };

  const handlePostSuccess = () => {
    const updated = getListings();
    setListings(updated);
    setFilteredListings(updated);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this listing?')) {
      deleteListing(id);
      const updated = getListings();
      setListings(updated);
      setFilteredListings(updated);
    }
  };

  const handlePostClick = () => {
    if (!isAuthenticated) {
      setShowAuthModal(true);
    } else {
      setShowPostForm(true);
    }
  };

  return (
    <div className={`min-h-screen ${isDark ? 'dark bg-slate-900' : 'bg-slate-50'}`}>
      {/* Header - Navy Blue with WOW Logo */}
      <header className="bg-gradient-to-r from-[#0B1C2D] via-[#0f2942] to-[#0B1C2D] sticky top-0 z-20 shadow-2xl border-b border-[#38BDF8]/20">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          {/* Stunning Text Logo */}
          <div className="flex items-center gap-1">
            {/* Logo Icon - Stylish A with Brand Colors */}
            <div className="relative mr-3">
              <div className="w-12 h-12 bg-gradient-to-br from-[#2DD4BF] to-[#38BDF8] rounded-xl flex items-center justify-center shadow-lg shadow-[#2DD4BF]/40 overflow-hidden">
                <img
                  src="/assets/logo-icon.png"
                  alt="ANEX Logo"
                  className="w-10 h-10 object-contain brightness-0 invert"
                />
              </div>
              <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-white rounded-full animate-pulse shadow-lg border-2 border-[#2DD4BF]"></div>
            </div>

            {/* Brand Name */}
            <div className="flex items-baseline">
              <span className="text-2xl font-black tracking-tight bg-gradient-to-r from-white via-[#2DD4BF] to-[#38BDF8] bg-clip-text text-transparent drop-shadow-lg">
                ANEX
              </span>
              <span className="text-[#38BDF8] mx-1.5 font-light text-2xl">|</span>
              <span className="text-2xl font-black tracking-tight text-white drop-shadow-lg">
                HUB
              </span>
            </div>

            {/* Tagline */}
            <div className="hidden sm:flex flex-col ml-3 pl-3 border-l border-[#38BDF8]/30">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#2DD4BF] font-medium">Find Your</span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-white/70">Perfect Space</span>
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2">
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? (
                <Sun className="h-5 w-5 text-yellow-400" />
              ) : (
                <Moon className="h-5 w-5 text-white" />
              )}
            </button>

            {/* User Button */}
            {isAuthenticated ? (
              <button
                onClick={() => setShowProfileModal(true)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
              >
                <div className="w-7 h-7 bg-gradient-to-br from-[#2DD4BF] to-[#38BDF8] rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="text-white text-sm font-medium hidden sm:block">
                  {user?.name?.split(' ')[0]}
                </span>
              </button>
            ) : (
              <Button
                onClick={() => setShowAuthModal(true)}
                variant="ghost"
                className="text-white hover:bg-white/10"
              >
                <LogIn className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Sign In</span>
              </Button>
            )}

            {/* CTA Button - Mint Green with Glow */}
            <Button
              onClick={handlePostClick}
              className="bg-gradient-to-r from-[#2DD4BF] to-[#38BDF8] hover:from-[#25b3a0] hover:to-[#2ba8e0] text-[#0B1C2D] font-bold shadow-lg shadow-[#2DD4BF]/30 transition-all hover:shadow-xl hover:shadow-[#2DD4BF]/40 hover:scale-105"
            >
              <Plus className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Post Listing</span>
              <span className="sm:hidden">Post</span>
            </Button>
          </div>
        </div>

        {/* Subtle gradient line at bottom */}
        <div className="h-0.5 bg-gradient-to-r from-transparent via-[#2DD4BF] to-transparent opacity-50"></div>
      </header>

      {/* Filter Bar */}
      <FilterBar onFilterChange={handleFilterChange} />

      {/* Listings */}
      <main className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 ${isDark ? 'text-white' : ''}`}>
        {filteredListings.length === 0 ? (
          <div className="text-center py-20">
            {/* Animated Empty State */}
            <div className="relative w-28 h-28 mx-auto mb-8">
              <div className="absolute inset-0 bg-gradient-to-br from-[#2DD4BF]/20 to-[#38BDF8]/20 rounded-3xl rotate-6 animate-pulse"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-[#2DD4BF]/10 to-[#38BDF8]/10 rounded-3xl -rotate-6 animate-pulse delay-75"></div>
              <div className="relative w-28 h-28 bg-gradient-to-br from-[#0B1C2D] to-[#0f2942] rounded-3xl flex items-center justify-center shadow-2xl">
                <Home className="h-14 w-14 text-[#2DD4BF]" />
              </div>
            </div>
            <h2 className={`text-2xl font-bold mb-3 ${isDark ? 'text-white' : 'text-[#0B1C2D]'}`}>No listings found</h2>
            <p className={`text-base mb-8 max-w-md mx-auto ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              {listings.length === 0
                ? 'Be the first to post a listing on ANEX HUB and help others find their perfect space!'
                : 'Try adjusting your filters to find what you\'re looking for'}
            </p>
            {listings.length === 0 && (
              <Button
                onClick={handlePostClick}
                size="lg"
                className="bg-gradient-to-r from-[#2DD4BF] to-[#38BDF8] hover:from-[#25b3a0] hover:to-[#2ba8e0] text-[#0B1C2D] font-bold shadow-lg shadow-[#2DD4BF]/30 transition-all hover:shadow-xl hover:scale-105 px-8 py-6 text-lg"
              >
                <Plus className="h-5 w-5 mr-2" />
                Post First Listing
              </Button>
            )}
          </div>
        ) : (
          <div>
            {/* Stats Header */}
            <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 pb-6 border-b ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
              <div>
                <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-[#0B1C2D]'}`}>
                  Available Listings
                </h2>
                <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  Showing {filteredListings.length} of {listings.length} properties
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDark ? 'bg-slate-800' : 'bg-gray-100'}`}>
                  <div className="w-2 h-2 rounded-full bg-[#2DD4BF] animate-pulse"></div>
                  <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                    Live Updates
                  </span>
                </div>
              </div>
            </div>

            {/* Modern Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredListings.map((listing, index) => (
                <div
                  key={listing.id}
                  className="animate-in fade-in slide-in-from-bottom-4"
                  style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'both' }}
                >
                  <ListingCard
                    listing={listing}
                    onDelete={handleDelete}
                  />
                </div>
              ))}
            </div>

            {/* Load More Indicator */}
            {filteredListings.length >= 6 && (
              <div className="text-center mt-12">
                <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                  You've reached the end of the listings
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Post Form Modal */}
      {showPostForm && (
        <PostForm
          onClose={() => setShowPostForm(false)}
          onSuccess={handlePostSuccess}
        />
      )}

      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal onClose={() => setShowAuthModal(false)} />
      )}

      {/* Profile Modal */}
      {showProfileModal && (
        <ProfileModal onClose={() => setShowProfileModal(false)} />
      )}

      {/* Success Toast - Mint accent */}
      {showToast && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-[#0B1C2D] text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 z-50 animate-in slide-in-from-bottom-4">
          <span className="text-[#2DD4BF]">✓</span>
          <span className="text-sm">Listing posted successfully!</span>
        </div>
      )}

      {/* Footer */}
      <footer className={`mt-auto border-t ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Brand Section */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-[#2DD4BF] to-[#38BDF8] rounded-xl flex items-center justify-center">
                <Home className="h-5 w-5 text-[#0B1C2D]" />
              </div>
              <div className="flex items-baseline">
                <span className="text-lg font-black tracking-tight bg-gradient-to-r from-[#2DD4BF] to-[#38BDF8] bg-clip-text text-transparent">
                  ANEX
                </span>
                <span className="text-[#38BDF8] mx-1 font-light">|</span>
                <span className={`text-lg font-black tracking-tight ${isDark ? 'text-white' : 'text-[#0B1C2D]'}`}>
                  HUB
                </span>
              </div>
            </div>
            <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
              Find your perfect space in Sri Lanka
            </p>
          </div>

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-transparent via-[#2DD4BF]/30 to-transparent mb-6"></div>

          {/* Copyright */}
          <div className="text-center">
            <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
              © 2026 Oshanda Indeewara. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;