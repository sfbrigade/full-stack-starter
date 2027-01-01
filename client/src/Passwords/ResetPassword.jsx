import { useNavigate, useParams } from 'react-router';
import { Box, Button, Container, Fieldset, Group, Stack, TextInput, Title } from '@mantine/core';
import { hasLength, useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { useMutation } from '@tanstack/react-query';
import { Head } from '@unhead/react';

import { authClient } from 'src/AuthContext';

function ResetPassword () {
  const navigate = useNavigate();
  const { token } = useParams();

  const form = useForm({
    initialValues: {
      password: '',
    },
    validate: {
      password: hasLength({ min: 8 }, 'Passwords must be at least 8 characters.'),
    },
  });

  const onSubmitMutation = useMutation({
    mutationFn: async ({ password: newPassword }) => {
      const { data, error } = await authClient.resetPassword({
        newPassword,
        token
      });
      if (error) {
        throw error;
      }
      return data;
    },
    onSuccess: () => {
      notifications.show({
        title: 'Reset your password',
        message: 'Your new password has been saved.'
      });
      navigate('/login');
    },
    onError: (error) => form.setErrors({
      password: error.message
    }),
    onSettled: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
  });

  return (
    <>
      <Head>
        <title>Reset your password</title>
      </Head>
      <Container>
        <Title mb='md'>Reset your password</Title>
        <form onSubmit={form.onSubmit(onSubmitMutation.mutateAsync)}>
          <Fieldset disabled={onSubmitMutation.isPending} variant='unstyled'>
            <Stack w={{ base: '100%', xs: 320 }}>
              <Box>Enter a new password for your account.</Box>
              <TextInput
                {...form.getInputProps('password')}
                key='password'
                label='New password'
                type='password'
              />
              <Group>
                <Button type='submit'>
                  Submit
                </Button>
              </Group>
            </Stack>
          </Fieldset>
        </form>
      </Container>
    </>
  );
}

export default ResetPassword;
