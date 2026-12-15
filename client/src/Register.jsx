import { useNavigate, Link } from 'react-router';
import { Box, Container, Stack, Title } from '@mantine/core';
import { useMutation } from '@tanstack/react-query';
import { Head } from '@unhead/react';

import { authClient } from '/src/AuthContext';
import RegistrationForm from '/src/RegistrationForm';

function Register () {
  const navigate = useNavigate();

  const onSubmitMutation = useMutation({
    mutationFn: async (values) => {
      const { data, error } = await authClient.signUp.email(values);
      if (error) {
        throw error;
      }
      return data;
    },
    onSuccess: () => {
      navigate('/');
    },
    onError: () => window.scrollTo(0, 0),
  });

  return (
    <>
      <Head>
        <title>Register</title>
      </Head>
      <Container>
        <Title mb='md'>Register</Title>
        <Stack>
          <RegistrationForm onSubmitMutation={onSubmitMutation} />
          <Box>
            <Link to='/login'>Already have an account?</Link>
          </Box>
        </Stack>
      </Container>
    </>
  );
}

export default Register;
