import { Link, useLocation } from 'react-router';
import { Anchor, Button, Container, Group, Loader, Table, Title } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { Head } from '@unhead/react';

import Pagination from 'components/Pagination';
import Api from 'src/Api';

function AdminOrganizationsList () {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const page = parseInt(params.get('page') ?? '1', 10);
  const limit = 25;

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'organizations', page],
    queryFn: async () => {
      const { data, error } = await Api.admin.organizations.list({
        limit,
        offset: (page - 1) * limit
      });
      if (error) {
        throw error;
      }
      return data;
    }
  });
  const { organizations, total, offset } = data ?? {};

  return (
    <>
      <Head>
        <title>Manage Organizations</title>
      </Head>
      <Container>
        <Title mb='md'>Manage Organizations</Title>
        <Group mb='md'>
          <Button component={Link} to='new'>New Organization</Button>
        </Group>
        <Table.ScrollContainer>
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th w='35%'>Name</Table.Th>
                <Table.Th w='35%'>Slug</Table.Th>
                <Table.Th w='30%'>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {isLoading &&
                <Table.Tr>
                  <Table.Td colSpan={3}>
                    <Group justify='center' py='lg'><Loader /></Group>
                  </Table.Td>
                </Table.Tr>}
              {!isLoading && organizations?.map((org) => (
                <Table.Tr key={org.id}>
                  <Table.Td>{org.name}</Table.Td>
                  <Table.Td>{org.slug}</Table.Td>
                  <Table.Td>
                    <Anchor component={Link} to={`${org.id}`}>Edit&nbsp;Organization</Anchor>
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
export default AdminOrganizationsList;
