import { Routes, Route } from 'react-router';

import AdminOrganizationsList from './AdminOrganizationsList';
import AdminNewOrganization from './AdminNewOrganization';

function AdminOrganizationsRoutes () {
  return (
    <Routes>
      <Route path='new' element={<AdminNewOrganization />} />
      <Route path='' element={<AdminOrganizationsList />} />
    </Routes>
  );
}

export default AdminOrganizationsRoutes;
