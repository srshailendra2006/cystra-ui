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
import CylinderTypeMaster from './app/pages/Masters/cylindertypemaster/components/CylinderTypeMaster';
import CylinderTestMaster from './app/pages/Masters/cylindertestmaster/components/CylinderTestMaster';
import CylinderAssetMaster from './app/pages/Masters/cylinderassetmaster/components/CylinderAssetMaster';
import GasTypeMaster from './app/pages/Masters/gastypemaster/components/GasTypeMaster';
import GasCategoryMaster from './app/pages/Masters/gascategorymaster/components/GasCategoryMaster';
import GasGradeMaster from './app/pages/Masters/gasgrademaster/components/GasGradeMaster';
import GasStateMaster from './app/pages/Masters/gasstatemaster/components/GasStateMaster';
import GasCostMaster from './app/pages/Masters/gascostmaster/components/GasCostMaster';
import PartyMultipleAddressMaster from './app/pages/Masters/partymultipleaddressmaster/components/PartyMultipleAddressMaster';
import BusinessTermsMaster from './app/pages/Masters/businesstermsmaster/components/BusinessTermsMaster';
import GasMixtureComponentMaster from './app/pages/Masters/gasmixturecomponentmaster/components/GasMixtureComponentMaster';
import MixtureStandardMaster from './app/pages/Masters/mixturestandardmaster/components/MixtureStandardMaster';
import MixtureToleranceMaster from './app/pages/Masters/mixturetolerancemaster/components/MixtureToleranceMaster';
import VehicleMaster from './app/pages/Masters/vehiclemaster/components/VehicleMaster';
import DriverMaster from './app/pages/Masters/drivermaster/components/DriverMaster';
import RouteMaster from './app/pages/Masters/routemaster/components/RouteMaster';
import TransporterMaster from './app/pages/Masters/transportermaster/components/TransporterMaster';
import DeliveryModeMaster from './app/pages/Masters/deliverymodemaster/components/DeliveryModeMaster';
import AccountDashboard from './app/pages/Accounting/AccountDashboard/AccountDashboard';
import ChartOfAccounts from './app/pages/Accounting/ChartOfAccounts/ChartOfAccounts';
import JournalEntries from './app/pages/Accounting/JournalEntries/JournalEntries';
import Invoices from './app/pages/Accounting/Invoices/Invoices';
import CreditNotes from './app/pages/Accounting/CreditNotes/CreditNotes';
import DebitNotes from './app/pages/Accounting/DebitNotes/DebitNotes';
import PaymentsIn from './app/pages/Accounting/PaymentsIn/PaymentsIn';
import PaymentsOut from './app/pages/Accounting/PaymentsOut/PaymentsOut';
import ExpenseManagement from './app/pages/Accounting/ExpenseManagement/ExpenseManagement';
import './App.css';
import AnalysisParameterMaster from './app/pages/Masters/analysisparametermaster/components/AnalysisParameterMaster';
import GasPurityParameterMaster from './app/pages/Masters/gaspurityparametermaster/components/GasPurityParameterMaster';
import LabInstrumentMaster from './app/pages/Masters/labinstrumentmaster/components/LabInstrumentMaster';
import CalibrationMaster from './app/pages/Masters/calibrationmaster/components/CalibrationMaster';
import CertificateTemplateMaster from './app/pages/Masters/certificatetemplatemaster/components/CertificateTemplateMaster';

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
            <Route path="masters/cylinder-types" element={<CylinderTypeMaster />} />
            <Route path="masters/cylinder-families" element={<CylinderFamilyMaster />} />
            <Route path="masters/cylinder-tests" element={<CylinderTestMaster />} />
            <Route path="masters/cylinder-assets" element={<CylinderAssetMaster />} />
            <Route path="masters/parties" element={<PartyMaster />} />
            <Route path="masters/party-addresses" element={<PartyMultipleAddressMaster />} />
            <Route path="masters/business-terms-conditions" element={<BusinessTermsMaster />} />
            <Route path="masters/gas-products" element={<GasProductMaster />} />
            <Route path="masters/gas-types" element={<GasTypeMaster />} />
            <Route path="masters/gas-categories" element={<GasCategoryMaster />} />
            <Route path="masters/gas-grades" element={<GasGradeMaster />} />
            <Route path="masters/gas-states" element={<GasStateMaster />} />
            <Route path="masters/gas-costs" element={<GasCostMaster />} />
            <Route path="masters/gas-mixtures" element={<GasMixtureMaster />} />
            <Route path="masters/gas-mixture-components" element={<GasMixtureComponentMaster />} />
            <Route path="masters/mixture-standards" element={<MixtureStandardMaster />} />
            <Route path="masters/mixture-tolerances" element={<MixtureToleranceMaster />} />
            <Route path="masters/vehicles" element={<VehicleMaster />} />
            <Route path="masters/drivers" element={<DriverMaster />} />
            <Route path="masters/routes" element={<RouteMaster />} />
            <Route path="masters/transporters" element={<TransporterMaster />} />
            <Route path="masters/delivery-modes" element={<DeliveryModeMaster />} />
            <Route path="masters/analysis-parameters" element={<AnalysisParameterMaster />} />
            <Route path="masters/gas-purity-parameters" element={<GasPurityParameterMaster />} />
            <Route path="masters/lab-instruments" element={<LabInstrumentMaster />} />
            <Route path="masters/calibrations" element={<CalibrationMaster />} />
            <Route path="masters/certificate-templates" element={<CertificateTemplateMaster />} />

            {/* Accounting Routes */}
            <Route path="accounting/dashboard" element={<AccountDashboard />} />
            <Route path="accounting/chart-of-accounts" element={<ChartOfAccounts />} />
            <Route path="accounting/journal-entries" element={<JournalEntries />} />
            <Route path="accounting/invoices" element={<Invoices />} />
            <Route path="accounting/credit-notes" element={<CreditNotes />} />
            <Route path="accounting/debit-notes" element={<DebitNotes />} />
            <Route path="accounting/payments-in" element={<PaymentsIn />} />
            <Route path="accounting/payments-out" element={<PaymentsOut />} />
            <Route path="accounting/expense-management" element={<ExpenseManagement />} />
            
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
