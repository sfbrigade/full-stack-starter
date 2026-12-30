import { Anchor, Group, Table } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';

import { adminClient } from 'src/AuthContext';

function AdminOrganizationInvitations ({ organizationId }) {
  const { data } = useQuery({
    queryKey: ['admin', 'organizations', organizationId, 'invitations'],
    queryFn: async () => {
      const { data, error } = await adminClient.organization.listInvitations({ query: { organizationId } });
      if (error) {
        throw error;
      }
      return data;
    }
  });

  return (
    <Table>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>Email</Table.Th>
          <Table.Th>Role</Table.Th>
          <Table.Th>Status</Table.Th>
          <Table.Th>Actions</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {data?.map((invite) => (
          <Table.Tr key={invite.id}>
            <Table.Td>{invite.email}</Table.Td>
            <Table.Td>{invite.role}</Table.Td>
            <Table.Td>{invite.status}</Table.Td>
            <Table.Td>
              <Group>
                <Anchor>Resend</Anchor>
                <Anchor>Cancel</Anchor>
              </Group>
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  );
}

export default AdminOrganizationInvitations;
