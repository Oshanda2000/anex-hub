import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { X, Mail, Lock, User, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface AuthModalProps {
    onClose: () => void;
}

type AuthMode = 'login' | 'register';

export function AuthModal({ onClose }: AuthModalProps) {
    const { login, register } = useAuth();
    const [mode, setMode] = useState<AuthMode>('login');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (mode === 'register') {
            if (!name.trim()) {
                setError('Please enter your name');
                setLoading(false);
                return;
            }
            if (password.length < 6) {
                setError('Password must be at least 6 characters');
                setLoading(false);
                return;
            }
            if (password !== confirmPassword) {
                setError('Passwords do not match');
                setLoading(false);
                return;
            }

            const result = register(name.trim(), email.trim(), password);
            if (result.success) {
                onClose();
            } else {
                setError(result.error || 'Registration failed');
            }
        } else {
            const result = login(email.trim(), password);
            if (result.success) {
                onClose();
            } else {
                setError(result.error || 'Login failed');
            }
        }

        setLoading(false);
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-md bg-white dark:bg-slate-800 shadow-2xl">
                <CardHeader className="border-b border-gray-100 dark:border-slate-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-xl text-[#0B1C2D] dark:text-white">
                                {mode === 'login' ? 'Welcome Back!' : 'Create Account'}
                            </CardTitle>
                            <CardDescription className="text-gray-500 dark:text-gray-400">
                                {mode === 'login'
                                    ? 'Sign in to your ANEX HUB account'
                                    : 'Join ANEX HUB to post and manage listings'}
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
                </CardHeader>
                <CardContent className="pt-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {mode === 'register' && (
                            <div>
                                <Label htmlFor="name" className="text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                    <User className="h-4 w-4 text-[#38BDF8]" />
                                    Full Name
                                </Label>
                                <Input
                                    id="name"
                                    type="text"
                                    placeholder="John Doe"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                    required
                                />
                            </div>
                        )}

                        <div>
                            <Label htmlFor="email" className="text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                <Mail className="h-4 w-4 text-[#38BDF8]" />
                                Email Address
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                required
                            />
                        </div>

                        <div>
                            <Label htmlFor="password" className="text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                <Lock className="h-4 w-4 text-[#38BDF8]" />
                                Password
                            </Label>
                            <div className="relative mt-1">
                                <Input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="pr-10 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>

                        {mode === 'register' && (
                            <div>
                                <Label htmlFor="confirmPassword" className="text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                    <Lock className="h-4 w-4 text-[#38BDF8]" />
                                    Confirm Password
                                </Label>
                                <Input
                                    id="confirmPassword"
                                    type="password"
                                    placeholder="••••••••"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                    required
                                />
                            </div>
                        )}

                        {error && (
                            <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm p-3 rounded-lg">
                                {error}
                            </div>
                        )}

                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-[#2DD4BF] to-[#38BDF8] hover:from-[#25b3a0] hover:to-[#2ba8e0] text-[#0B1C2D] font-bold h-11"
                        >
                            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
                        </Button>

                        <div className="text-center text-sm text-gray-500 dark:text-gray-400">
                            {mode === 'login' ? (
                                <>
                                    Don't have an account?{' '}
                                    <button
                                        type="button"
                                        onClick={() => { setMode('register'); setError(''); }}
                                        className="text-[#2DD4BF] hover:underline font-medium"
                                    >
                                        Sign up
                                    </button>
                                </>
                            ) : (
                                <>
                                    Already have an account?{' '}
                                    <button
                                        type="button"
                                        onClick={() => { setMode('login'); setError(''); }}
                                        className="text-[#2DD4BF] hover:underline font-medium"
                                    >
                                        Sign in
                                    </button>
                                </>
                            )}
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
