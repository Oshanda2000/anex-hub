import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { X, User, Mail, Phone, Lock, Save, LogOut, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface ProfileModalProps {
    onClose: () => void;
}

type TabType = 'profile' | 'password';

export function ProfileModal({ onClose }: ProfileModalProps) {
    const { user, updateProfile, changePassword, logout } = useAuth();
    const [activeTab, setActiveTab] = useState<TabType>('profile');

    // Profile fields
    const [name, setName] = useState(user?.name || '');
    const email = user?.email || '';
    const [phone, setPhone] = useState(user?.phone || '');

    // Password fields
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPasswords, setShowPasswords] = useState(false);

    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [loading, setLoading] = useState(false);

    const handleSaveProfile = () => {
        setLoading(true);
        setMessage(null);

        if (!name.trim()) {
            setMessage({ type: 'error', text: 'Name is required' });
            setLoading(false);
            return;
        }

        updateProfile({ name: name.trim(), phone: phone.trim() || undefined });
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
        setLoading(false);
    };

    const handleChangePassword = () => {
        setLoading(true);
        setMessage(null);

        if (!currentPassword) {
            setMessage({ type: 'error', text: 'Please enter your current password' });
            setLoading(false);
            return;
        }

        if (newPassword.length < 6) {
            setMessage({ type: 'error', text: 'New password must be at least 6 characters' });
            setLoading(false);
            return;
        }

        if (newPassword !== confirmPassword) {
            setMessage({ type: 'error', text: 'New passwords do not match' });
            setLoading(false);
            return;
        }

        const result = changePassword(currentPassword, newPassword);
        if (result.success) {
            setMessage({ type: 'success', text: 'Password changed successfully!' });
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } else {
            setMessage({ type: 'error', text: result.error || 'Failed to change password' });
        }

        setLoading(false);
    };

    const handleLogout = () => {
        logout();
        onClose();
    };

    const memberSince = user?.createdAt
        ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
        : '';

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-md bg-white dark:bg-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto">
                <CardHeader className="border-b border-gray-100 dark:border-slate-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-xl text-[#0B1C2D] dark:text-white">My Profile</CardTitle>
                            <CardDescription className="text-gray-500 dark:text-gray-400">
                                Manage your account settings
                            </CardDescription>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                        >
                            <X className="h-5 w-5" />
                        </Button>
                    </div>

                    {/* User Avatar */}
                    <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100 dark:border-slate-700">
                        <div className="w-14 h-14 bg-gradient-to-br from-[#2DD4BF] to-[#38BDF8] rounded-full flex items-center justify-center shadow-lg">
                            <span className="text-white font-bold text-xl">
                                {user?.name?.charAt(0).toUpperCase() || 'U'}
                            </span>
                        </div>
                        <div>
                            <p className="font-semibold text-[#0B1C2D] dark:text-white">{user?.name}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
                            <p className="text-xs text-gray-400 dark:text-gray-500">Member since {memberSince}</p>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="pt-4">
                    {/* Tabs */}
                    <div className="flex gap-2 mb-4">
                        <button
                            onClick={() => { setActiveTab('profile'); setMessage(null); }}
                            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'profile'
                                ? 'bg-[#2DD4BF]/20 text-[#0B1C2D] dark:text-white'
                                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-700'
                                }`}
                        >
                            <User className="h-4 w-4 inline mr-2" />
                            Profile
                        </button>
                        <button
                            onClick={() => { setActiveTab('password'); setMessage(null); }}
                            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'password'
                                ? 'bg-[#2DD4BF]/20 text-[#0B1C2D] dark:text-white'
                                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-700'
                                }`}
                        >
                            <Lock className="h-4 w-4 inline mr-2" />
                            Password
                        </button>
                    </div>

                    {/* Message */}
                    {message && (
                        <div className={`mb-4 p-3 rounded-lg text-sm flex items-center gap-2 ${message.type === 'success'
                            ? 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                            : 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                            }`}>
                            {message.type === 'success' && <CheckCircle className="h-4 w-4" />}
                            {message.text}
                        </div>
                    )}

                    {/* Profile Tab */}
                    {activeTab === 'profile' && (
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="profileName" className="text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                    <User className="h-4 w-4 text-[#38BDF8]" />
                                    Full Name
                                </Label>
                                <Input
                                    id="profileName"
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                />
                            </div>

                            <div>
                                <Label htmlFor="profileEmail" className="text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                    <Mail className="h-4 w-4 text-[#38BDF8]" />
                                    Email Address
                                </Label>
                                <Input
                                    id="profileEmail"
                                    type="email"
                                    value={email}
                                    disabled
                                    className="mt-1 bg-gray-100 dark:bg-slate-600 cursor-not-allowed"
                                />
                                <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
                            </div>

                            <div>
                                <Label htmlFor="profilePhone" className="text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                    <Phone className="h-4 w-4 text-[#38BDF8]" />
                                    Phone Number (Optional)
                                </Label>
                                <Input
                                    id="profilePhone"
                                    type="tel"
                                    placeholder="+94 77 123 4567"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                />
                            </div>

                            <Button
                                onClick={handleSaveProfile}
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-[#2DD4BF] to-[#38BDF8] hover:from-[#25b3a0] hover:to-[#2ba8e0] text-[#0B1C2D] font-bold"
                            >
                                <Save className="h-4 w-4 mr-2" />
                                {loading ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </div>
                    )}

                    {/* Password Tab */}
                    {activeTab === 'password' && (
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="currentPassword" className="text-gray-700 dark:text-gray-300">
                                    Current Password
                                </Label>
                                <div className="relative mt-1">
                                    <Input
                                        id="currentPassword"
                                        type={showPasswords ? 'text' : 'password'}
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        className="pr-10 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPasswords(!showPasswords)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    >
                                        {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="newPassword" className="text-gray-700 dark:text-gray-300">
                                    New Password
                                </Label>
                                <Input
                                    id="newPassword"
                                    type={showPasswords ? 'text' : 'password'}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                />
                            </div>

                            <div>
                                <Label htmlFor="confirmNewPassword" className="text-gray-700 dark:text-gray-300">
                                    Confirm New Password
                                </Label>
                                <Input
                                    id="confirmNewPassword"
                                    type={showPasswords ? 'text' : 'password'}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                />
                            </div>

                            <Button
                                onClick={handleChangePassword}
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-[#2DD4BF] to-[#38BDF8] hover:from-[#25b3a0] hover:to-[#2ba8e0] text-[#0B1C2D] font-bold"
                            >
                                <Lock className="h-4 w-4 mr-2" />
                                {loading ? 'Changing...' : 'Change Password'}
                            </Button>
                        </div>
                    )}

                    {/* Logout Button */}
                    <div className="mt-6 pt-4 border-t border-gray-100 dark:border-slate-700">
                        <Button
                            onClick={handleLogout}
                            variant="outline"
                            className="w-full border-red-300 text-red-500 hover:bg-red-50 dark:border-red-700 dark:hover:bg-red-900/20"
                        >
                            <LogOut className="h-4 w-4 mr-2" />
                            Sign Out
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
