'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAppStore, type Income, type Expense, type SavingsGoal, type Bill, type AISuggestion, type User } from '@/store/app-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  Wallet, TrendingDown, Target, BellRing, FileText, LogOut, Menu, X, 
  Plus, Pencil, Trash2, Download, AlertTriangle, CheckCircle, Info, 
  Lightbulb, DollarSign, PiggyBank, CreditCard, BarChart3, Home,
  ShoppingCart, Car, Utensils, Film, Zap, Droplet, Wifi, Heart,
  ChevronRight, Calendar, IndianRupee
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { format, isAfter, isBefore, differenceInDays } from 'date-fns';
import { toast } from '@/hooks/use-toast';
import { Toaster } from '@/components/ui/toaster';

// Category configuration with colors and icons
const CATEGORIES = [
  { name: 'Food', color: '#f97316', icon: Utensils },
  { name: 'Transport', color: '#3b82f6', icon: Car },
  { name: 'Shopping', color: '#ec4899', icon: ShoppingCart },
  { name: 'Entertainment', color: '#8b5cf6', icon: Film },
  { name: 'Bills', color: '#ef4444', icon: Zap },
  { name: 'Health', color: '#10b981', icon: Heart },
  { name: 'Education', color: '#06b6d4', icon: FileText },
  { name: 'Other', color: '#6b7280', icon: DollarSign },
];

const COLORS = CATEGORIES.map(c => c.color);

