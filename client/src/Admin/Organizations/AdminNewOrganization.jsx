import { useNavigate } from 'react-router';
import { Container, Grid, Title } from '@mantine/core';
import { isNotEmpty, useForm } from '@mantine/form';
import { useMutation } from '@tanstack/react-query';
import { Head } from '@unhead/react';

import { adminClient } from 'src/AuthContext';
import AdminOrganizationForm from './AdminOrganizationForm';

function AdminNewOrganization () {
  const navigate = useNavigate();

  const form = useForm({
    mode: 'uncontrolled',
    initialValues: {
      name: '',
      slug: '',
      logo: '',
      logoUrl: '',
    },
    validate: {
      name: isNotEmpty('Name is required.'),
      slug: isNotEmpty('Slug is required.'),
    },
  });

  const onSubmitMutation = useMutation({
    mutationFn: async (values) => {
      const { data, error } = await adminClient.organization.create(values);
      if (error) {
        throw error;
      }
      return data;
    },
    onSuccess: (data) => navigate(`/admin/organizations/${data.id}`),
    onError: (errors) => form.setErrors(errors)
  });

  return (
    <>
      <Head>
        <title>New Organization</title>
      </Head>
      <Container>
        <Title mb='md'>New Organization</Title>
        <Grid>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <AdminOrganizationForm onSubmitMutation={onSubmitMutation} onCancel={() => navigate('/admin/organizations')} />
          </Grid.Col>
        </Grid>
      </Container>
    </>
  );
}

export default AdminNewOrganization;
