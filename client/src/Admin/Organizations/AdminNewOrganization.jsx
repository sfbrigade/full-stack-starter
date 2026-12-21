import { useEffect } from 'react';
import { useLocation, useParams } from 'react-router';
import { Alert, Button, Container, Fieldset, Grid, Group, Radio, Stack, Textarea, TextInput, Title } from '@mantine/core';
import { hasLength, isEmail, isNotEmpty, useForm } from '@mantine/form';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Head } from '@unhead/react';

import { authClient, useAuthContext } from 'src/AuthContext';
import PhotoInput from 'src/Components/PhotoInput';

function AdminNewOrganization () {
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
      let data;
      return data;
    },
    onError: (error) => {
      error.errors?.forEach(({ path, message }) => {
        form.setFieldError(path, message);
      });
    }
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

export default AdminNewOrganization;
