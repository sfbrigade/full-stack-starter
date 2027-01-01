import { useParams, Link } from 'react-router';
import { Button, Card, Container, DataList, Group, Image, Stack, Title } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { Head } from '@unhead/react';

import { adminClient } from 'src/AuthContext';
import AdminOrganizationInvitations from './AdminOrganizationInvitations';
import AdminOrganizationMembers from './AdminOrganizationMembers';

function AdminOrganization () {
  const { organizationId } = useParams();

  const { data } = useQuery({
    queryKey: ['admin', 'organization', organizationId],
    queryFn: async () => {
      const { data, error } = await adminClient.organization.getOrganization({ query: { organizationId } });
      if (error) {
        throw error;
      }
      return data;
    }
  });

  return (
    <>
      <Head>
        <title>{data?.name}</title>
      </Head>
      <Container>
        <Stack>
          <Title>{data?.name}</Title>
          <Card withBorder>
            <Card.Section withBorder inheritPadding>
              <Group my='xs' justify='space-between'>
                <Title order={3}>Attributes</Title>
                <Button component={Link} to='edit'>Edit</Button>
              </Group>
            </Card.Section>
            <Card.Section inheritPadding py='md'>
              <DataList>
                <DataList.Item>
                  <DataList.ItemLabel>Slug</DataList.ItemLabel>
                  <DataList.ItemValue>{data?.slug}</DataList.ItemValue>
                </DataList.Item>
                <DataList.Item>
                  <DataList.ItemLabel>Logo</DataList.ItemLabel>
                  <DataList.ItemValue maw='200px'>{data?.logoUrl && <Image src={data?.logoUrl} />}</DataList.ItemValue>
                </DataList.Item>
              </DataList>
            </Card.Section>
          </Card>
          <Card withBorder>
            <Card.Section withBorder inheritPadding>
              <Group my='xs' justify='space-between'>
                <Title order={3}>Invitations</Title>
                <Button component={Link} to='invite'>Invite</Button>
              </Group>
            </Card.Section>
            <Card.Section inheritPadding>
              <AdminOrganizationInvitations organizationId={organizationId} />
            </Card.Section>
          </Card>
          <Card withBorder>
            <Card.Section withBorder inheritPadding>
              <Group my='xs' justify='space-between'>
                <Title order={3}>Members</Title>
              </Group>
            </Card.Section>
            <Card.Section inheritPadding>
              <AdminOrganizationMembers organizationId={organizationId} />
            </Card.Section>
          </Card>
        </Stack>
      </Container>
    </>
  );
}

export default AdminOrganization;
