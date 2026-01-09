import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './core/context/AuthContext';
import ProtectedRoute from './core/components/ProtectedRoute';
import MainLayout from './shared/layouts/MainLayout';
import Dashboard from './app/pages/Dashboards/Dashboard';
import Login from './app/pages/users/components/login';
import Register from './app/pages/users/components/register';
import CylinderMaster from './app/pages/Masters/cylindermaster/components/CylinderMaster';
import CylinderInfo from './app/pages/Public/CylinderInfo/CylinderInfo';
import SearchResults from './app/pages/Search/SearchResults';
import PartyMaster from './app/pages/Masters/partymaster/components/PartyMaster';
import GasProductMaster from './app/pages/Masters/gasproductmaster/components/GasProductMaster';
import GasMixtureMaster from './app/pages/Masters/gasmixturemaster/components/GasMixtureMaster';
import CylinderFamilyMaster from './app/pages/Masters/cylinderfamilymaster/components/CylinderFamilyMaster';
import CylinderTestMaster from './app/pages/Masters/cylindertestmaster/components/CylinderTestMaster';
import CylinderAssetMaster from './app/pages/Masters/cylinderassetmaster/components/CylinderAssetMaster';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/signup" element={<Register />} />
          
          {/* Public Cylinder Info Page (QR Code Scan) */}
          <Route path="/cyl" element={<CylinderInfo />} />
          
          {/* Protected Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="search" element={<SearchResults />} />
            
            {/* Masters Routes */}
            <Route path="masters/cylinders" element={<CylinderMaster />} />
            <Route path="masters/cylinder-families" element={<CylinderFamilyMaster />} />
            <Route path="masters/cylinder-tests" element={<CylinderTestMaster />} />
            <Route path="masters/cylinder-assets" element={<CylinderAssetMaster />} />
            <Route path="masters/parties" element={<PartyMaster />} />
            <Route path="masters/gas-products" element={<GasProductMaster />} />
            <Route path="masters/gas-mixtures" element={<GasMixtureMaster />} />
            
            {/* Add more protected routes here as needed */}
          </Route>
          
          {/* Catch all - redirect to dashboard or login */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
