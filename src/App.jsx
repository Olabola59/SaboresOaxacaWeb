import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Welcome from './components/Welcome';
import Login from './components/Login';
import Register from './components/Register';
import Onboarding from './components/Onboarding';
import HomePage from './components/HomePage';
import CameraPage from './components/CamaraPage';
import MapPage from './components/MapPage';
import FavoritosPage from './components/FavoritosPage';
import SearchPage from './components/SearchPage';
import CrearLugarPage from './components/CrearLugarPage';
import ResenasPage from './components/ResenasPage';
import { authService } from './services/authService';
import VerifyEmailPage from "./components/VerifyEmailPage";
import VerLugarPage from './components/VerLugarPage';
import ProfilePage from './components/ProfilePage';
import ForgotPasswordPage from './components/ForgotPasswordPage';
import ResetPasswordPage from './components/ResetPasswordPage';
import ProfilePreferences from "./components/ProfilePreferences";
import ProfileNotifications from "./components/ProfileNotifications";


function ProtectedRoute({ children }) {
  const isAuthenticated = authService.isAuthenticated();
  return isAuthenticated ? children : <Navigate to="/login" />;
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/onboarding"
          element={
            <ProtectedRoute>
              <Onboarding />
            </ProtectedRoute>
          }
        />

        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/camera"
          element={
            <ProtectedRoute>
              <CameraPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/map"
          element={
            <ProtectedRoute>
              <MapPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/favoritos"
          element={
            <ProtectedRoute>
              <FavoritosPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/search"
          element={
            <ProtectedRoute>
              <SearchPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/crear"
          element={
            <ProtectedRoute>
              <CrearLugarPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/resenas/:platilloId"
          element={
            <ProtectedRoute>
              <ResenasPage />
            </ProtectedRoute>
          }
        />

        <Route 
          path="/verify-email" 
          element={
            <VerifyEmailPage />
          }
        />

        <Route
          path="/lugares/:id"
          element={
            <ProtectedRoute>
              <VerLugarPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/perfil"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        <Route 
          path="/forgot-password" 
          element={
            <ForgotPasswordPage />
          } 
        />  


        <Route 
          path="/reset-password" 
          element={
            <ResetPasswordPage />
          } 
        />


        <Route 
          path="/perfil/gustos" 
          element={
            <ProfilePreferences />
          } 
        />


        <Route 
          path="/perfil/notificaciones" 
          element={
            <ProfileNotifications />
          } 
        />



        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
