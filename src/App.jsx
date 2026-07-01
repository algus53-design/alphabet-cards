import { Routes, Route } from 'react-router-dom'
import StudentPage from './pages/StudentPage'
import AdminPage from './pages/AdminPage'
import HighlightTool from './pages/HighlightTool'

// 라우팅: / = 학생 페이지, /admin = 관리자(교사) 페이지, /tool = 강조 좌표 도구
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<StudentPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/tool" element={<HighlightTool />} />
    </Routes>
  )
}
