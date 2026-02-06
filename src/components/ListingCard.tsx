import { useState } from 'react';
import { MapPin, Phone, Clock, Trash2, Home as HomeIcon, X, ChevronLeft, ChevronRight, Eye, MessageCircle, Share2, Heart, Calendar, Sparkles } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { BodimListing, getListingImages, getCurrencySymbol } from '../utils/localStorage';

interface ListingCardProps {
  listing: BodimListing;
  onDelete?: (id: string) => void;
}

// Facebook-style Image Grid Component
function ImageGrid({ images, onImageClick }: { images: string[], onImageClick: (index: number) => void }) {
  const count = images.length;

  if (count === 0) {
    return (
      <div className="w-full h-52 bg-gradient-to-br from-[#0B1C2D] via-[#0f2942] to-[#0B1C2D] flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle, #38BDF8 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
        </div>
        <div className="text-center z-10">
          <HomeIcon className="h-16 w-16 text-[#38BDF8] mx-auto mb-2" />
          <span className="text-[#38BDF8]/60 text-sm font-medium">No Images</span>
        </div>
      </div>
    );
  }

  if (count === 1) {
    return (
      <div
        className="w-full h-64 overflow-hidden bg-gray-100 dark:bg-slate-700 cursor-pointer relative group"
        onClick={() => onImageClick(0)}
      >
        <img
          src={images[0]}
          alt="Property"
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-full flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Eye className="h-3 w-3" /> View
        </div>
      </div>
    );
  }

  if (count === 2) {
    return (
      <div className="grid grid-cols-2 gap-1 h-64 overflow-hidden">
        {images.map((img, idx) => (
          <div
            key={idx}
            className="overflow-hidden bg-gray-100 dark:bg-slate-700 cursor-pointer relative group"
            onClick={() => onImageClick(idx)}
          >
            <img
              src={img}
              alt={`Property ${idx + 1}`}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        ))}
      </div>
    );
  }

  if (count >= 3) {
    return (
      <div className="grid grid-cols-3 gap-1 h-64 overflow-hidden">
        <div
          className="col-span-2 row-span-2 overflow-hidden bg-gray-100 dark:bg-slate-700 cursor-pointer relative group"
          onClick={() => onImageClick(0)}
        >
          <img
            src={images[0]}
            alt="Property 1"
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        <div className="flex flex-col gap-1">
          {images.slice(1, 3).map((img, idx) => (
            <div
              key={idx}
              className="flex-1 overflow-hidden bg-gray-100 dark:bg-slate-700 cursor-pointer relative group"
              onClick={() => onImageClick(idx + 1)}
            >
              <img
                src={img}
                alt={`Property ${idx + 2}`}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              {idx === 1 && count > 3 && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <span className="text-white font-bold text-xl">+{count - 3}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}

// Fullscreen Image Viewer
function ImageViewer({ images, initialIndex, onClose }: { images: string[], initialIndex: number, onClose: () => void }) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  const goNext = () => setCurrentIndex((prev) => (prev + 1) % images.length);
  const goPrev = () => setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);

  return (
    <div className="fixed inset-0 bg-black/95 z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <span className="text-white/80 text-sm font-medium">
          {currentIndex + 1} / {images.length}
        </span>
        <button
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
        >
          <X className="h-6 w-6 text-white" />
        </button>
      </div>

      {/* Main Image */}
      <div className="flex-1 flex items-center justify-center px-4 relative">
        {images.length > 1 && (
          <button
            onClick={goPrev}
            className="absolute left-4 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors z-10"
          >
            <ChevronLeft className="h-8 w-8 text-white" />
          </button>
        )}

        <img
          src={images[currentIndex]}
          alt={`Property ${currentIndex + 1}`}
          className="max-w-full max-h-full object-contain rounded-lg"
        />

        {images.length > 1 && (
          <button
            onClick={goNext}
            className="absolute right-4 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors z-10"
          >
            <ChevronRight className="h-8 w-8 text-white" />
          </button>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex justify-center gap-2 p-4 overflow-x-auto">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all ${idx === currentIndex ? 'border-[#2DD4BF] scale-110' : 'border-transparent opacity-60 hover:opacity-100'
                }`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// Detail View Modal
function DetailModal({ listing, images, onClose }: { listing: BodimListing, images: string[], onClose: () => void }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [liked, setLiked] = useState(false);

  const handleCall = () => {
    window.location.href = `tel:${listing.contact}`;
  };

  const handleWhatsApp = () => {
    const message = `Hi, I'm interested in your listing "${listing.description?.slice(0, 50)}..." on ANEX HUB.`;
    const phone = listing.contact.replace(/\D/g, '');
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: 'Check out this listing on ANEX HUB',
        text: `${getCurrencySymbol(listing.currency || 'LKR')} ${listing.price?.toLocaleString()}/month - ${listing.location}`,
        url: window.location.href,
      });
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Posted today';
    if (diffDays === 1) return 'Posted yesterday';
    if (diffDays < 7) return `Posted ${diffDays} days ago`;
    return `Posted on ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 w-full max-w-2xl max-h-[90vh] rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-[#2DD4BF] to-[#38BDF8] rounded-lg flex items-center justify-center">
              <HomeIcon className="h-4 w-4 text-white" />
            </div>
            <span className="font-semibold text-[#0B1C2D] dark:text-white">Listing Details</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLiked(!liked)}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${liked ? 'bg-red-100 dark:bg-red-900/30' : 'bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600'
                }`}
            >
              <Heart className={`h-5 w-5 ${liked ? 'text-red-500 fill-red-500' : 'text-gray-500 dark:text-gray-400'}`} />
            </button>
            <button
              onClick={handleShare}
              className="w-9 h-9 rounded-full bg-gray-100 dark:bg-slate-700 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors"
            >
              <Share2 className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            </button>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-gray-100 dark:bg-slate-700 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors"
            >
              <X className="h-5 w-5 text-gray-600 dark:text-gray-300" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Image Gallery */}
          {images.length > 0 ? (
            <div className="relative">
              <div className="aspect-video bg-gray-100 dark:bg-slate-700 overflow-hidden">
                <img
                  src={images[currentImageIndex]}
                  alt="Property"
                  className="w-full h-full object-cover"
                />
              </div>
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="h-6 w-6 text-white" />
                  </button>
                  <button
                    onClick={() => setCurrentImageIndex((prev) => (prev + 1) % images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="h-6 w-6 text-white" />
                  </button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {images.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentImageIndex(idx)}
                        className={`w-2 h-2 rounded-full transition-all ${idx === currentImageIndex ? 'bg-white w-6' : 'bg-white/50 hover:bg-white/80'
                          }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="aspect-video bg-gradient-to-br from-[#0B1C2D] to-[#0f2942] flex items-center justify-center">
              <HomeIcon className="h-20 w-20 text-[#38BDF8]" />
            </div>
          )}

          {/* Details */}
          <div className="p-5">
            {/* Price Badge */}
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-[#2DD4BF] to-[#38BDF8] text-[#0B1C2D] px-4 py-2 rounded-xl font-bold text-xl mb-4">
              <Sparkles className="h-5 w-5" />
              {getCurrencySymbol(listing.currency || 'LKR')} {listing.price?.toLocaleString()}
              <span className="text-sm font-normal opacity-80">/ month</span>
            </div>

            {/* Location */}
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#38BDF8]/10 flex items-center justify-center flex-shrink-0">
                <MapPin className="h-5 w-5 text-[#38BDF8]" />
              </div>
              <div>
                <p className="font-semibold text-[#0B1C2D] dark:text-white">{listing.location}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Sri Lanka</p>
              </div>
            </div>

            {/* Contact */}
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#2DD4BF]/10 flex items-center justify-center flex-shrink-0">
                <Phone className="h-5 w-5 text-[#2DD4BF]" />
              </div>
              <div>
                <p className="font-semibold text-[#0B1C2D] dark:text-white">{listing.contact}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Contact Number</p>
              </div>
            </div>

            {/* Posted Date */}
            <div className="flex items-start gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-slate-700 flex items-center justify-center flex-shrink-0">
                <Calendar className="h-5 w-5 text-gray-500 dark:text-gray-400" />
              </div>
              <div>
                <p className="font-semibold text-[#0B1C2D] dark:text-white">{formatDate(listing.postedAt)}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Listing Date</p>
              </div>
            </div>

            {/* Description */}
            {listing.description && (
              <div className="mb-5">
                <h4 className="font-semibold text-[#0B1C2D] dark:text-white mb-2">Description</h4>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{listing.description}</p>
              </div>
            )}

            {/* Additional Info Tags */}
            {listing.additionalInfo && (
              <div className="mb-5">
                <h4 className="font-semibold text-[#0B1C2D] dark:text-white mb-3">Amenities & Features</h4>
                <div className="flex flex-wrap gap-2">
                  {listing.additionalInfo.split(',').map((info, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center px-3 py-1.5 bg-gradient-to-r from-[#38BDF8]/10 to-[#2DD4BF]/10 text-[#0B1C2D] dark:text-white text-sm rounded-full border border-[#38BDF8]/20"
                    >
                      ✓ {info.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50">
          <div className="flex gap-3">
            <Button
              onClick={handleWhatsApp}
              className="flex-1 bg-[#25D366] hover:bg-[#20bd5a] text-white font-semibold h-12"
            >
              <MessageCircle className="h-5 w-5 mr-2" />
              WhatsApp
            </Button>
            <Button
              onClick={handleCall}
              className="flex-1 bg-gradient-to-r from-[#2DD4BF] to-[#38BDF8] hover:from-[#25b3a0] hover:to-[#2ba8e0] text-[#0B1C2D] font-semibold h-12"
            >
              <Phone className="h-5 w-5 mr-2" />
              Call Now
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ListingCard({ listing, onDelete }: ListingCardProps) {
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [detailOpen, setDetailOpen] = useState(false);
  const images = getListingImages(listing);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handleCall = () => {
    window.location.href = `tel:${listing.contact}`;
  };

  const handleImageClick = (index: number) => {
    setViewerIndex(index);
    setViewerOpen(true);
  };

  return (
    <>
      <Card className="bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 hover:shadow-xl dark:hover:shadow-slate-900/50 transition-all duration-300 overflow-hidden group hover:-translate-y-1">
        {/* Image Grid */}
        <div className="relative">
          <ImageGrid images={images} onImageClick={handleImageClick} />

          {/* Overlay Actions */}
          <div className="absolute top-3 right-3 flex gap-2">
            {onDelete && (
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(listing.id); }}
                className="w-9 h-9 rounded-full bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-900/30 text-gray-500 hover:text-red-500 transition-colors shadow-lg"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Price Badge */}
          <div className="absolute bottom-3 left-3">
            <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm px-4 py-2 rounded-xl shadow-lg">
              <span className="text-[#38BDF8] font-bold text-lg">
                {getCurrencySymbol(listing.currency || 'LKR')} {listing.price?.toLocaleString()}
              </span>
              <span className="text-gray-500 dark:text-gray-400 text-sm">/mo</span>
            </div>
          </div>
        </div>

        {/* Content - Clickable for Detail View */}
        <div
          className="cursor-pointer"
          onClick={() => setDetailOpen(true)}
        >
          <CardHeader className="pb-2 pt-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                {/* Location */}
                <CardTitle className="text-lg font-bold text-[#0B1C2D] dark:text-white flex items-center gap-2 truncate">
                  <MapPin className="h-4 w-4 text-[#38BDF8] flex-shrink-0" />
                  {listing.location}
                </CardTitle>

                {/* Contact */}
                <div className="flex items-center gap-1.5 mt-1.5 text-gray-500 dark:text-gray-400">
                  <Phone className="h-3.5 w-3.5 text-[#2DD4BF]" />
                  <span className="text-sm">{listing.contact}</span>
                </div>
              </div>

              {/* View Button */}
              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#38BDF8]/10 text-[#38BDF8] text-sm font-medium hover:bg-[#38BDF8]/20 transition-colors">
                <Eye className="h-4 w-4" />
                View
              </button>
            </div>
          </CardHeader>

          <CardContent className="pb-3">
            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed line-clamp-2">
              {listing.description}
            </p>

            {/* Tags */}
            {listing.additionalInfo && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {listing.additionalInfo.split(',').slice(0, 3).map((info, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center px-2.5 py-1 bg-gradient-to-r from-[#38BDF8]/10 to-[#2DD4BF]/10 text-[#0B1C2D] dark:text-white text-xs rounded-full border border-[#38BDF8]/20"
                  >
                    {info.trim()}
                  </span>
                ))}
                {listing.additionalInfo.split(',').length > 3 && (
                  <span className="inline-flex items-center px-2.5 py-1 bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-gray-400 text-xs rounded-full">
                    +{listing.additionalInfo.split(',').length - 3} more
                  </span>
                )}
              </div>
            )}
          </CardContent>
        </div>

        {/* Footer */}
        <CardFooter className="pt-3 pb-4 border-t border-gray-100 dark:border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-gray-400 dark:text-gray-500">
            <Clock className="h-3.5 w-3.5" />
            {formatDate(listing.postedAt)}
          </div>
          <div className="flex gap-2">
            <Button
              onClick={(e) => { e.stopPropagation(); handleCall(); }}
              size="sm"
              className="bg-gradient-to-r from-[#2DD4BF] to-[#38BDF8] hover:from-[#25b3a0] hover:to-[#2ba8e0] text-[#0B1C2D] font-semibold shadow-lg shadow-[#2DD4BF]/20 hover:shadow-[#2DD4BF]/40 transition-all"
            >
              <Phone className="h-4 w-4 mr-1.5" />
              Contact
            </Button>
          </div>
        </CardFooter>
      </Card>

      {/* Fullscreen Image Viewer */}
      {viewerOpen && images.length > 0 && (
        <ImageViewer
          images={images}
          initialIndex={viewerIndex}
          onClose={() => setViewerOpen(false)}
        />
      )}

      {/* Detail Modal */}
      {detailOpen && (
        <DetailModal
          listing={listing}
          images={images}
          onClose={() => setDetailOpen(false)}
        />
      )}
    </>
  );
}