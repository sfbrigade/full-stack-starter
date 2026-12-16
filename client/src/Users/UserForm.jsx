import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router';
import { Alert, Button, Checkbox, Container, Fieldset, Grid, Group, Stack, TextInput, Title } from '@mantine/core';
import { hasLength, isEmail, isNotEmpty, useForm } from '@mantine/form';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Head } from '@unhead/react';

import Api from '../Api';
import { authClient, useAuthContext } from '../AuthContext';
import PhotoInput from '../Components/PhotoInput';

function UserForm () {
  const authContext = useAuthContext();
  const location = useLocation();
  const params = useParams();
  const userId = params.userId ?? authContext.user.id;

  const { data, isLoading } = useQuery({
    queryKey: ['users', userId],
    queryFn: async () => {
      let data;
      let error;
      if (params.userId) {
        ({ data, error } = await authClient.admin.getUser({
          query: {
            id: userId
          }
        }));
      } else {
        ({ data, error } = await authClient.getSession());
      }
      if (error) {
        throw error;
      }
      return data.user;
    },
    enabled: !!userId,
  });

  const profileForm = useForm({
    mode: 'uncontrolled',
    initialValues: {
      firstName: data?.firstName ?? '',
      lastName: data?.lastName ?? '',
      image: data?.image ?? '',
      imageUrl: data?.imageUrl ?? '',
    },
    validate: {
      firstName: isNotEmpty('First name is required.'),
      lastName: isNotEmpty('Last name is required.'),
    },
  });

  const emailForm = useForm({
    mode: 'uncontrolled',
    initialValues: {
      email: data?.email ?? '',
    },
    validate: {
      email: isEmail('Please enter a valid email address.'),
    },
  });

  const passwordForm = useForm({
    mode: 'uncontrolled',
    initialValues: {
      currentPassword: '',
      newPassword: '',
      revokeOtherSessions: true
    },
    validate: {
      password: (value) => value ? hasLength({ min: 8 }, 'Passwords must be at least 8 characters.') : null,
    },
  });

  useEffect(() => {
    if (data) {
      const { firstName, lastName, email, image, imageUrl } = data;
      profileForm.initialize({ firstName, lastName, image, imageUrl });
      emailForm.initialize({ email });
    }
  }, [data]);

  const onSubmitProfileMutation = useMutation({
    mutationFn: async (values) => {
      let data;
      let error;
      if (params.userId) {
        ({ data, error } = await authClient.admin.updateUser({
          userId,
          data: values
        }));
      } else {
        ({ data, error } = await authClient.updateUser(values));
      }
      if (error) {
        throw error;
      }
      return data;
    },
    onError: (error) => {
      error.errors?.forEach(({ path, message }) => {
        profileForm.setFieldError(path, message);
      });
    },
    onSettled: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
  });

  const onSubmitEmailMutation = useMutation({
    mutationFn: async (values) => {
      let data;
      let error;
      if (params.userId) {
        ({ data, error } = await authClient.admin.updateUser({
          userId,
          data: values
        }));
      } else {
        ({ data, error } = await authClient.changeEmail({ newEmail: values.email }));
      }
      if (error) {
        throw error;
      }
      return data;
    },
    onError: (error) => {
      emailForm.setFieldError('email', error.message);
    },
    onSettled: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
  });

  const onSubmitPasswordMutation = useMutation({
    mutationFn: async (values) => {
      let data;
      let error;
      if (params.userId) {
        ({ data, error } = await authClient.admin.updateUser({
          userId,
          data: values
        }));
      } else {
        ({ data, error } = await authClient.changePassword(values));
      }
      if (error) {
        throw error;
      }
      return data;
    },
    onSuccess: () => passwordForm.setValues({ currentPassword: '', newPassword: '' }),
    onError: (error) => {
      if (error.code === 'INVALID_PASSWORD') {
        passwordForm.setFieldError('currentPassword', error.message);
      } else {
        passwordForm.setFieldError('newPassword', error.message);
      }
    },
    onSettled: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
  });

  return (
    <>
      <Head>
        <title>My Account</title>
      </Head>
      <Container>
        <Title mb='md'>My Account</Title>
        <Grid>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <form onSubmit={profileForm.onSubmit(onSubmitProfileMutation.mutateAsync)}>
              <Fieldset legend='Profile' disabled={isLoading || onSubmitProfileMutation.isLoading}>
                <Stack>
                  {profileForm.errors?._form && <Alert color='red'>{profileForm.errors._form}</Alert>}
                  {onSubmitProfileMutation.isSuccess && <Alert>Your account has been updated!</Alert>}
                  <PhotoInput
                    {...profileForm.getInputProps('image')}
                    label='Image'
                    valueUrl={profileForm.getValues().imageUrl}
                  />
                  <TextInput
                    {...profileForm.getInputProps('firstName')}
                    key={profileForm.key('firstName')}
                    label='First name'
                  />
                  <TextInput
                    {...profileForm.getInputProps('lastName')}
                    key={profileForm.key('lastName')}
                    label='Last name'
                  />
                  <Group>
                    <Button disabled={onSubmitProfileMutation.isPending} type='submit'>Submit</Button>
                  </Group>
                </Stack>
              </Fieldset>
            </form>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Stack>
              <form onSubmit={emailForm.onSubmit(onSubmitEmailMutation.mutateAsync)}>
                <Fieldset legend='Email' disabled={isLoading || emailForm.isLoading}>
                  <Stack>
                    {emailForm.errors?._form && <Alert color='red'>{emailForm.errors._form}</Alert>}
                    {onSubmitEmailMutation.isSuccess && <Alert>Please check your email for a confirmation link to approve the change.</Alert>}
                    <TextInput
                      {...emailForm.getInputProps('email')}
                      key={emailForm.key('email')}
                      type='email'
                    />
                    <Group>
                      <Button disabled={onSubmitEmailMutation.isPending} type='submit'>Change Email</Button>
                    </Group>
                  </Stack>
                </Fieldset>
              </form>
              <form onSubmit={passwordForm.onSubmit(onSubmitPasswordMutation.mutateAsync)}>
                <Fieldset legend='Password' disabled={isLoading || passwordForm.isLoading}>
                  <Stack>
                    {passwordForm.errors?._form && <Alert color='red'>{passwordForm.errors._form}</Alert>}
                    {onSubmitPasswordMutation.isSuccess && <Alert>Your password has been changed!</Alert>}
                    <TextInput
                      {...passwordForm.getInputProps('currentPassword')}
                      key={passwordForm.key('currentPassword')}
                      label='Current Password'
                      type='password'
                    />
                    <TextInput
                      {...passwordForm.getInputProps('newPassword')}
                      key={passwordForm.key('newPassword')}
                      label='New Password'
                      type='password'
                    />
                    <Group>
                      <Button disabled={onSubmitPasswordMutation.isPending} type='submit'>Change Password</Button>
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

export default UserForm;
