import { useState, useRef } from 'react';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { X, XCircle, Send, Plus, ImagePlus, ChevronDown, MapPin, Phone } from 'lucide-react';
import { saveListing, CURRENCIES } from '../utils/localStorage';

interface PostFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
const MAX_IMAGES = 5;
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export function PostForm({ onClose, onSuccess }: PostFormProps) {
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('LKR'); // Default to Sri Lankan Rupee
  const [location, setLocation] = useState('');
  const [contact, setContact] = useState('');
  const [description, setDescription] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [imageError, setImageError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    setImageError('');

    if (!files || files.length === 0) return;

    const remainingSlots = MAX_IMAGES - images.length;
    if (remainingSlots <= 0) {
      setImageError(`Maximum ${MAX_IMAGES} images allowed`);
      return;
    }

    const filesToProcess = Array.from(files).slice(0, remainingSlots);

    filesToProcess.forEach((file) => {
      // Validate file type
      if (!ALLOWED_TYPES.includes(file.type)) {
        setImageError('Please upload valid images (JPEG, PNG, or WebP)');
        return;
      }

      // Validate file size
      if (file.size > MAX_FILE_SIZE) {
        setImageError('Each image must be smaller than 2MB');
        return;
      }

      // Convert to Base64
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages((prev) => {
          if (prev.length >= MAX_IMAGES) return prev;
          return [...prev, reader.result as string];
        });
      };
      reader.onerror = () => {
        setImageError('Failed to process image');
      };
      reader.readAsDataURL(file);
    });

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImageError('');
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!price || Number(price) <= 0) {
      newErrors.price = 'Please enter a valid price';
    }
    if (!location.trim()) {
      newErrors.location = 'Location is required';
    }
    if (!contact.trim()) {
      newErrors.contact = 'Contact number is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    saveListing({
      price: Number(price),
      currency,
      location: location.trim(),
      contact: contact.trim(),
      description: description.trim() || 'No description provided',
      additionalInfo: additionalInfo.trim() || undefined,
      images: images.length > 0 ? images : undefined,
    });

    onSuccess();
    onClose();
  };

  const selectedCurrency = CURRENCIES.find(c => c.code === currency);

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
      <Card className="w-full max-w-lg bg-white shadow-xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl text-[#0B1C2D]">Post New Listing</CardTitle>
              <CardDescription className="text-gray-500">
                Share your annex or room on ANEX HUB
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Multi-Image Upload */}
            <div>
              <Label className="text-gray-700">
                Photos (optional, max {MAX_IMAGES})
              </Label>
              <div className="mt-2">
                {/* Image Preview Grid */}
                {images.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    {images.map((img, index) => (
                      <div key={index} className="relative aspect-square group">
                        <img
                          src={img}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-full object-cover rounded-lg border border-gray-200"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveImage(index)}
                          className="absolute top-1 right-1 h-6 w-6 bg-black/50 hover:bg-black/70 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                        {index === 0 && (
                          <span className="absolute bottom-1 left-1 bg-[#2DD4BF] text-[#0B1C2D] text-[10px] px-1.5 py-0.5 rounded font-medium">
                            Cover
                          </span>
                        )}
                      </div>
                    ))}

                    {/* Add More Images Button */}
                    {images.length < MAX_IMAGES && (
                      <label
                        htmlFor="image-upload"
                        className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-[#2DD4BF] hover:bg-[#2DD4BF]/5 transition-colors"
                      >
                        <Plus className="h-6 w-6 text-gray-400" />
                        <span className="text-xs text-gray-500 mt-1">Add</span>
                      </label>
                    )}
                  </div>
                )}

                {/* Empty State Upload Area */}
                {images.length === 0 && (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-[#2DD4BF] hover:bg-[#2DD4BF]/5 transition-colors cursor-pointer">
                    <label htmlFor="image-upload" className="cursor-pointer">
                      <div className="flex flex-col items-center gap-2">
                        <div className="bg-gray-100 p-3 rounded-full">
                          <ImagePlus className="h-6 w-6 text-gray-400" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">
                            Click to upload images
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Up to {MAX_IMAGES} images • JPEG, PNG, or WebP (max 2MB each)
                          </p>
                        </div>
                      </div>
                    </label>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handleImageChange}
                  multiple
                  className="hidden"
                  id="image-upload"
                />

                {/* Image Count Indicator */}
                {images.length > 0 && (
                  <p className="text-xs text-gray-500 mt-2">
                    {images.length} of {MAX_IMAGES} images uploaded
                  </p>
                )}

                {imageError && (
                  <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                    <XCircle className="h-3 w-3" />
                    {imageError}
                  </p>
                )}
              </div>
            </div>

            {/* Price with Currency Selector */}
            <div>
              <Label htmlFor="price" className="text-gray-700">
                Price per month *
              </Label>
              <div className="flex gap-2 mt-1">
                {/* Currency Dropdown */}
                <div className="relative">
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="appearance-none h-10 pl-3 pr-8 rounded-md border border-gray-200 bg-slate-50 text-sm font-medium text-[#0B1C2D] focus:border-[#2DD4BF] focus:ring-1 focus:ring-[#2DD4BF] focus:outline-none cursor-pointer"
                  >
                    {CURRENCIES.map((curr) => (
                      <option key={curr.code} value={curr.code}>
                        {curr.symbol} {curr.code}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                </div>

                {/* Price Input */}
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#38BDF8] font-medium">
                    {selectedCurrency?.symbol}
                  </span>
                  <Input
                    id="price"
                    type="number"
                    placeholder="25000"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className={`pl-10 ${errors.price ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-[#2DD4BF]'}`}
                  />
                </div>
              </div>
              {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price}</p>}
            </div>

            {/* Location Input */}
            <div>
              <Label htmlFor="location" className="text-gray-700 flex items-center gap-1">
                <MapPin className="h-4 w-4 text-[#38BDF8]" />
                Location *
              </Label>
              <Input
                id="location"
                type="text"
                placeholder="e.g., Malabe, Sri Lanka"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className={`mt-1 ${errors.location ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-[#2DD4BF]'}`}
              />
              {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location}</p>}
            </div>

            {/* Contact Number */}
            <div>
              <Label htmlFor="contact" className="text-gray-700 flex items-center gap-1">
                <Phone className="h-4 w-4 text-[#38BDF8]" />
                Contact Number *
              </Label>
              <Input
                id="contact"
                type="tel"
                placeholder="e.g., +94 77 123 4567"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                className={`mt-1 ${errors.contact ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-[#2DD4BF]'}`}
              />
              {errors.contact && <p className="text-red-500 text-xs mt-1">{errors.contact}</p>}
            </div>

            <div>
              <Label htmlFor="description" className="text-gray-700">
                Description
              </Label>
              <Textarea
                id="description"
                placeholder="Describe your space, amenities, house rules..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="mt-1 border-gray-200 focus:border-[#2DD4BF] resize-none"
              />
            </div>

            <div>
              <Label htmlFor="additionalInfo" className="text-gray-700">
                Additional Info (optional)
              </Label>
              <Input
                id="additionalInfo"
                type="text"
                placeholder="e.g., Furnished, WiFi, No pets (comma separated)"
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                className="mt-1 border-gray-200 focus:border-[#2DD4BF]"
              />
              <p className="text-gray-400 text-xs mt-1">Separate items with commas</p>
            </div>

            <div className="pt-4 space-y-3">
              {/* Primary Submit Button */}
              <Button
                type="submit"
                className="w-full bg-[#2DD4BF] hover:bg-[#25b3a0] text-[#0B1C2D] h-12 text-base font-semibold"
              >
                <Send className="h-5 w-5 mr-2" />
                Submit Listing
              </Button>

              {/* Cancel Button */}
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="w-full border-[#0B1C2D] text-[#0B1C2D] hover:bg-[#0B1C2D]/5 h-10"
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}