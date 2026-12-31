import { Route, Routes } from 'react-router';

import Invitation from './Invitation';

function InvitationsRoutes () {
  return (
    <Routes>
      <Route path=':invitationId' element={<Invitation />} />
    </Routes>
  );
}

export default InvitationsRoutes;
