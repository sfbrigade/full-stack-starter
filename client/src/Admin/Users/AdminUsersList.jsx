import { Link, useLocation } from 'react-router';
import { Anchor, Container, Group, Loader, Table, Title } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { Head } from '@unhead/react';
import { capitalize } from 'inflection';

import Pagination from 'components/Pagination';
import { authClient } from 'src/AuthContext';
import { User } from 'src/Models/User';

function AdminUsersList () {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const page = parseInt(params.get('page') ?? '1', 10);
  const limit = 25;

  const { data, isLoading } = useQuery({
    queryKey: ['users', page],
    queryFn: async () => {
      const { data, error } = await authClient.admin.listUsers({
        query: {
          limit,
          offset: (page - 1) * limit
        }
      });
      if (error) {
        throw error;
      }
      data.users = data.users?.map((user) => new User(user));
      return data;
    }
  });
  const { users, total, offset } = data ?? {};

  return (
    <>
      <Head>
        <title>Manage Users</title>
      </Head>
      <Container>
        <Title mb='md'>Manage Users</Title>
        <Title order={2}>Users</Title>
        <Table.ScrollContainer>
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th w='15%'>First name</Table.Th>
                <Table.Th w='15%'>Last name</Table.Th>
                <Table.Th w='20%'>Email</Table.Th>
                <Table.Th w='20%'>Role</Table.Th>
                <Table.Th w='30%'>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {isLoading &&
                <Table.Tr>
                  <Table.Td colSpan={5}>
                    <Group justify='center' py='lg'><Loader /></Group>
                  </Table.Td>
                </Table.Tr>}
              {!isLoading && users?.map((user) => (
                <Table.Tr key={user.id}>
                  <Table.Td td={user.banned ? 'line-through' : ''}>{user.firstName}</Table.Td>
                  <Table.Td td={user.banned ? 'line-through' : ''}>{user.lastName}</Table.Td>
                  <Table.Td td={user.banned ? 'line-through' : ''}>
                    <Anchor href={`mailto:${user.email}`}>{user.email}</Anchor>
                  </Table.Td>
                  <Table.Td>{capitalize(user.role)}</Table.Td>
                  <Table.Td>
                    <Anchor component={Link} to={`${user.id}`}>Edit&nbsp;Profile</Anchor>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
          <Pagination page={(offset / limit) + 1} lastPage={Math.ceil(total / limit)} />
        </Table.ScrollContainer>
      </Container>
    </>
  );
}
export default AdminUsersList;
