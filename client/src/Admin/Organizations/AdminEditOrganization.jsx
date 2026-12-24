import { useNavigate, useParams } from 'react-router';
import { Alert, Button, Container, Fieldset, Grid, Group, Stack, TextInput, Title } from '@mantine/core';
import { isNotEmpty, useForm } from '@mantine/form';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Head } from '@unhead/react';

import Api from 'src/Api';
import PhotoInput from 'src/Components/PhotoInput';

function AdminEditOrganization () {
  const navigate = useNavigate();
  const { organizationId } = useParams();

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'organization', organizationId],
    queryFn: async () => (await Api.admin.organizations.get(organizationId)).data,
  });

  const form = useForm({
    mode: 'uncontrolled',
    initialValues: {
      name: data?.name ?? '',
      slug: data?.slug ?? '',
      logo: data?.logo ?? '',
      logoUrl: data?.logoUrl ?? '',
    },
    validate: {
      name: isNotEmpty('Name is required.'),
      slug: isNotEmpty('Slug is required.'),
    },
  });

  const onSubmitMutation = useMutation({
    mutationFn: async (values) => {
      const { data } = await Api.admin.organizations.create(values);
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
            <Stack>
              <form onSubmit={form.onSubmit(onSubmitMutation.mutateAsync)}>
                <Fieldset disabled={onSubmitMutation.isLoading}>
                  <Stack>
                    {form.errors?._form && <Alert color='red'>{form.errors._form}</Alert>}
                    <TextInput
                      {...form.getInputProps('name')}
                      key={form.key('name')}
                      label='Name'
                    />
                    <TextInput
                      {...form.getInputProps('slug')}
                      key={form.key('slug')}
                      label='Slug'
                    />
                    <PhotoInput
                      {...form.getInputProps('logo')}
                      label='Logo'
                      valueUrl={form.getValues().logoUrl}
                    />
                    <Group>
                      <Button disabled={onSubmitMutation.isPending} type='submit'>Submit</Button>
                    </Group>
                  </Stack>
                </Fieldset>
              </form>
            </Stack>
          </Grid.Col>
        </Grid>
      </Container>
    </>
  );
}

export default AdminEditOrganization;
