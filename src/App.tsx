import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import AccountList from './components/AccountList';
import AccountDetail from './components/AccountDetail';
import AssetAllocation from './components/AssetAllocation';
import ImportExport from './components/ImportExport';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="accounts" element={<AccountList />} />
          <Route path="accounts/:accountId" element={<AccountDetail />} />
          <Route path="allocation" element={<AssetAllocation />} />
          <Route path="import-export" element={<ImportExport />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
