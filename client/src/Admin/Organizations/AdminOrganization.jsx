import { useState } from 'react';
import { useParams, Link } from 'react-router';
import { Button, Card, Container, DataList, Fieldset, Grid, Group, Image, Stack, Table, Title } from '@mantine/core';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Head } from '@unhead/react';

import { adminClient } from 'src/AuthContext';
import AdminOrganizationForm from './AdminOrganizationForm';

function AdminOrganization () {
  const { organizationId } = useParams();
  const [isEditing, setEditing] = useState(false);

  const queryClient = useQueryClient();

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

  const onSubmitMutation = useMutation({
    mutationFn: async (values) => {
      const { data, error } = await adminClient.organization.update({
        organizationId,
        data: values
      });
      if (error) {
        throw error;
      }
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['admin', 'organization', organizationId], data);
      setEditing(false);
    }
  });

  return (
    <>
      <Head>
        <title>{data?.name}</title>
      </Head>
      <Container>
        <Stack>
          <Title mb='md'>{data?.name}</Title>
          <Card withBorder>
            <Card.Section withBorder inheritPadding>
              <Group my='xs' justify='space-between'>
                <Title order={3}>Attributes</Title>
                {!isEditing && <Button onClick={() => setEditing(true)}>Edit</Button>}
              </Group>
            </Card.Section>
            <Card.Section inheritPadding py='md'>
              {!isEditing &&
                <form>
                  <Fieldset variant='unstyled'>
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
                  </Fieldset>
                </form>}
              {isEditing && <AdminOrganizationForm data={data} onSubmitMutation={onSubmitMutation} onCancel={() => setEditing(false)} />}
            </Card.Section>
          </Card>
          <Card withBorder>
            <Card.Section withBorder inheritPadding>
              <Group my='xs' justify='space-between'>
                <Title order={3}>Invitations</Title>
                <Button component={Link} to='invite'>Invite</Button>
              </Group>
            </Card.Section>
            <Card.Section>
              Test
            </Card.Section>
          </Card>
        </Stack>
      </Container>
    </>
  );
}

export default AdminOrganization;
