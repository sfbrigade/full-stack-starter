import { Anchor, Group, Table } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';

import { adminClient } from 'src/AuthContext';

function AdminOrganizationMembers ({ organizationId, page = 1 }) {
  const { data } = useQuery({
    queryKey: ['admin', 'organizations', organizationId, 'members', page],
    queryFn: async () => {
      const { data, error } = await adminClient.organization.listMembers({
        query: {
          organizationId,
          limit: 25,
          offset: (page - 1) * 25
        }
      });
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
          <Table.Th>Name</Table.Th>
          <Table.Th>Email</Table.Th>
          <Table.Th>Role</Table.Th>
          <Table.Th>Actions</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {data?.members?.map((member) => (
          <Table.Tr key={member.id}>
            <Table.Td>{member.user.name}</Table.Td>
            <Table.Td>{member.user.email}</Table.Td>
            <Table.Td>{member.role}</Table.Td>
            <Table.Td>
              <Group>
                <Anchor>Remove</Anchor>
              </Group>
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  );
}

export default AdminOrganizationMembers;
