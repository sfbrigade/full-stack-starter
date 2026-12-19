import { Navigate, Routes, Route } from 'react-router';

import AdminOrganizationsRoutes from './Organizations/AdminOrganizationsRoutes';
import AdminUsersRoutes from './Users/AdminUsersRoutes';

function AdminRoutes () {
  return (
    <Routes>
      <Route path='organizations/*' element={<AdminOrganizationsRoutes />} />
      <Route path='users/*' element={<AdminUsersRoutes />} />
      <Route path='' element={<Navigate to='users' />} />
    </Routes>
  );
}

export default AdminRoutes;
