import { useNavigate, useParams } from 'react-router';
import { Alert, Button, Container, Fieldset, Grid, Group, NativeSelect, Stack, TextInput, Title } from '@mantine/core';
import { isEmail, useForm } from '@mantine/form';
import { useMutation } from '@tanstack/react-query';
import { Head } from '@unhead/react';

import { adminClient } from 'src/AuthContext';

function AdminOrganizationInvite () {
  const navigate = useNavigate();
  const { organizationId } = useParams();

  const form = useForm({
    mode: 'uncontrolled',
    initialValues: {
      email: '',
      role: 'member',
    },
    validate: {
      email: isEmail('Please enter a valid email address.'),
    },
  });

  const onSubmitMutation = useMutation({
    mutationFn: async (values) => {
      const { data, error } = await adminClient.organization.inviteMember({
        ...values,
        organizationId
      });
      if (error) {
        throw error;
      }
      return data;
    },
    onSuccess: () => navigate(`/admin/organizations/${organizationId}`),
    onError: (errors) => form.setErrors(errors)
  });

  function onCancel () {
    navigate(`/admin/organizations/${organizationId}`);
  }

  return (
    <>
      <Head>
        <title>Invite New Member</title>
      </Head>
      <Container>
        <Title mb='md'>Invite New Member</Title>
        <Grid>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Stack>
              <form onSubmit={form.onSubmit(onSubmitMutation.mutateAsync)}>
                <Fieldset disabled={onSubmitMutation.isLoading}>
                  <Stack>
                    {form.errors?._form && <Alert color='red'>{form.errors._form}</Alert>}
                    <TextInput
                      {...form.getInputProps('email')}
                      key={form.key('email')}
                      label='Email'
                      type='email'
                    />
                    <NativeSelect
                      {...form.getInputProps('role')}
                      key={form.key('role')}
                      label='Role'
                      data={[
                        { label: 'Member', value: 'member' },
                        { label: 'Admin', value: 'admin' },
                        { label: 'Owner', value: 'owner' }
                      ]}
                    />
                    <Group>
                      <Button disabled={onSubmitMutation.isPending} type='submit'>Submit</Button>
                      <Button type='button' variant='light' onClick={onCancel}>Cancel</Button>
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

export default AdminOrganizationInvite;
