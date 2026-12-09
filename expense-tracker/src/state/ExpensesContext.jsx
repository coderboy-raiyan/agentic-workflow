import { createContext, useContext, useEffect, useReducer } from 'react'
import { loadData, saveData } from '../lib/storage.js'
import { makeSeed } from '../lib/seed.js'

const Ctx = createContext(null)

function reducer(state, action) {
  switch (action.type) {
    case 'add':
      return { ...state, expenses: [action.expense, ...state.expenses], lastCategory: action.expense.category }
    case 'update':
      return {
        ...state,
        lastCategory: action.expense.category,
        expenses: state.expenses.map((e) => (e.id === action.expense.id ? action.expense : e)),
      }
    case 'delete':
      return { ...state, expenses: state.expenses.filter((e) => e.id !== action.id) }
    case 'restore':
      return { ...state, expenses: [action.expense, ...state.expenses] }
    case 'seed':
      return { ...state, expenses: makeSeed() }
    default:
      return state
  }
}

export function ExpensesProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, loadData)
  useEffect(() => saveData(state), [state])
  return <Ctx.Provider value={{ ...state, dispatch }}>{children}</Ctx.Provider>
}

export const useExpenses = () => useContext(Ctx)
