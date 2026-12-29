import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar';
import Home from './pages/Home/Home';
import Login from './pages/Auth/Login';
import SandboxWorkspace from './pages/SandboxWorkspace/SandboxWorkspace';
import ReplayLab from './pages/ReplayLab/ReplayLab';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/sandbox/:slug" element={<SandboxWorkspace />} />
        <Route path="/sandbox/:slug/replay/:logId" element={<ReplayLab />} />
      </Routes>
    </BrowserRouter>
  );
}
