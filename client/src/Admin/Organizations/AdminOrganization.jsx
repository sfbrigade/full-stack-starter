import { useState } from 'react';
import { useParams } from 'react-router';
import { Button, Container, DataList, Fieldset, Grid, Group, Image, Stack, Title } from '@mantine/core';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Head } from '@unhead/react';

import Api from 'src/Api';
import AdminOrganizationForm from './AdminOrganizationForm';

function AdminOrganization () {
  const { organizationId } = useParams();
  const [isEditing, setEditing] = useState(false);

  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['admin', 'organization', organizationId],
    queryFn: async () => (await Api.admin.organizations.get(organizationId)).data,
  });

  const onSubmitMutation = useMutation({
    mutationFn: async (values) => {
      const { data } = await Api.admin.organizations.update(organizationId, values);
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
        <Title mb='md'>{data?.name}</Title>
        <Grid>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Stack>
              {!isEditing &&
                <form>
                  <Fieldset legend='Attributes'>
                    <DataList withDivider>
                      <DataList.Item>
                        <DataList.ItemLabel>Slug</DataList.ItemLabel>
                        <DataList.ItemValue>{data?.slug}</DataList.ItemValue>
                      </DataList.Item>
                      <DataList.Item>
                        <DataList.ItemLabel>Logo</DataList.ItemLabel>
                        <DataList.ItemValue>{data?.logoUrl && <Image src={data?.logoUrl} />}</DataList.ItemValue>
                      </DataList.Item>
                      <DataList.Item>
                        <DataList.ItemLabel></DataList.ItemLabel>
                        <DataList.ItemValue>
                          <Group>
                            <Button onClick={() => setEditing(true)}>Edit</Button>
                          </Group>
                        </DataList.ItemValue>
                      </DataList.Item>
                    </DataList>
                  </Fieldset>
                </form>}
              {isEditing && <AdminOrganizationForm data={data} onSubmitMutation={onSubmitMutation} onCancel={() => setEditing(false)} />}
            </Stack>
          </Grid.Col>
        </Grid>
      </Container>
    </>
  );
}

export default AdminOrganization;
