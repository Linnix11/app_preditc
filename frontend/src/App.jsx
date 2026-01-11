import { Suspense, lazy } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import { ThemeProvider } from './contexts/ThemeContext'
import LoadingSpinner from './components/LoadingSpinner'
import './App.css'

// Lazy loading des pages pour améliorer les performances
const Home = lazy(() => import('./pages/Home'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const SymbolDetail = lazy(() => import('./pages/SymbolDetail'))
const TomorrowPredictionsPage = lazy(() => import('./pages/TomorrowPredictionsPage'))
const PEAPage = lazy(() => import('./pages/PEAPage'))
const CommoditiesPage = lazy(() => import('./pages/CommoditiesPage'))

function App() {
  return (
    <ThemeProvider>
      <Router>
        <div className="app">
          <Navbar />
          <Suspense fallback={<LoadingSpinner />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/symbol/:symbol" element={<SymbolDetail />} />
              <Route path="/predictions/tomorrow" element={<TomorrowPredictionsPage />} />
              <Route path="/pea" element={<PEAPage />} />
              <Route path="/commodities" element={<CommoditiesPage />} />
            </Routes>
          </Suspense>
        </div>
      </Router>
    </ThemeProvider>
  )
}

export default App
