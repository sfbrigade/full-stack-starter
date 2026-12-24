import { Routes, Route } from 'react-router';

import AdminOrganizationsList from './AdminOrganizationsList';
import AdminNewOrganization from './AdminNewOrganization';
import AdminEditOrganization from './AdminEditOrganization';

function AdminOrganizationsRoutes () {
  return (
    <Routes>
      <Route path=':organizationId' element={<AdminEditOrganization />} />
      <Route path='new' element={<AdminNewOrganization />} />
      <Route path='' element={<AdminOrganizationsList />} />
    </Routes>
  );
}

export default AdminOrganizationsRoutes;
