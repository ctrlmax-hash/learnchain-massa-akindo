import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'sonner'
import { WalletProvider } from './contexts/WalletContext'
import { Header } from './components/layout/Header'
import { NetworkWarning } from './components/NetworkWarning'
import { Marketplace } from './pages/Marketplace'
import { CourseDetail } from './pages/CourseDetail'
import { MyCourses } from './pages/MyCourses'
import { CreateCourse } from './pages/CreateCourse'
import { Learn } from './pages/Learn'
import { Certificates } from './pages/Certificates'

// Import debug storage utilities (available in console as window.debugStorage)
import './utils/debugStorage'

function App() {
  return (
    <WalletProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Toaster position="top-right" richColors />
          <NetworkWarning />
          <Header />
          <Routes>
            <Route path="/" element={<Marketplace />} />
            <Route path="/course/:courseId" element={<CourseDetail />} />
            <Route path="/my-courses" element={<MyCourses />} />
            <Route path="/create" element={<CreateCourse />} />
            <Route path="/learn/:enrollmentId" element={<Learn />} />
            <Route path="/certificates" element={<Certificates />} />
          </Routes>
        </div>
      </Router>
    </WalletProvider>
  )
}

export default App
