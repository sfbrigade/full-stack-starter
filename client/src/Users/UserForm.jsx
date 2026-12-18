import { useEffect } from 'react';
import { useLocation, useParams } from 'react-router';
import { Alert, Button, Container, Fieldset, Grid, Group, Radio, Stack, Textarea, TextInput, Title } from '@mantine/core';
import { hasLength, isEmail, isNotEmpty, useForm } from '@mantine/form';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Head } from '@unhead/react';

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
        data = data.user;
      }
      if (error) {
        throw error;
      }
      return data;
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

  const roleForm = useForm({
    mode: 'uncontrolled',
    initialValues: {
      role: data?.role ?? 'user'
    }
  });

  const banForm = useForm({
    mode: 'uncontrolled',
    initialValues: {
      banned: data?.banned ?? false,
      banReason: data?.banReason ?? ''
    }
  });

  useEffect(() => {
    if (data) {
      const { firstName, lastName, email, role, image, imageUrl, banned, banReason } = data;
      profileForm.initialize({ firstName, lastName, image, imageUrl });
      emailForm.initialize({ email });
      roleForm.initialize({ role });
      banForm.initialize({ banned, banReason });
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
    }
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
    }
  });

  const onSubmitPasswordMutation = useMutation({
    mutationFn: async (values) => {
      let data;
      let error;
      if (params.userId) {
        ({ data, error } = await authClient.admin.setUserPassword({
          ...values,
          userId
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
    }
  });

  const onSubmitRoleMutation = useMutation({
    mutationFn: async (values) => {
      const { data, error } = await authClient.admin.setRole({
        ...values,
        userId
      });
      if (error) {
        throw error;
      }
      return data;
    },
    onError: (error) => {
      roleForm.setFieldError('_form', error.message);
    }
  });

  const onSubmitBanMutation = useMutation({
    mutationFn: async (values) => {
      const { data, error } = await authClient.admin.banUser({
        ...values,
        userId
      });
      if (error) {
        throw error;
      }
      return data;
    },
    onSuccess: (data) => {
      const { banned, banReason } = data.user ?? {};
      banForm.setValues({ banned, banReason });
    }
  });

  const onSubmitUnbanMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await authClient.admin.unbanUser({
        userId
      });
      if (error) {
        throw error;
      }
      return data;
    },
    onSuccess: (data) => {
      const { banned, banReason } = data.user ?? {};
      banForm.setValues({ banned, banReason });
    }
  });

  return (
    <>
      <Head>
        <title>{params.userId ? `${data?.firstName} ${data?.lastName}` : 'My Account'}</title>
      </Head>
      <Container>
        <Title mb='md'>{params.userId ? `${data?.firstName} ${data?.lastName}` : 'My Account'}</Title>
        <Grid>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Stack>
              <form onSubmit={profileForm.onSubmit(onSubmitProfileMutation.mutateAsync)}>
                <Fieldset legend='Profile' disabled={isLoading || onSubmitProfileMutation.isLoading}>
                  <Stack>
                    {profileForm.errors?._form && <Alert color='red'>{profileForm.errors._form}</Alert>}
                    {onSubmitProfileMutation.isSuccess && <Alert>Profile updated!</Alert>}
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
              {params.userId &&
                <>
                  <form onSubmit={roleForm.onSubmit(onSubmitRoleMutation.mutateAsync)}>
                    <Fieldset legend='Role' disabled={isLoading || onSubmitRoleMutation.isLoading || params.userId === authContext.user.id}>
                      <Stack>
                        {roleForm.errors?._form && <Alert color='red'>{roleForm.errors._form}</Alert>}
                        {onSubmitRoleMutation.isSuccess && <Alert>Role changed!</Alert>}
                        <Radio.Group
                          {...roleForm.getInputProps('role')}
                          key={roleForm.key('role')}
                        >
                          <Group>
                            <Radio value='user' label='User' onChange={(e) => e.target.form.requestSubmit()} />
                            <Radio value='admin' label='Admin' onChange={(e) => e.target.form.requestSubmit()} />
                          </Group>
                        </Radio.Group>
                      </Stack>
                    </Fieldset>
                  </form>
                  <form onSubmit={banForm.onSubmit(onSubmitBanMutation.mutateAsync)}>
                    <Fieldset legend='Ban' disabled={isLoading || onSubmitBanMutation.isLoading || params.userId === authContext.user.id}>
                      <Stack>
                        <Textarea
                          {...banForm.getInputProps('banReason')}
                          key={banForm.key('banReason')}
                          label='Reason'
                          disabled={banForm.getValues().banned}
                        />
                        <Group>
                          {!banForm.getValues().banned && <Button disabled={onSubmitBanMutation.isPending} type='submit' color='red'>Ban User</Button>}
                          {banForm.getValues().banned && <Button disabled={onSubmitUnbanMutation.isPending} type='button' onClick={() => onSubmitUnbanMutation.mutateAsync()} color='green'>Unban User</Button>}
                        </Group>
                      </Stack>
                    </Fieldset>
                  </form>
                </>}
            </Stack>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Stack>
              <form onSubmit={emailForm.onSubmit(onSubmitEmailMutation.mutateAsync)}>
                <Fieldset legend='Email' disabled={isLoading || emailForm.isLoading}>
                  <Stack>
                    {location.state?.flash && <Alert>{location.state?.flash}</Alert>}
                    {emailForm.errors?._form && <Alert color='red'>{emailForm.errors._form}</Alert>}
                    {onSubmitEmailMutation.isSuccess && params.userId && <Alert>Email changed!</Alert>}
                    {onSubmitEmailMutation.isSuccess && !params.userId && <Alert>Please check your email for a verification link to approve the change.</Alert>}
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
                    {onSubmitPasswordMutation.isSuccess && <Alert>Password changed!</Alert>}
                    {!params.userId &&
                      <TextInput
                        {...passwordForm.getInputProps('currentPassword')}
                        key={passwordForm.key('currentPassword')}
                        label='Current Password'
                        type='password'
                      />}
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
