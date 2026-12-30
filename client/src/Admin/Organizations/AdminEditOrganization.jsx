import { useParams, useNavigate } from 'react-router';
import { Container, Grid, Title } from '@mantine/core';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Head } from '@unhead/react';

import { adminClient } from 'src/AuthContext';
import AdminOrganizationForm from './AdminOrganizationForm';

function AdminEditOrganization () {
  const navigate = useNavigate();
  const { organizationId } = useParams();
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
      navigate(`/admin/organizations/${organizationId}`);
    }
  });

  return (
    <>
      <Head>
        <title>Edit Organization</title>
      </Head>
      <Container>
        <Title mb='md'>Edit Organization</Title>
        <Grid>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <AdminOrganizationForm data={data} onSubmitMutation={onSubmitMutation} onCancel={() => navigate(`/admin/organizations/${organizationId}`)} />
          </Grid.Col>
        </Grid>
      </Container>
    </>
  );
}

export default AdminEditOrganization;