// Login Page Component
function LoginPage({ onSwitchToRegister }: { onSwitchToRegister: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const setUser = useAppStore((s) => s.setUser);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        toast({ title: 'Welcome back!', description: `Logged in as ${data.user.name}` });
      } else {
        toast({ title: 'Error', description: data.error, variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to login', variant: 'destructive' });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <Card className="w-full max-w-md border-0 shadow-2xl bg-white/10 backdrop-blur-xl">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
            <Wallet className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-white">Smart Money Manager</CardTitle>
          <CardDescription className="text-gray-300">AI-Powered Personal Finance</CardDescription>
        </CardHeader>
        <form onSubmit={handleLogin}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-200">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400 focus:border-purple-500"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-200">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400 focus:border-purple-500"
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
            <p className="text-sm text-gray-300 text-center">
              Don&apos;t have an account?{' '}
              <button type="button" onClick={onSwitchToRegister} className="text-purple-400 hover:text-purple-300 font-medium">
                Register
              </button>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

// Register Page Component
function RegisterPage({ onSwitchToLogin }: { onSwitchToLogin: () => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const setUser = useAppStore((s) => s.setUser);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast({ title: 'Error', description: 'Passwords do not match', variant: 'destructive' });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        toast({ title: 'Welcome!', description: 'Account created successfully' });
      } else {
        toast({ title: 'Error', description: data.error, variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to register', variant: 'destructive' });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <Card className="w-full max-w-md border-0 shadow-2xl bg-white/10 backdrop-blur-xl">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
            <Wallet className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-white">Create Account</CardTitle>
          <CardDescription className="text-gray-300">Start managing your finances smarter</CardDescription>
        </CardHeader>
        <form onSubmit={handleRegister}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-gray-200">Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400 focus:border-purple-500"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-200">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400 focus:border-purple-500"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-200">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Create a password (min 6 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400 focus:border-purple-500"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-gray-200">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400 focus:border-purple-500"
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700" disabled={loading}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </Button>
            <p className="text-sm text-gray-300 text-center">
              Already have an account?{' '}
              <button type="button" onClick={onSwitchToLogin} className="text-purple-400 hover:text-purple-300 font-medium">
                Sign In
              </button>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

// Sidebar Component
function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const currentPage = useAppStore((s) => s.currentPage);
  const setCurrentPage = useAppStore((s) => s.setCurrentPage);
  const user = useAppStore((s) => s.user);
  const setUser = useAppStore((s) => s.setUser);
  const setLoading = useAppStore((s) => s.setLoading);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setLoading(true);
    onClose();
  };

  const navItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: Home },
    { id: 'incomes' as const, label: 'Income', icon: DollarSign },
    { id: 'expenses' as const, label: 'Expenses', icon: TrendingDown },
    { id: 'goals' as const, label: 'Savings Goals', icon: Target },
    { id: 'bills' as const, label: 'Bill Reminders', icon: BellRing },
    { id: 'reports' as const, label: 'Reports', icon: FileText },
  ];

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />
      )}
      <aside className={`
        fixed top-0 left-0 h-full w-72 bg-gradient-to-b from-slate-900 to-slate-800 z-50 transform transition-transform duration-300 flex flex-col
        lg:translate-x-0 lg:static lg:z-auto
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 flex-1 overflow-y-auto overflow-x-hidden">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <Wallet className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl text-white">Smart Money</span>
            </div>
            <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-white">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="mb-6 p-3 bg-white/5 rounded-xl">
            <p className="text-sm text-gray-400">Welcome back,</p>
            <p className="text-white font-medium truncate">{user?.name}</p>
          </div>

          <nav className="space-y-2 pb-6">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => { setCurrentPage(item.id); onClose(); }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                    ${isActive 
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg' 
                      : 'text-gray-300 hover:bg-white/10 hover:text-white'
                    }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                  {isActive && <ChevronRight className="w-4 h-4 ml-auto" />}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6 mt-auto border-t border-slate-700/50">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-300 hover:bg-red-500/20 hover:text-red-400 transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

// Dashboard Page
function DashboardPage() {
  const expenses = useAppStore((s) => s.expenses);
  const incomes = useAppStore((s) => s.incomes);
  const goals = useAppStore((s) => s.goals);
  const bills = useAppStore((s) => s.bills);
  const suggestions = useAppStore((s) => s.suggestions);

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalIncomes = incomes.reduce((sum, i) => sum + i.amount, 0);
  const totalSavings = goals.reduce((sum, g) => sum + g.savedAmount, 0);
  const totalSavingsTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
  const savingsProgress = totalSavingsTarget > 0 ? (totalSavings / totalSavingsTarget) * 100 : 0;

  // Category data for pie chart
  const categoryMap = new Map<string, number>();
  expenses.forEach(exp => {
    const current = categoryMap.get(exp.category) || 0;
    categoryMap.set(exp.category, current + exp.amount);
  });

  const pieData = Array.from(categoryMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  // Monthly data for bar chart
  const now = new Date();
  const monthlyData: { month: string; amount: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
    
    const monthExpenses = expenses.filter(exp => {
      const date = new Date(exp.date);
      return date >= monthStart && date <= monthEnd;
    });

    const monthTotal = monthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    monthlyData.push({
      month: format(monthStart, 'MMM'),
      amount: monthTotal,
    });
  }

  // Upcoming/overdue bills
  const today = new Date();
  const upcomingBills = bills.filter(b => {
    const dueDate = new Date(b.dueDate);
    const days = differenceInDays(dueDate, today);
    return days >= 0 && days <= 7 && b.status !== 'paid';
  });
  const overdueBills = bills.filter(b => {
    const dueDate = new Date(b.dueDate);
    return isBefore(dueDate, today) && b.status !== 'paid';
  });

  const getIcon = (type: string) => {
    switch (type) {
      case 'warning': return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case 'success': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'tip': return <Lightbulb className="w-5 h-5 text-blue-500" />;
      default: return <Info className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400">Overview of your financial health</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-lg">
          <CardHeader className="pb-2">
            <CardDescription className="text-purple-100">Total Balance</CardDescription>
            <CardTitle className="text-3xl font-bold flex items-center gap-2">
              <IndianRupee className="w-6 h-6" />
              {(totalIncomes - totalExpenses).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-purple-100 text-sm">Total income minus expenses</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-rose-500 to-pink-600 text-white border-0 shadow-lg">
          <CardHeader className="pb-2">
            <CardDescription className="text-rose-100">Total Expenses</CardDescription>
            <CardTitle className="text-3xl font-bold flex items-center gap-2">
              <TrendingDown className="w-6 h-6" />
              ₹{totalExpenses.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-rose-100 text-sm">{expenses.length} transactions recorded</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-0 shadow-lg">
          <CardHeader className="pb-2">
            <CardDescription className="text-emerald-100">Savings Progress</CardDescription>
            <CardTitle className="text-3xl font-bold flex items-center gap-2">
              <Target className="w-6 h-6" />
              {savingsProgress.toFixed(0)}%
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={savingsProgress} className="h-2 bg-white/30" />
            <p className="text-emerald-100 text-sm mt-2">
              ₹{totalSavings.toLocaleString('en-IN')} of ₹{totalSavingsTarget.toLocaleString('en-IN')}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="w-5 h-5 text-purple-500" />
              Spending by Category
            </CardTitle>
            <CardDescription>Distribution of your expenses</CardDescription>
          </CardHeader>
          <CardContent>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {pieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-gray-400">
                <div className="text-center">
                  <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No expense data yet</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Monthly Trends */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-purple-500" />
              Monthly Trends
            </CardTitle>
            <CardDescription>Your spending over the last 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`} />
                <Bar dataKey="amount" fill="url(#colorGradient)" radius={[4, 4, 0, 0]} />
                <defs>
                  <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#ec4899" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* AI Suggestions & Bills Alert */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Suggestions */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-purple-500" />
              AI Financial Insights
            </CardTitle>
            <CardDescription>Smart recommendations based on your spending</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 max-h-80 overflow-y-auto">
            {suggestions.length > 0 ? (
              suggestions.map((suggestion, index) => (
                <Alert key={index} className={`border-l-4 ${
                  suggestion.type === 'warning' ? 'border-l-amber-500 bg-amber-50' :
                  suggestion.type === 'success' ? 'border-l-green-500 bg-green-50' :
                  suggestion.type === 'tip' ? 'border-l-blue-500 bg-blue-50' :
                  'border-l-gray-500 bg-gray-50'
                }`}>
                  <div className="flex items-start gap-3">
                    {getIcon(suggestion.type)}
                    <div>
                      <AlertTitle className="font-semibold">{suggestion.title}</AlertTitle>
                      <AlertDescription className="text-sm">{suggestion.message}</AlertDescription>
                      {suggestion.potentialSavings && (
                        <p className="text-xs text-green-600 mt-1 font-medium">
                          Potential savings: ₹{suggestion.potentialSavings.toFixed(0)}
                        </p>
                      )}
                    </div>
                  </div>
                </Alert>
              ))
            ) : (
              <div className="text-center text-gray-400 py-8">
                <Lightbulb className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Add expenses to get AI insights</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Bills Alert */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BellRing className="w-5 h-5 text-purple-500" />
              Bills & Reminders
            </CardTitle>
            <CardDescription>Upcoming and overdue payments</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 max-h-80 overflow-y-auto">
            {overdueBills.length > 0 && (
              <Alert variant="destructive" className="border-l-4">
                <AlertTriangle className="w-4 h-4" />
                <AlertTitle>Overdue Bills!</AlertTitle>
                <AlertDescription>
                  You have {overdueBills.length} overdue bill(s). Pay immediately to avoid late fees.
                </AlertDescription>
              </Alert>
            )}
            
            {upcomingBills.length > 0 || overdueBills.length > 0 ? (
              [...overdueBills, ...upcomingBills].map((bill) => (
                <div key={bill.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      overdueBills.includes(bill) ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'
                    }`}>
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{bill.name}</p>
                      <p className="text-sm text-gray-500">Due: {format(new Date(bill.dueDate), 'dd MMM yyyy')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900 dark:text-white">₹{bill.amount.toLocaleString('en-IN')}</p>
                    <Badge variant={overdueBills.includes(bill) ? 'destructive' : 'secondary'}>
                      {overdueBills.includes(bill) ? 'Overdue' : 'Upcoming'}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-400 py-8">
                <BellRing className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No upcoming bills</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Expenses Page
function ExpensesPage() {
  const expenses = useAppStore((s) => s.expenses);
  const setExpenses = useAppStore((s) => s.setExpenses);
  const addExpense = useAppStore((s) => s.addExpense);
  const updateExpense = useAppStore((s) => s.updateExpense);
  const deleteExpense = useAppStore((s) => s.deleteExpense);
  
  const [showDialog, setShowDialog] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setAmount('');
    setCategory('');
    setDescription('');
    setDate(format(new Date(), 'yyyy-MM-dd'));
    setEditingExpense(null);
  };

  const handleOpen = (expense?: Expense) => {
    if (expense) {
      setEditingExpense(expense);
      setAmount(expense.amount.toString());
      setCategory(expense.category);
      setDescription(expense.description || '');
      setDate(format(new Date(expense.date), 'yyyy-MM-dd'));
    } else {
      resetForm();
    }
    setShowDialog(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingExpense) {
        const res = await fetch('/api/expenses', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingExpense.id,
            amount: parseFloat(amount),
            category,
            description,
            date,
          }),
        });
        const data = await res.json();
        if (res.ok) {
          updateExpense(data.expense);
          toast({ title: 'Success', description: 'Expense updated' });
        }
      } else {
        const res = await fetch('/api/expenses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: parseFloat(amount),
            category,
            description,
            date,
          }),
        });
        const data = await res.json();
        if (res.ok) {
          addExpense(data.expense);
          toast({ title: 'Success', description: 'Expense added' });
        }
      }
      setShowDialog(false);
      resetForm();
    } catch {
      toast({ title: 'Error', description: 'Failed to save expense', variant: 'destructive' });
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this expense?')) return;
    
    try {
      const res = await fetch(`/api/expenses?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        deleteExpense(id);
        toast({ title: 'Success', description: 'Expense deleted' });
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to delete expense', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Expenses</h1>
          <p className="text-gray-500 dark:text-gray-400">Track and manage your spending</p>
        </div>
        <Button onClick={() => handleOpen()} className="bg-gradient-to-r from-purple-600 to-pink-600">
          <Plus className="w-4 h-4 mr-2" /> Add Expense
        </Button>
      </div>

      <Card className="border-0 shadow-lg">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 dark:bg-gray-800">
                <TableHead>Date</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expenses.length > 0 ? (
                expenses.map((expense) => {
                  const cat = CATEGORIES.find(c => c.name === expense.category);
                  const Icon = cat?.icon || DollarSign;
                  return (
                    <TableRow key={expense.id}>
                      <TableCell>{format(new Date(expense.date), 'dd MMM yyyy')}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${cat?.color}20` }}>
                            <Icon className="w-4 h-4" style={{ color: cat?.color }} />
                          </div>
                          <Badge style={{ backgroundColor: `${cat?.color}20`, color: cat?.color }}>
                            {expense.category}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-gray-500">{expense.description || '-'}</TableCell>
                      <TableCell className="text-right font-semibold">₹{expense.amount.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => handleOpen(expense)}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(expense.id)} className="text-red-500 hover:text-red-700">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-gray-400">
                    <TrendingDown className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No expenses yet. Add your first expense!</p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingExpense ? 'Edit Expense' : 'Add New Expense'}</DialogTitle>
            <DialogDescription>
              {editingExpense ? 'Update the expense details' : 'Record a new expense'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Amount (₹)</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => {
                      const Icon = cat.icon;
                      return (
                        <SelectItem key={cat.name} value={cat.name}>
                          <div className="flex items-center gap-2">
                            <Icon className="w-4 h-4" style={{ color: cat.color }} />
                            {cat.name}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Description (Optional)</Label>
                <Input
                  placeholder="Add a note"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
              <Button type="submit" disabled={loading} className="bg-gradient-to-r from-purple-600 to-pink-600">
                {loading ? 'Saving...' : (editingExpense ? 'Update' : 'Add')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Savings Goals Page
function GoalsPage() {
  const goals = useAppStore((s) => s.goals);
  const addGoal = useAppStore((s) => s.addGoal);
  const updateGoal = useAppStore((s) => s.updateGoal);
  const deleteGoal = useAppStore((s) => s.deleteGoal);

  const [showDialog, setShowDialog] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setName('');
    setTargetAmount('');
    setSavedAmount('');
    setDeadline('');
    setEditingGoal(null);
  };

  const handleOpen = (goal?: SavingsGoal) => {
    if (goal) {
      setEditingGoal(goal);
      setName(goal.name);
      setTargetAmount(goal.targetAmount.toString());
      setSavedAmount(goal.savedAmount.toString());
      setDeadline(goal.deadline ? format(new Date(goal.deadline), 'yyyy-MM-dd') : '');
    } else {
      resetForm();
    }
    setShowDialog(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingGoal) {
        const res = await fetch('/api/goals', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingGoal.id,
            name,
            targetAmount: parseFloat(targetAmount),
            savedAmount: parseFloat(savedAmount) || 0,
            deadline: deadline || undefined,
          }),
        });
        const data = await res.json();
        if (res.ok) {
          updateGoal(data.goal);
          toast({ title: 'Success', description: 'Goal updated' });
        }
      } else {
        const res = await fetch('/api/goals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            targetAmount: parseFloat(targetAmount),
            savedAmount: parseFloat(savedAmount) || 0,
            deadline: deadline || undefined,
          }),
        });
        const data = await res.json();
        if (res.ok) {
          addGoal(data.goal);
          toast({ title: 'Success', description: 'Goal created' });
        }
      }
      setShowDialog(false);
      resetForm();
    } catch {
      toast({ title: 'Error', description: 'Failed to save goal', variant: 'destructive' });
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this goal?')) return;
    
    try {
      const res = await fetch(`/api/goals?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        deleteGoal(id);
        toast({ title: 'Success', description: 'Goal deleted' });
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to delete goal', variant: 'destructive' });
    }
  };

  const handleAddSavings = async (goal: SavingsGoal, amount: number) => {
    try {
      const newSavedAmount = goal.savedAmount + amount;
      const res = await fetch('/api/goals', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: goal.id,
          savedAmount: newSavedAmount,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        updateGoal(data.goal);
        toast({ title: 'Success', description: `Added ₹${amount} to ${goal.name}` });
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to update goal', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Savings Goals</h1>
          <p className="text-gray-500 dark:text-gray-400">Track your financial goals</p>
        </div>
        <Button onClick={() => handleOpen()} className="bg-gradient-to-r from-purple-600 to-pink-600">
          <Plus className="w-4 h-4 mr-2" /> Add Goal
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goals.length > 0 ? (
          goals.map((goal) => {
            const progress = (goal.savedAmount / goal.targetAmount) * 100;
            const remaining = goal.targetAmount - goal.savedAmount;
            const isCompleted = progress >= 100;

            return (
              <Card key={goal.id} className={`border-0 shadow-lg ${isCompleted ? 'bg-gradient-to-br from-green-50 to-emerald-50' : ''}`}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Target className={`w-5 h-5 ${isCompleted ? 'text-green-500' : 'text-purple-500'}`} />
                      {goal.name}
                    </CardTitle>
                    {isCompleted && (
                      <Badge className="bg-green-500">Completed!</Badge>
                    )}
                  </div>
                  {goal.deadline && (
                    <CardDescription className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      Target: {format(new Date(goal.deadline), 'dd MMM yyyy')}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-500">Progress</span>
                      <span className="font-medium">{progress.toFixed(0)}%</span>
                    </div>
                    <Progress value={Math.min(progress, 100)} className="h-3" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
                      <p className="text-xs text-gray-500">Saved</p>
                      <p className="font-bold text-green-600">₹{goal.savedAmount.toLocaleString('en-IN')}</p>
                    </div>
                    <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
                      <p className="text-xs text-gray-500">Target</p>
                      <p className="font-bold text-gray-900 dark:text-white">₹{goal.targetAmount.toLocaleString('en-IN')}</p>
                    </div>
                  </div>

                  {!isCompleted && (
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => handleAddSavings(goal, 500)}
                      >
                        +₹500
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => handleAddSavings(goal, 1000)}
                      >
                        +₹1000
                      </Button>
                    </div>
                  )}

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Remaining: <span className="font-medium text-gray-700 dark:text-gray-300">₹{remaining.toLocaleString('en-IN')}</span></span>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => handleOpen(goal)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(goal.id)} className="text-red-500">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        ) : (
          <div className="col-span-full text-center py-12 text-gray-400">
            <Target className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No savings goals yet. Create your first goal!</p>
          </div>
        )}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingGoal ? 'Edit Goal' : 'Create Savings Goal'}</DialogTitle>
            <DialogDescription>
              Set a target and track your progress
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Goal Name</Label>
                <Input
                  placeholder="e.g., Emergency Fund, Vacation"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Target Amount (₹)</Label>
                <Input
                  type="number"
                  placeholder="Your savings target"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Initial Savings (₹)</Label>
                <Input
                  type="number"
                  placeholder="Amount already saved"
                  value={savedAmount}
                  onChange={(e) => setSavedAmount(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Target Date (Optional)</Label>
                <Input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
              <Button type="submit" disabled={loading} className="bg-gradient-to-r from-purple-600 to-pink-600">
                {loading ? 'Saving...' : (editingGoal ? 'Update' : 'Create')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Bills Page
function BillsPage() {
  const bills = useAppStore((s) => s.bills);
  const addBill = useAppStore((s) => s.addBill);
  const updateBill = useAppStore((s) => s.updateBill);
  const deleteBill = useAppStore((s) => s.deleteBill);

  const [showDialog, setShowDialog] = useState(false);
  const [editingBill, setEditingBill] = useState<Bill | null>(null);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(false);

  const today = new Date();

  const resetForm = () => {
    setName('');
    setAmount('');
    setDueDate('');
    setCategory('');
    setEditingBill(null);
  };

  const handleOpen = (bill?: Bill) => {
    if (bill) {
      setEditingBill(bill);
      setName(bill.name);
      setAmount(bill.amount.toString());
      setDueDate(format(new Date(bill.dueDate), 'yyyy-MM-dd'));
      setCategory(bill.category || '');
    } else {
      resetForm();
    }
    setShowDialog(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingBill) {
        const res = await fetch('/api/bills', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingBill.id,
            name,
            amount: parseFloat(amount),
            dueDate,
            category: category || undefined,
          }),
        });
        const data = await res.json();
        if (res.ok) {
          updateBill(data.bill);
          toast({ title: 'Success', description: 'Bill updated' });
        }
      } else {
        const res = await fetch('/api/bills', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            amount: parseFloat(amount),
            dueDate,
            category: category || undefined,
          }),
        });
        const data = await res.json();
        if (res.ok) {
          addBill(data.bill);
          toast({ title: 'Success', description: 'Bill added' });
        }
      }
      setShowDialog(false);
      resetForm();
    } catch {
      toast({ title: 'Error', description: 'Failed to save bill', variant: 'destructive' });
    }
    setLoading(false);
  };

  const handleMarkPaid = async (bill: Bill) => {
    try {
      const res = await fetch('/api/bills', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: bill.id, status: 'paid' }),
      });
      const data = await res.json();
      if (res.ok) {
        updateBill(data.bill);
        toast({ title: 'Success', description: `${bill.name} marked as paid` });
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to update bill', variant: 'destructive' });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this bill?')) return;
    
    try {
      const res = await fetch(`/api/bills?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        deleteBill(id);
        toast({ title: 'Success', description: 'Bill deleted' });
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to delete bill', variant: 'destructive' });
    }
  };

  const upcomingBills = bills.filter(b => {
    const due = new Date(b.dueDate);
    return isAfter(due, today) && b.status !== 'paid';
  }).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const overdueBills = bills.filter(b => {
    const due = new Date(b.dueDate);
    return isBefore(due, today) && b.status !== 'paid';
  }).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const paidBills = bills.filter(b => b.status === 'paid');

  const getBillStatus = (bill: Bill) => {
    if (bill.status === 'paid') return { label: 'Paid', color: 'bg-green-500' };
    const due = new Date(bill.dueDate);
    if (isBefore(due, today)) return { label: 'Overdue', color: 'bg-red-500' };
    const days = differenceInDays(due, today);
    if (days <= 3) return { label: 'Due Soon', color: 'bg-amber-500' };
    return { label: 'Upcoming', color: 'bg-blue-500' };
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Bill Reminders</h1>
          <p className="text-gray-500 dark:text-gray-400">Never miss a payment</p>
        </div>
        <Button onClick={() => handleOpen()} className="bg-gradient-to-r from-purple-600 to-pink-600">
          <Plus className="w-4 h-4 mr-2" /> Add Bill
        </Button>
      </div>

      {/* Overdue Section */}
      {overdueBills.length > 0 && (
        <Card className="border-0 shadow-lg border-l-4 border-l-red-500">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              Overdue Bills ({overdueBills.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {overdueBills.map((bill) => (
              <div key={bill.id} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-red-100 dark:bg-red-900/40 rounded-full flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{bill.name}</p>
                    <p className="text-sm text-red-600">Due: {format(new Date(bill.dueDate), 'dd MMM yyyy')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <p className="font-bold text-gray-900 dark:text-white">₹{bill.amount.toLocaleString('en-IN')}</p>
                  <Button size="sm" onClick={() => handleMarkPaid(bill)} className="bg-green-600 hover:bg-green-700">
                    Pay Now
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Upcoming Section */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2">
            <BellRing className="w-5 h-5 text-purple-500" />
            Upcoming Bills ({upcomingBills.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {upcomingBills.length > 0 ? (
            upcomingBills.map((bill) => {
              const status = getBillStatus(bill);
              const days = differenceInDays(new Date(bill.dueDate), today);
              return (
                <div key={bill.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      days <= 3 ? 'bg-amber-100 dark:bg-amber-900/40' : 'bg-blue-100 dark:bg-blue-900/40'
                    }`}>
                      <CreditCard className={`w-5 h-5 ${days <= 3 ? 'text-amber-600' : 'text-blue-600'}`} />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{bill.name}</p>
                      <p className="text-sm text-gray-500">Due: {format(new Date(bill.dueDate), 'dd MMM yyyy')} ({days} days)</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="font-bold text-gray-900 dark:text-white">₹{bill.amount.toLocaleString('en-IN')}</p>
                    <Badge className={status.color}>{status.label}</Badge>
                    <Button variant="ghost" size="sm" onClick={() => handleOpen(bill)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(bill.id)} className="text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-center py-8 text-gray-400">No upcoming bills</p>
          )}
        </CardContent>
      </Card>

      {/* Paid Section */}
      {paidBills.length > 0 && (
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-green-600">
              <CheckCircle className="w-5 h-5" />
              Paid Bills ({paidBills.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {paidBills.map((bill) => (
              <div key={bill.id} className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg opacity-70">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 dark:bg-green-900/40 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white line-through">{bill.name}</p>
                    <p className="text-sm text-gray-500">Due: {format(new Date(bill.dueDate), 'dd MMM yyyy')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <p className="font-bold text-gray-900 dark:text-white">₹{bill.amount.toLocaleString('en-IN')}</p>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(bill.id)} className="text-red-500">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingBill ? 'Edit Bill' : 'Add New Bill'}</DialogTitle>
            <DialogDescription>
              Set up a payment reminder
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Bill Name</Label>
                <Input
                  placeholder="e.g., Electricity, Rent, Credit Card"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Amount (₹)</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Bill amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Due Date</Label>
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Category (Optional)</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Utilities">Utilities</SelectItem>
                    <SelectItem value="Rent">Rent</SelectItem>
                    <SelectItem value="Insurance">Insurance</SelectItem>
                    <SelectItem value="Subscription">Subscription</SelectItem>
                    <SelectItem value="Loan">Loan</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
              <Button type="submit" disabled={loading} className="bg-gradient-to-r from-purple-600 to-pink-600">
                {loading ? 'Saving...' : (editingBill ? 'Update' : 'Add')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Reports Page
function ReportsPage() {
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const user = useAppStore((s) => s.user);

  const generateReport = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/reports');
      const data = await res.json();
      setReport(data.report);
    } catch {
      toast({ title: 'Error', description: 'Failed to generate report', variant: 'destructive' });
    }
    setLoading(false);
  };

  const downloadReport = () => {
    if (!report) return;

    const reportText = `
SMART MONEY MANAGER - FINANCIAL REPORT
========================================
Generated: ${format(new Date(report.generatedAt), 'dd MMMM yyyy, hh:mm a')}
User: ${report.user.name} (${report.user.email})

========================================
SUMMARY
========================================
Total Expenses: ₹${report.summary.totalExpenses.toLocaleString('en-IN')}
Number of Transactions: ${report.summary.expenseCount}
Top Spending Category: ${report.summary.topCategory}
Highest Category Amount: ₹${report.summary.topCategoryAmount.toLocaleString('en-IN')}

========================================
CATEGORY BREAKDOWN
========================================
${report.categoryBreakdown.map((c: any) => 
  `${c.category}: ₹${c.total.toLocaleString('en-IN')} (${c.percentage.toFixed(1)}%)`
).join('\n')}

========================================
MONTHLY SPENDING (Last 6 Months)
========================================
${report.monthlyData.map((m: any) => 
  `${m.month}: ₹${m.total.toLocaleString('en-IN')}`
).join('\n')}

========================================
SAVINGS GOALS
========================================
${report.goalsSummary.length > 0 
  ? report.goalsSummary.map((g: any) => 
      `${g.name}: ₹${g.saved.toLocaleString('en-IN')} / ₹${g.target.toLocaleString('en-IN')} (${g.progress.toFixed(0)}%) - Remaining: ₹${g.remaining.toLocaleString('en-IN')}`
    ).join('\n')
  : 'No savings goals set'
}

========================================
RECENT EXPENSES
========================================
${report.recentExpenses.map((e: any) => 
  `${format(new Date(e.date), 'dd MMM yyyy')} | ${e.category} | ₹${e.amount.toLocaleString('en-IN')} | ${e.description || '-'}`
).join('\n')}

========================================
End of Report
========================================
`;

    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `financial-report-${format(new Date(), 'yyyy-MM-dd')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({ title: 'Success', description: 'Report downloaded successfully!' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Reports</h1>
          <p className="text-gray-500 dark:text-gray-400">Generate and download financial reports</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-purple-500" />
              Monthly Summary
            </CardTitle>
            <CardDescription>Generate a comprehensive financial summary</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-500 mb-4">
              This report includes expense summary, category breakdown, savings progress, and personalized insights.
            </p>
            <Button 
              onClick={generateReport} 
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600"
            >
              {loading ? 'Generating...' : 'Generate Report'}
            </Button>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg lg:col-span-2">
          <CardHeader>
            <CardTitle>Quick Stats</CardTitle>
          </CardHeader>
          <CardContent>
            {report ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                  <p className="text-2xl font-bold text-purple-600">₹{report.summary.totalExpenses.toLocaleString('en-IN')}</p>
                  <p className="text-sm text-gray-500">Total Expenses</p>
                </div>
                <div className="text-center p-4 bg-rose-50 dark:bg-rose-900/20 rounded-xl">
                  <p className="text-2xl font-bold text-rose-600">{report.summary.expenseCount}</p>
                  <p className="text-sm text-gray-500">Transactions</p>
                </div>
                <div className="text-center p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl">
                  <p className="text-2xl font-bold text-emerald-600">{report.goalsSummary.length}</p>
                  <p className="text-sm text-gray-500">Savings Goals</p>
                </div>
                <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                  <p className="text-2xl font-bold text-blue-600">{report.summary.topCategory}</p>
                  <p className="text-sm text-gray-500">Top Category</p>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Generate a report to see stats</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {report && (
        <>
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Report Preview</CardTitle>
                <Button onClick={downloadReport} className="bg-gradient-to-r from-purple-600 to-pink-600">
                  <Download className="w-4 h-4 mr-2" /> Download Report
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="summary">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="summary">Summary</TabsTrigger>
                  <TabsTrigger value="categories">Categories</TabsTrigger>
                  <TabsTrigger value="monthly">Monthly</TabsTrigger>
                  <TabsTrigger value="goals">Goals</TabsTrigger>
                </TabsList>
                <TabsContent value="summary" className="space-y-4 mt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <p className="text-sm text-gray-500">Total Expenses</p>
                      <p className="text-2xl font-bold">₹{report.summary.totalExpenses.toLocaleString('en-IN')}</p>
                    </div>
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <p className="text-sm text-gray-500">Number of Transactions</p>
                      <p className="text-2xl font-bold">{report.summary.expenseCount}</p>
                    </div>
                  </div>
                  <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <p className="text-sm text-gray-500 mb-2">Recent Expenses</p>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {report.recentExpenses.slice(0, 5).map((e: any, i: number) => (
                          <TableRow key={i}>
                            <TableCell>{format(new Date(e.date), 'dd MMM')}</TableCell>
                            <TableCell>{e.category}</TableCell>
                            <TableCell className="text-right">₹{e.amount.toLocaleString('en-IN')}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </TabsContent>
                <TabsContent value="categories" className="mt-4">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Category</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead className="text-right">Percentage</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {report.categoryBreakdown.map((c: any, i: number) => (
                        <TableRow key={i}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                              {c.category}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">₹{c.total.toLocaleString('en-IN')}</TableCell>
                          <TableCell className="text-right">{c.percentage.toFixed(1)}%</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TabsContent>
                <TabsContent value="monthly" className="mt-4">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={report.monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="month" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`} />
                      <Bar dataKey="total" fill="url(#colorGradient)" radius={[4, 4, 0, 0]} />
                      <defs>
                        <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#8b5cf6" />
                          <stop offset="100%" stopColor="#ec4899" />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                </TabsContent>
                <TabsContent value="goals" className="mt-4">
                  {report.goalsSummary.length > 0 ? (
                    <div className="space-y-4">
                      {report.goalsSummary.map((g: any, i: number) => (
                        <div key={i} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <p className="font-medium">{g.name}</p>
                            <Badge>{g.progress.toFixed(0)}%</Badge>
                          </div>
                          <Progress value={g.progress} className="h-2 mb-2" />
                          <div className="flex justify-between text-sm text-gray-500">
                            <span>Saved: ₹{g.saved.toLocaleString('en-IN')}</span>
                            <span>Target: ₹{g.target.toLocaleString('en-IN')}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center py-8 text-gray-400">No savings goals set</p>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

// Incomes Page
function IncomesPage() {
  const incomes = useAppStore((s) => s.incomes);
  const addIncome = useAppStore((s) => s.addIncome);
  const updateIncome = useAppStore((s) => s.updateIncome);
  const deleteIncome = useAppStore((s) => s.deleteIncome);
  
  const [showDialog, setShowDialog] = useState(false);
  const [editingIncome, setEditingIncome] = useState<Income | null>(null);
  const [amount, setAmount] = useState('');
  const [source, setSource] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setAmount('');
    setSource('');
    setDescription('');
    setDate(format(new Date(), 'yyyy-MM-dd'));
    setEditingIncome(null);
  };

  const handleOpen = (income?: Income) => {
    if (income) {
      setEditingIncome(income);
      setAmount(income.amount.toString());
      setSource(income.source);
      setDescription(income.description || '');
      setDate(format(new Date(income.date), 'yyyy-MM-dd'));
    } else {
      resetForm();
    }
    setShowDialog(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingIncome) {
        const res = await fetch('/api/incomes', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingIncome.id,
            amount: parseFloat(amount),
            source,
            description,
            date,
          }),
        });
        const data = await res.json();
        if (res.ok) {
          updateIncome(data.income);
          toast({ title: 'Success', description: 'Income updated' });
        }
      } else {
        const res = await fetch('/api/incomes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: parseFloat(amount),
            source,
            description,
            date,
          }),
        });
        const data = await res.json();
        if (res.ok) {
          addIncome(data.income);
          toast({ title: 'Success', description: 'Income logged' });
        }
      }
      setShowDialog(false);
      resetForm();
    } catch {
      toast({ title: 'Error', description: 'Failed to save income', variant: 'destructive' });
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this income?')) return;
    try {
      const res = await fetch(`/api/incomes?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        deleteIncome(id);
        toast({ title: 'Success', description: 'Income deleted' });
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to delete income', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Income</h1>
          <p className="text-gray-500 dark:text-gray-400">Track and manage your income sources</p>
        </div>
        <Button onClick={() => handleOpen()} className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700">
          <Plus className="w-4 h-4 mr-2" /> Record Income
        </Button>
      </div>

      <Card className="border-0 shadow-lg">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 dark:bg-gray-800">
                <TableHead>Date</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {incomes.length > 0 ? (
                incomes.map((income) => (
                  <TableRow key={income.id}>
                    <TableCell>{format(new Date(income.date), 'dd MMM yyyy')}</TableCell>
                    <TableCell>
                      <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-emerald-200">{income.source}</Badge>
                    </TableCell>
                    <TableCell className="text-gray-500">{income.description || '-'}</TableCell>
                    <TableCell className="text-right font-semibold text-emerald-600">+₹{income.amount.toLocaleString('en-IN')}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => handleOpen(income)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(income.id)} className="text-red-500 hover:text-red-700">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-gray-400">
                    <p>No income logged yet.</p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingIncome ? 'Edit Income' : 'Record Income'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Source</Label>
                <Input placeholder="e.g., Salary, Freelance, Bonus" value={source} onChange={(e) => setSource(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Amount (₹)</Label>
                <Input type="number" step="0.01" placeholder="Enter amount" value={amount} onChange={(e) => setAmount(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Description (Optional)</Label>
                <Input placeholder="Additional details" value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
              <Button type="submit" disabled={loading} className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:from-emerald-600 hover:to-teal-700">
                {loading ? 'Saving...' : (editingIncome ? 'Update' : 'Record')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Main App Component
export default function SmartMoneyManager() {
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => { setIsMounted(true); }, []);

  const user = useAppStore((s) => s.user);
  const setUser = useAppStore((s) => s.setUser);
  const setLoading = useAppStore((s) => s.setLoading);
  const isLoading = useAppStore((s) => s.isLoading);
  const currentPage = useAppStore((s) => s.currentPage);
  const setExpenses = useAppStore((s) => s.setExpenses);
  const setIncomes = useAppStore((s) => s.setIncomes);
  const setGoals = useAppStore((s) => s.setGoals);
  const setBills = useAppStore((s) => s.setBills);
  const setSuggestions = useAppStore((s) => s.setSuggestions);
  const [showAuth, setShowAuth] = useState<'login' | 'register'>('login');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [expensesRes, incomesRes, goalsRes, billsRes, suggestionsRes] = await Promise.all([
        fetch('/api/expenses'),
        fetch('/api/incomes'),
        fetch('/api/goals'),
        fetch('/api/bills'),
        fetch('/api/ai-suggestions'),
      ]);

      const [expensesData, incomesData, goalsData, billsData, suggestionsData] = await Promise.all([
        expensesRes.json(),
        incomesRes.json(),
        goalsRes.json(),
        billsRes.json(),
        suggestionsRes.json(),
      ]);

      setExpenses(expensesData.expenses || []);
      setIncomes(incomesData.incomes || []);
      setGoals(goalsData.goals || []);
      setBills(billsData.bills || []);
      setSuggestions(suggestionsData.suggestions || []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
  }, [setExpenses, setGoals, setBills, setSuggestions]);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch('/api/auth/session');
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          await fetchData();
        }
      } catch {
        // Not logged in
      }
      setLoading(false);
    };
    checkSession();
  }, [setUser, setLoading, fetchData]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, fetchData]);

  if (!isMounted || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg mx-auto mb-4 animate-pulse">
            <Wallet className="w-8 h-8 text-white" />
          </div>
          <p className="text-white text-lg">Loading Smart Money Manager...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        {showAuth === 'login' ? (
          <LoginPage onSwitchToRegister={() => setShowAuth('register')} />
        ) : (
          <RegisterPage onSwitchToLogin={() => setShowAuth('login')} />
        )}
        <Toaster />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 min-h-screen">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white dark:bg-gray-800 shadow-sm">
          <div className="flex items-center justify-between px-4 py-3 lg:px-6">
            <button 
              onClick={() => setSidebarOpen(true)} 
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <Menu className="w-6 h-6 text-gray-600 dark:text-gray-300" />
            </button>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-4 lg:p-6">
          {currentPage === 'dashboard' && <DashboardPage />}
          {currentPage === 'incomes' && <IncomesPage />}
          {currentPage === 'expenses' && <ExpensesPage />}
          {currentPage === 'goals' && <GoalsPage />}
          {currentPage === 'bills' && <BillsPage />}
          {currentPage === 'reports' && <ReportsPage />}
        </div>
      </main>

      <Toaster />
    </div>
  );
}
