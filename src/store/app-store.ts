import { create } from 'zustand';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Income {
  id: string;
  amount: number;
  source: string;
  description: string | null;
  date: string;
}

export interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string | null;
  date: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  deadline: string | null;
}

export interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  category: string | null;
  status: string;
}

export interface AISuggestion {
  type: 'warning' | 'success' | 'info' | 'tip';
  title: string;
  message: string;
  category?: string;
  potentialSavings?: number;
}

interface AppState {
  user: User | null;
  isLoading: boolean;
  currentPage: 'dashboard' | 'expenses' | 'goals' | 'bills' | 'reports' | 'incomes';
  expenses: Expense[];
  incomes: Income[];
  goals: SavingsGoal[];
  bills: Bill[];
  suggestions: AISuggestion[];
  
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setCurrentPage: (page: 'dashboard' | 'expenses' | 'goals' | 'bills' | 'reports' | 'incomes') => void;
  setExpenses: (expenses: Expense[]) => void;
  setIncomes: (incomes: Income[]) => void;
  addIncome: (income: Income) => void;
  updateIncome: (income: Income) => void;
  deleteIncome: (id: string) => void;
  addExpense: (expense: Expense) => void;
  updateExpense: (expense: Expense) => void;
  deleteExpense: (id: string) => void;
  setGoals: (goals: SavingsGoal[]) => void;
  addGoal: (goal: SavingsGoal) => void;
  updateGoal: (goal: SavingsGoal) => void;
  deleteGoal: (id: string) => void;
  setBills: (bills: Bill[]) => void;
  addBill: (bill: Bill) => void;
  updateBill: (bill: Bill) => void;
  deleteBill: (id: string) => void;
  setSuggestions: (suggestions: AISuggestion[]) => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  isLoading: true,
  currentPage: 'dashboard',
  expenses: [],
  incomes: [],
  goals: [],
  bills: [],
  suggestions: [],
  
  setUser: (user) => set({ user }),
  setLoading: (isLoading) => set({ isLoading }),
  setCurrentPage: (currentPage) => set({ currentPage }),
  setExpenses: (expenses) => set({ expenses }),
  setIncomes: (incomes) => set({ incomes }),
  addIncome: (income) => set((state) => ({ incomes: [income, ...state.incomes] })),
  updateIncome: (income) => set((state) => ({
    incomes: state.incomes.map((i) => i.id === income.id ? income : i),
  })),
  deleteIncome: (id) => set((state) => ({
    incomes: state.incomes.filter((i) => i.id !== id),
  })),
  addExpense: (expense) => set((state) => ({ expenses: [expense, ...state.expenses] })),
  updateExpense: (expense) => set((state) => ({
    expenses: state.expenses.map((e) => e.id === expense.id ? expense : e),
  })),
  deleteExpense: (id) => set((state) => ({
    expenses: state.expenses.filter((e) => e.id !== id),
  })),
  setGoals: (goals) => set({ goals }),
  addGoal: (goal) => set((state) => ({ goals: [goal, ...state.goals] })),
  updateGoal: (goal) => set((state) => ({
    goals: state.goals.map((g) => g.id === goal.id ? goal : g),
  })),
  deleteGoal: (id) => set((state) => ({
    goals: state.goals.filter((g) => g.id !== id),
  })),
  setBills: (bills) => set({ bills }),
  addBill: (bill) => set((state) => ({ bills: [...state.bills, bill] })),
  updateBill: (bill) => set((state) => ({
    bills: state.bills.map((b) => b.id === bill.id ? bill : b),
  })),
  deleteBill: (id) => set((state) => ({
    bills: state.bills.filter((b) => b.id !== id),
  })),
  setSuggestions: (suggestions) => set({ suggestions }),
}));
