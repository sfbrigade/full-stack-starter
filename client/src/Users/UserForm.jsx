import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router';
import { Alert, Button, Checkbox, Container, Fieldset, Group, Stack, TextInput, Title } from '@mantine/core';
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

  const form = useForm({
    mode: 'uncontrolled',
    initialValues: {
      firstName: '',
      lastName: '',
      // email: '',
      // password: '',
      picture: '',
      pictureUrl: '',
      // isAdmin: false,
    },
    validate: {
      firstName: isNotEmpty('First name is required.'),
      lastName: isNotEmpty('Last name is required.'),
      // email: isEmail('Please enter a valid email address.'),
      // password: (value) => value ? hasLength({ min: 8 }, 'Passwords must be at least 8 characters.') : null,
    },
  });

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

  useEffect(() => {
    if (data) {
      const { firstName, lastName, picture, pictureUrl } = data;
      form.initialize({
        firstName, lastName, picture, pictureUrl
      });
    }
  }, [data]);

  const onSubmitMutation = useMutation({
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
    onMutate: () => setSuccess(false),
    onSuccess: () => setSuccess(true),
    onError: (error) => {
      error.errors?.forEach(({ path, message }) => {
        form.setFieldError(path, message);
      });
    },
    onSettled: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
  });
  const [success, setSuccess] = useState(false);

  return (
    <>
      <Head>
        <title>My Account</title>
      </Head>
      <Container>
        <Title mb='md'>My Account</Title>
        <form onSubmit={form.onSubmit(onSubmitMutation.mutateAsync)}>
          <Fieldset disabled={isLoading} variant='unstyled'>
            <Stack w={{ base: '100%', xs: 320 }}>
              {location.state?.flash && <Alert>{location.state?.flash}</Alert>}
              {form.errors?._form && <Alert color='red'>{form.errors._form}</Alert>}
              {success && <Alert>Your account has been updated!</Alert>}
              <PhotoInput
                {...form.getInputProps('picture')}
                label='Picture'
                valueUrl={form.getValues().pictureUrl}
              />
              <TextInput
                {...form.getInputProps('firstName')}
                key={form.key('firstName')}
                label='First name'
              />
              <TextInput
                {...form.getInputProps('lastName')}
                key={form.key('lastName')}
                label='Last name'
              />
              {/* <TextInput
                {...form.getInputProps('email')}
                key={form.key('email')}
                label='Email'
                type='email'
              />
              <TextInput
                {...form.getInputProps('password')}
                key={form.key('password')}
                label='Password'
                type='password'
              /> */}
              {/* {authContext.user.isAdmin && (
                <Checkbox
                  {...form.getInputProps('isAdmin', { type: 'checkbox' })}
                  key={form.key('isAdmin')}
                  label='Is an Administrator?'
                />
              )} */}
              <Group>
                <Button disabled={onSubmitMutation.isPending} type='submit'>Submit</Button>
              </Group>
            </Stack>
          </Fieldset>
        </form>
      </Container>
    </>
  );
}

export default UserForm;
