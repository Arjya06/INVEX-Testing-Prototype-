import { Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing'
import Questionnaire from './pages/Questionnaire'
import Results from './pages/Results'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/questionnaire" element={<Questionnaire />} />
      <Route path="/results" element={<Results />} />
    </Routes>
  )
}

export default App
