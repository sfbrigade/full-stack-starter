import { Routes, Route } from 'react-router';

import AdminOrganizationsList from './AdminOrganizationsList';
import AdminNewOrganization from './AdminNewOrganization';
import AdminOrganization from './AdminOrganization';

function AdminOrganizationsRoutes () {
  return (
    <Routes>
      <Route path=':organizationId' element={<AdminOrganization />} />
      <Route path='new' element={<AdminNewOrganization />} />
      <Route path='' element={<AdminOrganizationsList />} />
    </Routes>
  );
}

export default AdminOrganizationsRoutes;
