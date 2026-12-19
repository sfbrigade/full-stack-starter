import { Routes, Route } from 'react-router';

import AdminOrganizationsList from './AdminOrganizationsList';

function AdminOrganizationsRoutes () {
  return (
    <Routes>
      <Route path='' element={<AdminOrganizationsList />} />
    </Routes>
  );
}

export default AdminOrganizationsRoutes;
